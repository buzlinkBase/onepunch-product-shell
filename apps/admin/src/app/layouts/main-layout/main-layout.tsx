import { useMemo } from "react";
import { Layout, Menu, Typography, type MenuProps } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { queryClient } from "@onepunch/core/query-client";
import { useTenantHub } from "@onepunch/core/signalr/use-tenant-hub";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { Button } from "@onepunch/ui/components/button/button";
import { AppSwitcher } from "@onepunch/ui/components/app-switcher/app-switcher";
import { ConnectionStatusBanner } from "@onepunch/ui/components/connection-status-banner/connection-status-banner";
import { ImpersonationBanner } from "@onepunch/ui/components/impersonation-banner/impersonation-banner";
import { SubscriptionBanner } from "@onepunch/ui/subscription/components/subscription-banner";
import { PlanRestrictionModal } from "@onepunch/ui/subscription/components/plan-restriction-modal";
import { TermsAcceptanceGate } from "@onepunch/ui/legal/components/terms-acceptance-gate";
import { ADMIN_NAV, findNavItem } from "./navigation";
import { TENANT_HUB_OPTIONS } from "./tenant-hub-options";
import { ContextHelp } from "@/app/modules/help/components/context-help/context-help";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

function canSee(permission: string[] | undefined): boolean {
  return !permission || authStorage.hasAnyPermission(...permission);
}

export function MainLayout() {
  const navigate = useNavigate();
  const user = useAuthUser();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useTenantHub(TENANT_HUB_OPTIONS);
  const { lockFor } = useSubscriptionState();

  // Re-evaluated when the session changes (roles pushed by the hub re-mint the token).
  const menuItems = useMemo<MenuProps["items"]>(
    () =>
      ADMIN_NAV.map((group) => ({
        type: "group" as const,
        key: group.label,
        label: group.label,
        children: group.items
          .filter(
            (item) =>
              canSee(item.permission) &&
              !(item.feature && lockFor([item.feature])),
          )
          .map((item) => ({
            key: item.path,
            icon: item.icon,
            label: item.label,
          })),
      })).filter((group) => group.children.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- user: re-filter on session change
    [user, lockFor],
  );

  const signOut = async () => {
    // Revokes the shared refresh cookie: every One Punch app on this browser is signed out.
    await authApi.logout().catch(() => {});
    queryClient.clear();
    authStorage.clear();
    navigate({ to: "/login", replace: true });
  };

  return (
    <Layout className="min-h-screen">
      <ImpersonationBanner />
      <Layout>
        <Sider
          width={240}
          breakpoint="lg"
          collapsedWidth={0}
          className="border-r border-(--border-subtle)"
        >
          <div className="px-6 py-5">
            <Text strong className="text-base">
              One Punch Admin
            </Text>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[findNavItem(pathname)?.path ?? pathname]}
            items={menuItems}
            onClick={({ key }) => navigate({ to: key })}
          />
        </Sider>
        <Layout>
          <Header className="flex items-center justify-between gap-4 border-b border-(--border-subtle) px-6">
            <Text type="secondary" className="truncate">
              {user?.tenantName}
            </Text>
            <div className="flex items-center gap-2">
              <ContextHelp />
              <AppSwitcher current="admin" />
              <Text type="secondary" className="hidden sm:inline">
                {user?.name ?? user?.email}
              </Text>
              <Button icon={<LogoutOutlined />} onClick={signOut}>
                Sign out
              </Button>
            </div>
          </Header>
          <ConnectionStatusBanner />
          <SubscriptionBanner />
          <Content className="p-6">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
      <PlanRestrictionModal />
      <TermsAcceptanceGate />
    </Layout>
  );
}
