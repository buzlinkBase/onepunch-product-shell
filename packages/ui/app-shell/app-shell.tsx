import { useEffect, useState, type ReactNode } from "react";
import { Drawer, Layout, Tooltip } from "antd";
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useBrandStore } from "@onepunch/core/stores/brand.store";
import { useSidebarStore } from "@onepunch/core/stores/sidebar.store";
import { Button } from "../components/button/button";
import {
  companyBadgeText,
  companyBadgeTextClass,
  getInitials,
} from "./company-badge.util";
import { HeaderBreadcrumbs, type Crumb } from "./header-breadcrumbs";

const { Sider, Header, Content } = Layout;

const MOBILE_QUERY = "(max-width: 767px)";
const NARROW_QUERY = "(max-width: 1024px)";

export interface AppShellProps {
  /** Shown under the company name in the side menu's brand chip, e.g. "Human Resources". */
  appSubtitle: string;
  /** "Powered by …" at the foot of the side menu. */
  appName: string;
  /** The app's side menu (an antd Menu with className="app-menu"). */
  menu: ReactNode;
  /** The header trail for the current page. */
  crumbs: Crumb[];
  /** The header's right-hand buttons (help, app switcher, company switcher, theme...). */
  headerActions: ReactNode;
  /** Above everything, e.g. the impersonation banner. */
  topBanner?: ReactNode;
  /** Under the header, e.g. connection and subscription banners. */
  banners?: ReactNode;
  /** Where the user chip leads. */
  profilePath?: string;
  onSignOut: () => void;
  children: ReactNode;
}

/**
 * The One Punch app frame every product shares: the side menu (company brand chip, the app's
 * menu, the user chip), the header (collapse button, breadcrumbs, the app's actions) and the page.
 * The side menu collapses on wide screens (remembered) and becomes a drawer on phones.
 */
export function AppShell({
  appSubtitle,
  appName,
  menu,
  crumbs,
  headerActions,
  topBanner,
  banners,
  profilePath = "/profile",
  onSignOut,
  children,
}: AppShellProps) {
  const navigate = useNavigate();
  const user = useAuthUser();
  const shortName = useBrandStore((s) => s.shortName);
  const storedCollapsed = useSidebarStore((s) => s.collapsed);
  const setCollapsed = useSidebarStore((s) => s.setCollapsed);
  const [narrowViewport] = useState(
    () => window.matchMedia(NARROW_QUERY).matches,
  );
  const collapsed = storedCollapsed ?? narrowViewport;
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (e.matches) setMobileMenuOpen(false);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const toggle = () => {
    if (isMobile) setMobileMenuOpen((open) => !open);
    else setCollapsed(!collapsed);
  };

  const companyName = user?.tenantName ?? null;
  const badge = companyName ? companyBadgeText(shortName, companyName) : null;
  const expanded = !collapsed || isMobile;
  const userName = user?.name || user?.email || "";

  const goTo = (to: string) => {
    setMobileMenuOpen(false);
    navigate({ to });
  };

  const siderContent = (
    <>
      <div
        role="button"
        tabIndex={0}
        className="brand-chip m-3 rounded-xl px-3 py-2.5 text-white shadow-sm cursor-pointer"
        onClick={() => goTo("/")}
        aria-label="Go to home"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            goTo("/");
          }
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className={`h-8 min-w-8 px-1 shrink-0 rounded-lg bg-white/20 border border-white/30 flex items-center justify-center font-semibold ${companyBadgeTextClass(badge ?? "")}`}
            title={companyName ?? appName}
          >
            {badge ?? <SafetyCertificateOutlined />}
          </div>
          {expanded && (
            <div className="min-w-0 leading-tight">
              <p
                className="m-0 text-sm font-semibold tracking-wider break-words"
                title={companyName ?? appName}
              >
                {companyName ?? appName}
              </p>
              <p className="m-0 text-[10px] tracking-[0.16em] uppercase text-white/85 truncate">
                {appSubtitle}
              </p>
            </div>
          )}
        </div>
      </div>
      <nav
        aria-label="Main navigation"
        className="app-sider-menu-scroll"
        onClick={() => isMobile && setMobileMenuOpen(false)}
      >
        {menu}
      </nav>
      <div className="app-sider-user">
        {expanded && (
          <p className="m-0 mb-2 flex items-center justify-center gap-1.5 text-[11px] text-(--ant-color-text-tertiary)">
            <SafetyCertificateOutlined />
            <span className="truncate">Powered by {appName}</span>
          </p>
        )}
        {!expanded ? (
          <div className="side-user-collapsed">
            <button
              type="button"
              className="side-user-avatar cursor-pointer border-0 p-0"
              title={`${userName} · View profile`}
              onClick={() => goTo(profilePath)}
            >
              {getInitials(userName)}
            </button>
            <Button
              type="text"
              size="small"
              icon={<LogoutOutlined />}
              className="side-user-logout-icon"
              onClick={onSignOut}
              aria-label="Logout"
            />
          </div>
        ) : (
          <div className="side-user-chip">
            <button
              type="button"
              className="side-user-avatar cursor-pointer border-0 p-0"
              title="View profile"
              onClick={() => goTo(profilePath)}
            >
              {getInitials(userName)}
            </button>
            <button
              type="button"
              className="side-user-meta cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit]"
              onClick={() => goTo(profilePath)}
            >
              <span className="side-user-name block">{userName}</span>
              <span className="side-user-subtitle block">View profile</span>
            </button>
            <Tooltip title="Logout">
              <Button
                type="text"
                size="small"
                icon={<LogoutOutlined />}
                className="side-user-logout-icon"
                onClick={onSignOut}
                aria-label="Logout"
              />
            </Tooltip>
          </div>
        )}
      </div>
    </>
  );

  return (
    <Layout className="app-shell min-h-screen">
      {topBanner}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {isMobile ? (
        <Drawer
          placement="left"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          width={252}
          title={null}
          closeIcon={null}
          rootClassName="app-mobile-drawer"
          classNames={{ body: "app-mobile-drawer-body" }}
        >
          {siderContent}
        </Drawer>
      ) : (
        <Sider
          collapsed={collapsed}
          width={252}
          collapsedWidth={88}
          trigger={null}
          className="app-sider"
        >
          {siderContent}
        </Sider>
      )}
      <Layout className="app-main-layout">
        <Header className="app-header">
          <div className="header-grid">
            <div className="header-context">
              <div className="header-context-top">
                <button
                  type="button"
                  className="header-collapse-trigger"
                  onClick={toggle}
                  aria-label={
                    isMobile
                      ? "Open navigation"
                      : collapsed
                        ? "Expand navigation"
                        : "Collapse navigation"
                  }
                >
                  {isMobile ? (
                    <MenuOutlined />
                  ) : collapsed ? (
                    <MenuUnfoldOutlined />
                  ) : (
                    <MenuFoldOutlined />
                  )}
                </button>
                <HeaderBreadcrumbs crumbs={crumbs} />
              </div>
            </div>
            <div className="header-search-wrap">{headerActions}</div>
          </div>
        </Header>

        {banners}

        <Content
          id="main-content"
          tabIndex={-1}
          className="app-content-surface app-content-scroll p-4 min-[769px]:p-6 min-h-70 relative"
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
