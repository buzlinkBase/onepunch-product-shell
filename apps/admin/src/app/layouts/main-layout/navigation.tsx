import type { ReactNode } from "react";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import {
  FEATURE_KEYS,
  type FeatureKey,
} from "@onepunch/core/constants/entitlement-keys.const";
import {
  ApartmentOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BankOutlined,
  CloudServerOutlined,
  ColumnWidthOutlined,
  ContactsOutlined,
  DatabaseOutlined,
  DropboxOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  PartitionOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  SolutionOutlined,
  CreditCardOutlined,
  HomeOutlined,
  KeyOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  TruckOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  RECORD_KINDS,
  RECORDS_ROUTE,
  type RecordSlug,
} from "@/app/modules/master-records/constants/record-kinds.const";

export interface AdminNavItem {
  label: string;
  path: string;
  icon: ReactNode;
  /** Shown when the user holds any of these. None: every signed-in user. */
  permission?: string[];
  /** Hidden while the company's plan doesn't include this feature. */
  feature?: FeatureKey;
  /** Hidden while the plan includes none of these: a page several products share. */
  anyFeature?: FeatureKey[];
}

export interface AdminNavGroup {
  label: string;
  /** The collapsible group's icon in the side menu. */
  icon?: ReactNode;
  /** Its pages sit at the top of the menu (like HRIS's Dashboard) instead of in a collapsible group. */
  flat?: boolean;
  items: AdminNavItem[];
}

// Same permission HRIS's organization setup screens used.
const ORG_VIEW = ["Organization Setup:View"];

const RECORD_ICONS: Record<RecordSlug, ReactNode> = {
  client: <SolutionOutlined />,
  supplier: <TruckOutlined />,
  consumer: <UserOutlined />,
  item: <DropboxOutlined />,
  "item-category": <AppstoreOutlined />,
  unit: <ColumnWidthOutlined />,
};

/** Also opened from the gear in the header. */
export const COMPANY_PATH = "/company";

/** The Admin app's menu, in order. Same permission codes as the pages had in HRIS. */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "Overview",
    flat: true,
    items: [
      { label: "Home", path: "/", icon: <HomeOutlined /> },
      { label: "Company", path: COMPANY_PATH, icon: <BankOutlined /> },
    ],
  },
  {
    label: "Organization",
    icon: <ApartmentOutlined />,
    items: [
      {
        label: "Employees",
        path: "/employees",
        icon: <ContactsOutlined />,
        permission: ["Workforce Setup:View"],
      },
      {
        label: "Branches",
        path: "/organization/branches",
        icon: <ShopOutlined />,
        permission: ORG_VIEW,
      },
      {
        label: "Departments",
        path: "/organization/departments",
        icon: <ApartmentOutlined />,
        permission: ORG_VIEW,
      },
      {
        label: "Sections",
        path: "/organization/sections",
        icon: <PartitionOutlined />,
        permission: ORG_VIEW,
      },
      {
        label: "Positions",
        path: "/organization/positions",
        icon: <IdcardOutlined />,
        permission: ORG_VIEW,
      },
      {
        label: "Project Sites",
        path: "/organization/project-sites",
        icon: <EnvironmentOutlined />,
        permission: ORG_VIEW,
      },
    ],
  },
  {
    label: "Shared Records",
    icon: <DatabaseOutlined />,
    items: RECORD_KINDS.map((kind) => ({
      label: kind.title,
      path: `${RECORDS_ROUTE}/${kind.route}`,
      icon: RECORD_ICONS[kind.slug],
      permission: kind.permissions.view,
      anyFeature: kind.features,
    })),
  },
  {
    label: "Users & Access",
    icon: <TeamOutlined />,
    items: [
      {
        label: "Users",
        path: "/security/users",
        icon: <TeamOutlined />,
        permission: ["Users:View", "Tenant Members:Manage"],
      },
      {
        label: "Invite Users",
        path: "/security/users/invite",
        icon: <UserAddOutlined />,
        permission: ["Users:Invite"],
      },
      {
        label: "Roles",
        path: "/security/roles",
        icon: <SafetyCertificateOutlined />,
        permission: ["Roles:View", "Tenant Roles:Manage"],
      },
      {
        label: "Permissions",
        path: "/security/permissions",
        icon: <KeyOutlined />,
        permission: ["Permissions:View", "Tenant Roles:Manage"],
      },
      {
        label: "Audit Trail",
        path: "/security/audit",
        icon: <AuditOutlined />,
        permission: ["Audit Trail:View"],
        feature: FEATURE_KEYS.AUDIT_TRAIL,
      },
    ],
  },
  {
    label: "Subscription",
    icon: <CreditCardOutlined />,
    items: [
      {
        label: "Billing",
        path: "/billing",
        icon: <CreditCardOutlined />,
        permission: ["Billing:View"],
      },
      {
        label: "Storage",
        path: "/billing/storage",
        icon: <CloudServerOutlined />,
        permission: ["Storage:View", "Storage:Manage"],
      },
    ],
  },
  {
    label: "Account",
    icon: <UserOutlined />,
    items: [
      { label: "My Profile", path: "/profile", icon: <UserOutlined /> },
      { label: "Help Center", path: "/help", icon: <QuestionCircleOutlined /> },
    ],
  },
];

/**
 * Whether the signed-in person sees a menu page: they hold one of its permissions and the plan
 * includes its feature (or one of them). The side menu and Home's shortcuts both use it.
 */
export function canSeeNavItem(
  item: AdminNavItem,
  isLocked: (feature: FeatureKey) => boolean,
): boolean {
  const permitted =
    !item.permission || authStorage.hasAnyPermission(...item.permission);
  const included =
    !(item.feature && isLocked(item.feature)) &&
    (!item.anyFeature || item.anyFeature.some((f) => !isLocked(f)));
  return permitted && included;
}

const ITEMS = ADMIN_NAV.flatMap((group) => group.items);

/** The menu item a page belongs to: the longest menu path the page's path starts with. */
export function findNavItem(pathname: string): AdminNavItem | undefined {
  return ITEMS.filter(
    (item) =>
      pathname === item.path ||
      (item.path !== "/" && pathname.startsWith(`${item.path}/`)),
  ).sort((a, b) => b.path.length - a.path.length)[0];
}

/** The collapsible group a page sits in, if any. */
export function findNavGroup(
  item: AdminNavItem | undefined,
): AdminNavGroup | undefined {
  return item
    ? ADMIN_NAV.find((group) => group.items.includes(item))
    : undefined;
}

/** The icon of the menu page a route belongs to (see PageTitle). */
export function getPageIcon(pathname: string): ReactNode {
  return findNavItem(pathname)?.icon;
}
