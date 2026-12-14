import { useEffect, useRef } from "react";
import type { QueryKey } from "@tanstack/react-query";
import { message, notification } from "antd";
import { authStorage } from "../auth/auth-storage";
import { refreshAccessToken } from "../auth/auth-refresh";
import { redirectToAuthPage } from "../auth/sign-in-redirect";
import { authApi } from "../auth/api/auth.api";
import { queryClient } from "../query-client";
import { useTenantHubStore } from "../stores/tenant-hub.store";
import { tenantHub } from "./tenant-hub.connection";
import { startWithRetry } from "./hub-retry";
import {
  TENANT_HUB_METHODS,
  type HrDbCreatedNotification,
  type PlatformChangedNotification,
  type RolesChangedNotification,
  type SessionRevokedNotification,
  type SignedOutNotification,
  type SubscriptionChangedNotification,
  type TenantCreatedNotification,
  type TenantRenamedNotification,
} from "./tenant-hub.types";
import { rolesChangedAction } from "./roles-changed-action";
import {
  createDelayedRefresh,
  PLATFORM_SETTINGS_CACHE_MS,
} from "./hub-refresh";
import { keysForTopic, type TopicKeys } from "./topic-keys";
import { describeAccessChange } from "./describe-access-change";
import { SIGNED_OUT_PARAM, shouldSignOut } from "./signed-out-action";

const POLL_INTERVAL_MS = 10_000;
const POLL_MAX_MS = 10 * 60_000; // slow down after 10 minutes
const POLL_SLOW_INTERVAL_MS = 60_000;

function isFailedStatus(status: string): boolean {
  return /fail|error/i.test(status);
}

/** What the app using the hub adds to the platform behaviour. */
export interface TenantHubOptions {
  /**
   * The signed-in user's roles changed and the token was re-minted: restart anything else that
   * reads the token on connect (e.g. a product's own hub that joins groups by role).
   */
  onAccessChanged?: () => Promise<void> | void;
  /** "PlatformChanged" topic → what this app refreshes for it. */
  platformTopicKeys?: TopicKeys;
  /** What this app refreshes after the hub reconnects (the pushes it may have missed). */
  reconnectKeys?: readonly QueryKey[];
}

/**
 * Starts the TenantHub connection for the authenticated session and keeps
 * `useTenantHubStore` in sync with live tenant-state, HR-database-readiness, and
 * notification pushes. Mount once at the app-shell level (MainLayout) — it stays
 * alive for as long as that layout is mounted.
 */
export function useTenantHub(options: TenantHubOptions = {}) {
  // Read through a ref: the connection starts once per mount and must not restart when an app
  // passes a fresh options object on each render.
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });
  const setTenantState = useTenantHubStore((s) => s.setTenantState);
  const setHrDbStatus = useTenantHubStore((s) => s.setHrDbStatus);
  const addNotification = useTenantHubStore((s) => s.addNotification);
  const started = useRef(false);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const tenantId = authStorage.getTenantId();
    if (started.current || !authStorage.getToken()) return;
    started.current = true;

    const connection = tenantHub.getConnection();

    const handleTenantCreated = (payload: TenantCreatedNotification) => {
      setTenantState(payload.tenantId, "Created");
      addNotification({
        id: `tenant-created-${payload.tenantId}`,
        title: "Company ready",
        message: `"${payload.tenantName}" has been created.`,
        tenantId: payload.tenantId,
        createdAt: new Date().toISOString(),
        severity: "success",
      });
    };

    const stopPolling = () => {
      if (pollTimer.current) {
        clearTimeout(pollTimer.current);
        pollTimer.current = null;
      }
    };

    const handleHrDbCreated = (payload: HrDbCreatedNotification) => {
      const failed = isFailedStatus(payload.status);
      setHrDbStatus(payload.tenantId, payload.status, !failed);
      if (!failed) stopPolling();
      addNotification({
        id: `hrdb-created-${payload.tenantId}-${payload.status}`,
        title: failed ? "Company setup failed" : "Company ready",
        message: failed
          ? "We couldn't finish setting up your company resources."
          : "Your company resources are ready.",
        tenantId: payload.tenantId,
        createdAt: new Date().toISOString(),
        severity: failed ? "error" : "success",
      });
    };

    const handleRolesChanged = async (payload?: RolesChangedNotification) => {
      // Only the company this session is working in matters -- see rolesChangedAction.
      const action = rolesChangedAction(
        payload?.tenantId,
        authStorage.getTenantId(),
        authStorage.getTenants().map((t) => t.tenantId),
      );
      if (action === "ignore") return;

      const before = authStorage.getUser();
      try {
        // force=true -- this fires because roles changed, not because the token expired, so
        // the existing-token-is-still-valid shortcut inside refreshAccessToken must be
        // bypassed or this would just hand back the same stale roles it already had.
        await refreshAccessToken(true);
      } catch {
        // A real 401 already hard-redirects to /login inside refreshAccessToken.
        return;
      }
      if (action === "refresh-silently") return;

      queryClient.invalidateQueries();
      void Promise.resolve(optionsRef.current.onAccessChanged?.()).catch(
        () => {},
      );

      const after = authStorage.getUser();
      if (!before || !after) return;
      const notice = describeAccessChange(before, after);
      notification.info({
        message: notice.title,
        description: notice.description,
        placement: "topRight",
      });
    };

    const handleTenantRenamed = async (
      notification: TenantRenamedNotification,
    ) => {
      // Show the new name right away, then re-mint the token so its tenantName claim (and the
      // server's fresh company list) catch up too.
      authStorage.renameTenant(notification.tenantId, notification.tenantName);
      try {
        await refreshAccessToken(true);
      } catch {
        // A real 401 already hard-redirects to /login inside refreshAccessToken.
        return;
      }
      // The refresh can only re-mint for the default company; keep a renamed active company's
      // new name even if the session is working in a non-default one.
      authStorage.renameTenant(notification.tenantId, notification.tenantName);
      if (authStorage.getTenantId() === notification.tenantId) {
        message.info(`Company name updated to "${notification.tenantName}".`);
      }
    };

    const handleSessionRevoked = (notification: SessionRevokedNotification) => {
      // A user can belong to multiple companies -- losing access to one shouldn't nuke the whole
      // session. Only force this session out if the revoked company is the one it's actively
      // using; otherwise just drop it from the cached company list so it stops showing up in the
      // company switcher, and leave everything else alone.
      const wasActiveTenant =
        authStorage.getTenantId() === notification.tenantId;
      authStorage.removeTenant(notification.tenantId);
      if (!wasActiveTenant) return;

      message.error("Your access to this company has been revoked.");
      queryClient.clear();
      if (authStorage.getTenants().length > 0) {
        redirectToAuthPage("/select-tenant");
      } else {
        authStorage.clear();
        redirectToAuthPage("/login");
      }
    };

    // The password was changed elsewhere (or reset): this session's refresh token is already
    // revoked, so leave now rather than fail at the next refresh. The login page says why.
    const handleSignedOut = (payload: SignedOutNotification) => {
      if (!shouldSignOut(payload, authStorage.getToken())) return;
      queryClient.clear();
      authStorage.clear();
      redirectToAuthPage("/login", {
        [SIGNED_OUT_PARAM]: payload.reason ?? "",
      });
    };

    // The plan, status or an override changed: the company's entitlements are stale.
    const handleSubscriptionChanged = (
      payload?: SubscriptionChangedNotification,
    ) => {
      const tenantId = authStorage.getTenantId() ?? "";
      if (payload?.tenantIds?.length && !payload.tenantIds.includes(tenantId)) {
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["subscription"] });
    };

    // A platform-wide part changed (pushed to every open app at once): refetch it after a random
    // moment, so the apps don't all ask in the same second -- and not before the console settings'
    // server cache has the new value. After a reconnect, refetch what the missed pushes would have.
    const refresh = createDelayedRefresh(queryClient);
    const handlePlatformChanged = (payload?: PlatformChangedNotification) => {
      refresh.request(
        keysForTopic(
          optionsRef.current.platformTopicKeys ?? {},
          payload?.topic,
        ),
        PLATFORM_SETTINGS_CACHE_MS,
      );
    };
    const handleReconnected = () =>
      refresh.request(optionsRef.current.reconnectKeys ?? []);

    connection.on(TENANT_HUB_METHODS.onTenantCreated, handleTenantCreated);
    connection.on(TENANT_HUB_METHODS.onHrDbCreated, handleHrDbCreated);
    connection.on(TENANT_HUB_METHODS.onRolesChanged, handleRolesChanged);
    connection.on(TENANT_HUB_METHODS.onSessionRevoked, handleSessionRevoked);
    connection.on(TENANT_HUB_METHODS.onTenantRenamed, handleTenantRenamed);
    connection.on(TENANT_HUB_METHODS.onSignedOut, handleSignedOut);
    connection.on(
      TENANT_HUB_METHODS.onSubscriptionChanged,
      handleSubscriptionChanged,
    );
    connection.on(TENANT_HUB_METHODS.onPlatformChanged, handlePlatformChanged);
    connection.onreconnected(handleReconnected);

    // Retries until connected or unmounted. The expected AbortError from StrictMode's dev-only
    // double-invoke (the first mount's connection gets stopped mid-negotiate by its own cleanup)
    // just ends the loop -- see the comment on tenantHub.stop().
    let active = true;
    void startWithRetry(
      () => tenantHub.start(),
      () => active,
    );

    // Seed HR-DB status on load/refresh from stored tenant list first (no network needed).
    authStorage.getTenants().forEach((tenant) => {
      setHrDbStatus(tenant.tenantId, tenant.hrDbStatus, tenant.hrDbReady);
    });

    let removeVisibilityListener = () => {};

    // A company the stored list already shows as ready stays ready: nothing to ask or wait for. Only
    // one still being set up is checked (and watched until ready) on every load.
    const knownReady = authStorage
      .getTenants()
      .some((tenant) => tenant.tenantId === tenantId && tenant.hrDbReady);

    if (tenantId && !knownReady) {
      const startedAt = Date.now();

      const checkStatus = async () => {
        // Stop if already ready (hub push may have fired while we were waiting)
        if (useTenantHubStore.getState().hrDbStatuses[tenantId]?.ready) {
          stopPolling();
          return;
        }
        try {
          const status = await authApi.getTenantCreationStatus(tenantId);
          if (!active) return;
          setHrDbStatus(tenantId, status.hrDbStatus, status.hrDbReady);
          if (status.hrDbReady) stopPolling();
        } catch {
          // ignore — keep polling
        }
      };

      const schedulePoll = () => {
        // Slows down after POLL_MAX_MS instead of giving up: a missed push plus a stopped poll
        // left the provisioning screen stuck until the user manually reloaded.
        const interval =
          Date.now() - startedAt > POLL_MAX_MS
            ? POLL_SLOW_INTERVAL_MS
            : POLL_INTERVAL_MS;
        pollTimer.current = setTimeout(async () => {
          await checkStatus();
          if (pollTimer.current) schedulePoll();
        }, interval);
      };

      const startPolling = () => {
        if (pollTimer.current) return;
        schedulePoll();
      };

      // Re-check as soon as the tab is visible again (background tabs throttle timers).
      const handleVisible = () => {
        if (document.visibilityState === "visible" && pollTimer.current) {
          void checkStatus();
        }
      };
      document.addEventListener("visibilitychange", handleVisible);
      removeVisibilityListener = () =>
        document.removeEventListener("visibilitychange", handleVisible);

      // Initial REST check — more reliable than stored data for detecting a push
      // that fired while the tab was closed or during the page-reload after create-tenant.
      authApi
        .getTenantCreationStatus(tenantId)
        .then((status) => {
          if (!active) return;
          setHrDbStatus(tenantId, status.hrDbStatus, status.hrDbReady);
          // If not ready yet, poll until the hub push arrives or the REST endpoint confirms ready.
          if (!status.hrDbReady) startPolling();
        })
        .catch(() => {
          // Status endpoint unreachable — poll so we recover when it comes back.
          if (active) startPolling();
        });
    }

    return () => {
      connection.off(TENANT_HUB_METHODS.onTenantCreated, handleTenantCreated);
      connection.off(TENANT_HUB_METHODS.onHrDbCreated, handleHrDbCreated);
      connection.off(TENANT_HUB_METHODS.onRolesChanged, handleRolesChanged);
      connection.off(TENANT_HUB_METHODS.onSessionRevoked, handleSessionRevoked);
      connection.off(TENANT_HUB_METHODS.onTenantRenamed, handleTenantRenamed);
      connection.off(TENANT_HUB_METHODS.onSignedOut, handleSignedOut);
      connection.off(
        TENANT_HUB_METHODS.onSubscriptionChanged,
        handleSubscriptionChanged,
      );
      connection.off(
        TENANT_HUB_METHODS.onPlatformChanged,
        handlePlatformChanged,
      );
      refresh.cancel();
      active = false;
      removeVisibilityListener();
      // Clears the ref too -- startPolling() bails while it's set, so leaving the dead id there
      // stopped the remount (StrictMode, or a later mount) from ever polling again.
      stopPolling();
      void tenantHub.stop();
      started.current = false;
    };
  }, [setTenantState, setHrDbStatus, addNotification]);
}
