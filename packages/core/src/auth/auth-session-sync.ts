import { authStorage, type AuthUser } from "./auth-storage";
import { queryClient } from "../query-client";

// Each tab keeps its own session and company (see auth-storage.ts); localStorage holds the seed new
// tabs start from. Most changes to that seed are none of this tab's business -- another tab switching
// company, or refreshing, must leave this tab where it is. But a sign-out or a different person
// signing in applies to every tab: this tab's page, query cache and SignalR connections belong to
// someone who is no longer signed in here, so the tab starts over from the seed.

export type SessionChange =
  | "none"
  | "signed-in"
  | "signed-out"
  | "account-switched"
  | "tenant-changed"
  | "refreshed";

/** What happened to the shared session between what this tab knew and what storage holds now. */
export function classifySessionChange(
  prev: AuthUser | null,
  next: AuthUser | null,
): SessionChange {
  if (!prev && !next) return "none";
  if (!prev) return "signed-in";
  if (!next) return "signed-out";
  if (prev.email.toLowerCase() !== next.email.toLowerCase()) {
    return "account-switched";
  }
  if ((prev.tenantId ?? null) !== (next.tenantId ?? null)) {
    return "tenant-changed";
  }
  return JSON.stringify(prev) === JSON.stringify(next) ? "none" : "refreshed";
}

/**
 * Changes that make this tab's page wrong, not just different from another tab: no person, or a
 * different person. A company switch or a refresh elsewhere leaves this tab's own company alone.
 */
const REQUIRES_RESTART: ReadonlySet<SessionChange> = new Set([
  "signed-in",
  "signed-out",
  "account-switched",
]);

export interface SessionSyncDeps {
  /** This tab's own session. */
  readTabSession: () => AuthUser | null;
  /** The seed every tab of this app shares. */
  readSharedSession: () => AuthUser | null;
  dropTabSession: () => void;
  clearCache: () => void;
  restart: () => void;
}

const SESSION_KEYS = new Set(["auth_token", "auth_user"]);

/**
 * Handles one `storage` event for the seed: restarts this tab when the person signed in here is no
 * longer the one the seed holds. Returns what it decided. Pulled out of the listener so it can be
 * tested without a browser.
 */
export function handleSessionStorageEvent(
  key: string | null,
  deps: SessionSyncDeps,
): SessionChange {
  // key === null is localStorage.clear().
  if (key !== null && !SESSION_KEYS.has(key)) return "none";

  const change = classifySessionChange(
    deps.readTabSession(),
    deps.readSharedSession(),
  );
  if (REQUIRES_RESTART.has(change)) {
    // Forget this tab's session so the fresh load starts from the seed (or signed out).
    deps.dropTabSession();
    deps.clearCache();
    // A fresh load of "/" re-runs every route guard for whoever is signed in now (or sends a
    // signed-out tab to /login) and resets SignalR, which a client-side navigation would not.
    deps.restart();
  }
  return change;
}

function readSafely(read: () => AuthUser | null): AuthUser | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** Starts following sign-outs and account changes made in other tabs. Call once at app start; returns a stop function. */
export function startAuthSessionSync(): () => void {
  // An impersonation tab keeps its session in sessionStorage, which no other tab can change; the
  // shared session changing under it (the operator's own sign-in) must not reset it.
  if (authStorage.isImpersonating()) return () => {};

  const deps: SessionSyncDeps = {
    readTabSession: () => readSafely(() => authStorage.getTabUser()),
    readSharedSession: () => readSafely(() => authStorage.getSharedUser()),
    dropTabSession: () => authStorage.dropTabSession(),
    clearCache: () => queryClient.clear(),
    restart: () => window.location.replace("/"),
  };
  const onStorage = (event: StorageEvent) => {
    // Only the seed (localStorage) is shared; sessionStorage events come from this tab's own frames.
    if (event.storageArea !== null && event.storageArea !== localStorage)
      return;
    handleSessionStorageEvent(event.key, deps);
  };

  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}
