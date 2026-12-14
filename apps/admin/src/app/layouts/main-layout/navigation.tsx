import type { ReactNode } from "react";
import {
  FEATURE_KEYS,
  type FeatureKey,
} from "@onepunch/core/constants/entitlement-keys.const";
import {
  ApartmentOutlined,
  AuditOutlined,
  BankOutlined,
  CloudServerOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  PartitionOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  CreditCardOutlined,
  HomeOutlined,
  KeyOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";

export interface AdminNavItem {
  label: string;
  path: string;
  icon: ReactNode;
  /** Shown when the user holds any of these. None: every signed-in user. */
  permission?: string[];
  /** Hidden while the company's plan doesn't include this feature. */
  feature?: FeatureKey;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

// Same permission HRIS's organization setup screens used.
const ORG_VIEW = ["Organization Setup:View"];

/** The Admin app's menu, in order. Same permission codes as the pages had in HRIS. */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Home", path: "/", icon: <HomeOutlined /> },
      { label: "Company", path: "/company", icon: <BankOutlined /> },
    ],
  },
  {
    label: "Organization",
    items: [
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
    label: "Users & Access",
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
    items: [
      { label: "My Profile", path: "/profile", icon: <UserOutlined /> },
      { label: "Help Center", path: "/help", icon: <QuestionCircleOutlined /> },
    ],
  },
];

const ITEMS = ADMIN_NAV.flatMap((group) => group.items);

/** The menu item a page belongs to: the longest menu path the page's path starts with. */
export function findNavItem(pathname: string): AdminNavItem | undefined {
  return ITEMS.filter(
    (item) =>
      pathname === item.path ||
      (item.path !== "/" && pathname.startsWith(`${item.path}/`)),
  ).sort((a, b) => b.path.length - a.path.length)[0];
}

/** The icon of the menu page a route belongs to (see PageTitle). */
export function getPageIcon(pathname: string): ReactNode {
  return findNavItem(pathname)?.icon;
}
