import {
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { Skeleton, Spin } from "antd";
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
  type RouteComponent,
} from "@tanstack/react-router";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import {
  isServerUnavailable,
  refreshAccessToken,
} from "@onepunch/core/auth/auth-refresh";
import { resolveTenantDestination } from "@onepunch/core/auth/tenant-routing";
import { RouteErrorFallback } from "./route-error-fallback";
import { withBrandHandoff } from "@onepunch/core/theme/brand-handoff";
import {
  RETURN_TO_PARAM,
  rememberReturnTo,
  takeReturnTo,
} from "@onepunch/core/auth/sign-in-redirect";
import {
  PRODUCT_PARAM,
  rememberEntryProduct,
} from "@onepunch/core/auth/entry-product";
import AuthLayout from "@/app/layouts/auth-layout";
import InvitationLayout from "@/app/layouts/auth-layout/invitation-layout";
import LegalLayout from "@/app/layouts/legal-layout";
import { MainLayout } from "@/app/layouts/main-layout/main-layout";
import { findNavItem } from "@/app/layouts/main-layout/navigation";
import { RECORD_KINDS } from "@/app/modules/master-records/constants/record-kinds.const";

// The paths are the ones these pages had in HRIS, so links, bookmarks and emails keep working
// with only the host changed (HRIS redirects its old paths here).

const Login = lazy(() => import("@/app/modules/auth/login/login"));
const Register = lazy(() => import("@/app/modules/auth/register"));
const Impersonate = lazy(
  () =>
    import("@/app/modules/auth/impersonation/pages/impersonate/impersonate"),
);
const ImpersonationEnded = lazy(
  () =>
    import("@/app/modules/auth/impersonation/pages/impersonation-ended/impersonation-ended"),
);
const PortalHandoff = lazy(
  () =>
    import("@/app/modules/auth/portal-handoff/pages/portal-handoff/portal-handoff"),
);
const ForgotPassword = lazy(
  () => import("@/app/modules/auth/forgot-password/forgot-password"),
);
const ResetPassword = lazy(
  () => import("@/app/modules/auth/reset-password/reset-password"),
);
const SelectTenant = lazy(
  () => import("@/app/modules/auth/select-tenant/select-tenant"),
);
const CreateTenant = lazy(
  () => import("@/app/modules/auth/create-tenant/create-tenant"),
);
const AwaitingInvitation = lazy(
  () => import("@/app/modules/auth/awaiting-invitation/awaiting-invitation"),
);
const AccountConfirmation = lazy(
  () => import("@/app/modules/auth/account-confirmation/account-confirmation"),
);
const AcceptInvitation = lazy(
  () => import("@/app/modules/auth/accept-invitation/accept-invitation"),
);
const AcceptOwnerInvitation = lazy(
  () =>
    import("@/app/modules/auth/accept-owner-invitation/accept-owner-invitation"),
);
const TermsPage = lazy(() => import("@onepunch/ui/legal/pages/terms"));
const Home = lazy(() => import("@/app/modules/home/home"));
const CompanyDetails = lazy(
  () => import("@/app/modules/company/pages/company-details/company-details"),
);
const EmployeeList = lazy(
  () => import("@/app/modules/employees/pages/employee-list/employee-list"),
);
const OrgUnitList = lazy(
  () => import("@/app/modules/organization/pages/org-unit-list/org-unit-list"),
);
const MasterRecordList = lazy(
  () =>
    import("@/app/modules/master-records/pages/master-record-list/master-record-list"),
);
const HelpCenter = lazy(
  () => import("@/app/modules/help/pages/help-center/help-center"),
);
const Profile = lazy(
  () => import("@/app/modules/account/profile/pages/profile/profile"),
);
const UserList = lazy(
  () => import("@/app/modules/security/users/pages/user-list"),
);
const InviteUsers = lazy(
  () => import("@/app/modules/security/users/pages/invite-users"),
);
const UserDetail = lazy(
  () => import("@/app/modules/security/users/pages/user-detail"),
);
const RoleList = lazy(
  () => import("@/app/modules/security/roles/pages/role-list"),
);
const RoleDetail = lazy(
  () => import("@/app/modules/security/roles/pages/role-detail"),
);
const AuditList = lazy(
  () => import("@/app/modules/security/audit/pages/audit-list"),
);
const AuditDetail = lazy(
  () => import("@/app/modules/security/audit/pages/audit-detail"),
);
const PermissionList = lazy(
  () => import("@/app/modules/security/permissions/pages/permission-list"),
);
const BillingOverview = lazy(
  () => import("@/app/modules/billing/pages/billing-overview"),
);
const PlanSelection = lazy(
  () => import("@/app/modules/billing/pages/plan-selection"),
);
const PaymentResult = lazy(
  () => import("@/app/modules/billing/pages/payment-result"),
);
const PaymentMethodResult = lazy(
  () => import("@/app/modules/billing/pages/payment-method-result"),
);
const StorageManager = lazy(
  () => import("@/app/modules/billing/pages/storage-manager"),
);
const CloseAccount = lazy(
  () => import("@/app/modules/billing/pages/close-account"),
);
const ClosureLink = lazy(
  () => import("@/app/modules/billing/pages/closure-link"),
);
const TransferOwnership = lazy(
  () => import("@/app/modules/billing/pages/transfer-ownership"),
);
const OwnershipTransferLink = lazy(
  () => import("@/app/modules/billing/pages/ownership-transfer-link"),
);

// Holds the page's place while its code downloads, so it never shows blank.
const PageFallback = () => (
  <div className="content-page">
    <Skeleton active paragraph={{ rows: 10 }} />
  </div>
);

const withSuspense = (Component: LazyExoticComponent<ComponentType>) => {
  const Wrapped = () => (
    <Suspense fallback={<PageFallback />}>
      <Component />
    </Suspense>
  );
  return Wrapped;
};

const PendingFallback = () => (
  <div className="flex items-center justify-center h-screen">
    <Spin size="large" />
  </div>
);

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/account-confirmation/success",
  "/account-confirmation/error",
  "/accept-invite",
  "/accept-owner-invite",
  "/impersonate",
  "/portal-handoff",
  "/impersonation-ended",
  "/terms",
  "/account-closure",
  "/ownership-transfer",
  "/dashboard",
];
const TENANT_FLOW_PATHS = [
  "/select-tenant",
  "/create-tenant",
  "/awaiting-invitation",
];

const rootRoute = createRootRoute({
  beforeLoad: async ({ location }) => {
    if (PUBLIC_PATHS.includes(location.pathname)) return;
    // No session in this app yet: the refresh cookie is shared by every One Punch app, so a
    // person signed in elsewhere (e.g. HRIS) gets one without signing in again.
    if (!authStorage.getToken()) {
      try {
        await refreshAccessToken(true);
      } catch (err) {
        if (isServerUnavailable(err)) throw err;
        throw redirect({ to: "/login" });
      }
    }
    if (TENANT_FLOW_PATHS.includes(location.pathname)) return;

    const destination = await resolveTenantDestination();
    if (destination) throw redirect({ to: destination });

    const required = findNavItem(location.pathname)?.permission;
    if (
      required &&
      location.pathname !== "/" &&
      !authStorage.hasAnyPermission(...required)
    ) {
      throw redirect({ to: "/" });
    }
  },
  component: Outlet,
  pendingComponent: PendingFallback,
});

// A page in a layout of its own, e.g. the centred sign-in card or the legal page width.
function standalonePage(
  layoutComponent: RouteComponent,
  path: string,
  component: LazyExoticComponent<ComponentType>,
) {
  const layout = createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: layoutComponent,
  });
  return layout.addChildren([
    createRoute({
      getParentRoute: () => layout,
      path: "/",
      component: withSuspense(component),
    }),
  ]);
}

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "login",
  validateSearch: (search: Record<string, unknown>) =>
    search as Record<string, string>,
  beforeLoad: async ({ search }) => {
    // Another app sent the person here to sign in: remember where to send them back.
    rememberReturnTo(search[RETURN_TO_PARAM]);
    // ...and which product they came for, so their first company trials that one.
    rememberEntryProduct({
      product: search[PRODUCT_PARAM],
      returnTo: search[RETURN_TO_PARAM],
    });
    if (!authStorage.getToken()) return;
    // Sent here by another app, which found no valid session (e.g. it just signed out and revoked
    // the shared refresh cookie): this app's stored token may be stale, so check it with the server
    // instead of trusting it. Otherwise it would hand the person straight back, that app would send
    // them here again, and the two would bounce forever.
    const sentByAnotherApp = !!search[RETURN_TO_PARAM];
    if (sentByAnotherApp || authStorage.isAccessTokenExpired()) {
      try {
        await refreshAccessToken(sentByAnotherApp);
      } catch (err) {
        // No answer from the server: still signed in, so the error screen offers to try again.
        if (isServerUnavailable(err)) throw err;
        // Rejected: refreshAccessToken cleared this app's session; show the sign-in form.
        authStorage.clear();
        return;
      }
    }
    const destination = await resolveTenantDestination();
    throw redirect({ to: destination ?? "/dashboard" });
  },
  component: AuthLayout,
});
const loginIndexRoute = createRoute({
  getParentRoute: () => loginRoute,
  path: "/",
  component: withSuspense(Login),
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "register",
  validateSearch: (search: Record<string, unknown>) =>
    search as Record<string, string>,
  beforeLoad: async ({ search }) => {
    // A sign-up link may name the product it is for (?product=) or come from that product's app.
    rememberEntryProduct({
      product: search[PRODUCT_PARAM],
      returnTo: search[RETURN_TO_PARAM],
    });
    if (!authStorage.getToken()) return;
    const destination = await resolveTenantDestination();
    throw redirect({ to: destination ?? "/dashboard" });
  },
  component: AuthLayout,
});
const registerIndexRoute = createRoute({
  getParentRoute: () => registerRoute,
  path: "/",
  component: withSuspense(Register),
});

const accountConfirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "account-confirmation",
  component: AuthLayout,
});
const accountConfirmationSuccessRoute = createRoute({
  getParentRoute: () => accountConfirmationRoute,
  path: "success",
  component: withSuspense(AccountConfirmation),
});
const accountConfirmationErrorRoute = createRoute({
  getParentRoute: () => accountConfirmationRoute,
  path: "error",
  component: withSuspense(AccountConfirmation),
});

/**
 * Where every finished sign-in lands (the moved pages all go to "/dashboard" when done). When
 * another app sent the person to sign in, they go back to the page they came from; otherwise
 * they stay in Admin.
 */
const handBackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "dashboard",
  beforeLoad: async () => {
    const returnTo = takeReturnTo();
    if (returnTo) {
      // Carries the company's brand, so the app opens in its color, not the default.
      window.location.replace(withBrandHandoff(returnTo));
      // Leaving the page: keep the router from rendering anything meanwhile.
      await new Promise(() => {});
    }
    throw redirect({ to: "/" });
  },
  component: PendingFallback,
});

// Signed-in pages, in the Admin shell.
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  component: MainLayout,
});

function appPage(path: string, component: LazyExoticComponent<ComponentType>) {
  return createRoute({
    getParentRoute: () => appRoute,
    path,
    component: withSuspense(component),
  });
}

/** Billing: `?buy=<add-on code>` opens "Add an add-on" with that one chosen (the company-limit prompt sends it). */
const billingRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "billing",
  validateSearch: (search: Record<string, unknown>): { buy?: string } =>
    typeof search.buy === "string" ? { buy: search.buy } : {},
  component: withSuspense(BillingOverview),
});

const routeTree = rootRoute.addChildren([
  loginRoute.addChildren([loginIndexRoute]),
  registerRoute.addChildren([registerIndexRoute]),
  accountConfirmationRoute.addChildren([
    accountConfirmationSuccessRoute,
    accountConfirmationErrorRoute,
  ]),
  standalonePage(AuthLayout, "forgot-password", ForgotPassword),
  standalonePage(AuthLayout, "reset-password", ResetPassword),
  standalonePage(InvitationLayout, "accept-invite", AcceptInvitation),
  standalonePage(
    InvitationLayout,
    "accept-owner-invite",
    AcceptOwnerInvitation,
  ),
  standalonePage(AuthLayout, "impersonate", Impersonate),
  standalonePage(AuthLayout, "impersonation-ended", ImpersonationEnded),
  standalonePage(AuthLayout, "portal-handoff", PortalHandoff),
  standalonePage(AuthLayout, "select-tenant", SelectTenant),
  standalonePage(AuthLayout, "create-tenant", CreateTenant),
  standalonePage(AuthLayout, "awaiting-invitation", AwaitingInvitation),
  standalonePage(LegalLayout, "terms", TermsPage),
  standalonePage(LegalLayout, "account-closure", ClosureLink),
  standalonePage(LegalLayout, "ownership-transfer", OwnershipTransferLink),
  handBackRoute,
  appRoute.addChildren([
    appPage("/", Home),
    appPage("company", CompanyDetails),
    appPage("employees", EmployeeList),
    ...[
      "branches",
      "departments",
      "sections",
      "positions",
      "project-sites",
    ].map((kind) => appPage(`organization/${kind}`, OrgUnitList)),
    ...RECORD_KINDS.map(({ route }) =>
      appPage(`records/${route}`, MasterRecordList),
    ),
    appPage("profile", Profile),
    appPage("help", HelpCenter),
    appPage("help/$articleId", HelpCenter),
    appPage("security/users", UserList),
    appPage("security/users/invite", InviteUsers),
    appPage("security/users/create", UserDetail),
    appPage("security/users/$id", UserDetail),
    appPage("security/roles", RoleList),
    appPage("security/roles/create", RoleDetail),
    appPage("security/roles/$id", RoleDetail),
    appPage("security/permissions", PermissionList),
    appPage("security/audit", AuditList),
    appPage("security/audit/$id", AuditDetail),
    billingRoute,
    appPage("billing/plans", PlanSelection),
    appPage("billing/payment", PaymentResult),
    appPage("billing/payment-method", PaymentMethodResult),
    appPage("billing/storage", StorageManager),
    appPage("billing/close", CloseAccount),
    appPage("billing/transfer-ownership", TransferOwnership),
  ]),
]);

const router = createRouter({
  routeTree,
  defaultPendingComponent: PendingFallback,
  // The default waits a second before showing it, which reads as a blank screen.
  defaultPendingMs: 200,
  defaultErrorComponent: RouteErrorFallback,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default router;
