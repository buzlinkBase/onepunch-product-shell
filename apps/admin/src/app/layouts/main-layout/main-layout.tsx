import { useEffect, useMemo, useState } from "react";
import { Menu, Tooltip, type MenuProps } from "antd";
import { SettingOutlined } from "@ant-design/icons";
import { Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { stopImpersonation } from "@onepunch/core/auth/impersonation";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useApplyCompanyBrand } from "@onepunch/core/company/use-apply-company-brand";
import { useTenantHub } from "@onepunch/core/signalr/use-tenant-hub";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { usePlanRestrictionStore } from "@onepunch/core/stores/plan-restriction.store";
import {
  LIMIT_KEYS,
  SUBSCRIPTION_PROBLEM_TYPES,
  UNLIMITED,
} from "@onepunch/core/constants/entitlement-keys.const";
import { AppShell } from "@onepunch/ui/app-shell/app-shell";
import { CompanySwitcher } from "@onepunch/ui/app-shell/company-switcher";
import { ThemeToggle } from "@onepunch/ui/app-shell/theme-toggle";
import { AppSwitcher } from "@onepunch/ui/components/app-switcher/app-switcher";
import { ConnectionStatusBanner } from "@onepunch/ui/components/connection-status-banner/connection-status-banner";
import { ImpersonationBanner } from "@onepunch/ui/components/impersonation-banner/impersonation-banner";
import { SubscriptionBanner } from "@onepunch/ui/subscription/components/subscription-banner";
import { StorageBanner } from "@onepunch/ui/subscription/components/storage-banner";
import { PlanRestrictionModal } from "@onepunch/ui/subscription/components/plan-restriction-modal";
import { TermsAcceptanceGate } from "@onepunch/ui/legal/components/terms-acceptance-gate";
import { ContextHelp } from "@/app/modules/help/components/context-help/context-help";
import {
  ADMIN_NAV,
  COMPANY_PATH,
  canSeeNavItem,
  findNavGroup,
  findNavItem,
} from "./navigation";
import { TENANT_HUB_OPTIONS } from "./tenant-hub-options";

/** How long sign-out waits for the server to revoke the shared sign-in before leaving anyway. */
const LOGOUT_REVOKE_WAIT_MS = 1500;

type MenuItem = Required<MenuProps>["items"][number];

/** The Admin app's frame: the same side menu and header as every One Punch app. */
export function MainLayout() {
  const navigate = useNavigate();
  const user = useAuthUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useTenantHub(TENANT_HUB_OPTIONS);
  // The company's brand color and badge, set on the Company page, for every app.
  useApplyCompanyBrand();
  const { lockFor, snapshot } = useSubscriptionState();
  const showRestriction = usePlanRestrictionStore((s) => s.show);

  // One company is included; more are the Extra companies add-on. Say so before the form, not after filling it in
  // (the server refuses too). The limit is known here only when the current company is one this user owns.
  const handleNewCompany = () => {
    const max = snapshot?.limits[LIMIT_KEYS.COMPANIES_MAX] ?? UNLIMITED;
    const tenants = user?.tenants ?? [];
    const ownsCurrent = tenants.some(
      (t) => t.tenantId === user?.tenantId && t.roles.includes("Owner"),
    );
    const owned = tenants.filter((t) => t.roles.includes("Owner")).length;
    if (!ownsCurrent || max === UNLIMITED || owned < max) {
      navigate({ to: "/create-tenant" });
      return;
    }
    showRestriction({
      type: SUBSCRIPTION_PROBLEM_TYPES.PLAN_LIMIT_REACHED,
      detail: `Your account includes ${max} ${max === 1 ? "company" : "companies"}. Buy extra companies on the Billing page to add another.`,
      limit: LIMIT_KEYS.COMPANIES_MAX,
      max,
      used: owned,
    });
  };

  // The same menu as HRIS: top-level pages first, then collapsible groups. Re-evaluated when the
  // session changes (roles pushed by the hub re-mint the token).
  const menuItems = useMemo<MenuProps["items"]>(
    () =>
      ADMIN_NAV.flatMap((group): MenuItem[] => {
        const pages = group.items
          .filter((item) =>
            canSeeNavItem(item, (feature) => !!lockFor([feature])),
          )
          .map((item) => ({
            key: item.path,
            icon: item.icon,
            label: (
              <span className="block overflow-hidden text-ellipsis">
                {item.label}
              </span>
            ),
          }));
        if (pages.length === 0) return [];
        if (group.flat) return pages;
        return [
          {
            key: group.label,
            icon: group.icon,
            label: group.label,
            children: pages,
          },
        ];
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- user: re-filter on session change
    [user, lockFor],
  );

  const current = findNavItem(pathname);
  const group = findNavGroup(current);

  // The current page's group opens; opening another group closes the rest (like HRIS).
  const [openKeys, setOpenKeys] = useState<string[]>(() =>
    group && !group.flat ? [group.label] : [],
  );
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow navigation
    if (group && !group.flat) setOpenKeys([group.label]);
  }, [group]);
  const handleOpenChange = (keys: string[]) => {
    const opened = keys.find((key) => !openKeys.includes(key));
    setOpenKeys(opened ? [opened] : keys);
  };
  const crumbs = [
    ...(group ? [{ label: group.label }] : []),
    ...(current
      ? [
          {
            label: current.label,
            path: pathname === current.path ? undefined : current.path,
          },
        ]
      : []),
  ];

  const signOut = async () => {
    // Ending an impersonation must not revoke the real sign-in.
    if (authStorage.isImpersonating()) {
      await stopImpersonation();
      return;
    }
    // Revokes the shared refresh cookie: every One Punch app on this browser is signed out. Waits
    // a moment so leaving doesn't abort the request, but never blocks the sign-out on it.
    await Promise.race([
      authApi.logout().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, LOGOUT_REVOKE_WAIT_MS)),
    ]);
    authStorage.clear();
    window.location.assign("/login");
  };

  return (
    <AppShell
      appName={import.meta.env.VITE_APP_NAME ?? "One Punch Admin"}
      appSubtitle="Administration"
      topBanner={<ImpersonationBanner />}
      menu={
        <Menu
          theme="light"
          mode="inline"
          inlineIndent={16}
          className="app-menu"
          selectedKeys={[current?.path ?? pathname]}
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          items={menuItems}
          onClick={({ key }) => navigate({ to: key })}
        />
      }
      crumbs={crumbs}
      headerActions={
        <>
          <ContextHelp />
          <AppSwitcher current="admin" />
          <CompanySwitcher onNewCompany={handleNewCompany} />
          <ThemeToggle />
          {/* Company is Admin's settings page, open to everyone signed in. On a phone the menu is the way in. */}
          <Tooltip title="Company settings">
            <button
              type="button"
              className="header-collapse-trigger max-md:hidden!"
              aria-label="Company settings"
              onClick={() => void navigate({ to: COMPANY_PATH })}
            >
              <SettingOutlined />
            </button>
          </Tooltip>
        </>
      }
      banners={
        <>
          <ConnectionStatusBanner />
          <SubscriptionBanner />
          <StorageBanner />
        </>
      }
      onSignOut={signOut}
    >
      <Outlet />
      <PlanRestrictionModal />
      <TermsAcceptanceGate />
    </AppShell>
  );
}
