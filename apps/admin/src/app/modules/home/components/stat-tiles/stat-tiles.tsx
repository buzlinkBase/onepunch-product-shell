import type { FC } from "react";
import { Progress, theme } from "antd";
import {
  ApartmentOutlined,
  CloudServerOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useStorageStatus } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import {
  STORAGE_LEVEL_COLOR,
  formatStorage,
  gaugePercent,
} from "@onepunch/core/subscription/utils/storage";
import { useUsers } from "@/app/modules/security/users/hooks/use-user-queries";
import { usePlanRoles } from "@/app/modules/security/roles/hooks/use-plan-roles";
import { HOME_LABEL } from "../../constants/label.const";
import { useOrgUnitCounts } from "../../hooks/use-home-queries";
import { StatTile } from "../stat-tile/stat-tile";

const USERS_VIEW = ["Users:View", "Tenant Members:Manage"];
const ROLES_VIEW = ["Roles:View", "Tenant Roles:Manage"];
const ORG_VIEW = ["Organization Setup:View"];
const STORAGE_VIEW = ["Storage:View", "Storage:Manage"];

function UsersTile() {
  const { data, isLoading } = useUsers();
  const users = data ?? [];
  const invited = users.filter((u) => u.status === "Invited").length;
  return (
    <StatTile
      icon={<TeamOutlined />}
      label={HOME_LABEL.USERS}
      value={users.length - invited}
      hint={
        invited
          ? HOME_LABEL.USERS_HINT_INVITED(invited)
          : HOME_LABEL.USERS_HINT_NONE
      }
      to="/security/users"
      loading={isLoading}
    />
  );
}

function RolesTile() {
  const { data, isLoading } = usePlanRoles();
  return (
    <StatTile
      icon={<SafetyCertificateOutlined />}
      label={HOME_LABEL.ROLES}
      value={data.length}
      hint={HOME_LABEL.ROLES_HINT}
      to="/security/roles"
      loading={isLoading}
    />
  );
}

function OrganizationTile() {
  const { counts, isLoading } = useOrgUnitCounts(true);
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  const breakdown = counts
    .filter((c) => c.count > 0)
    .slice(0, 3)
    .map((c) => `${c.count} ${c.kind.title.toLowerCase()}`)
    .join(" · ");
  return (
    <StatTile
      icon={<ApartmentOutlined />}
      label={HOME_LABEL.ORGANIZATION}
      value={total}
      hint={breakdown || HOME_LABEL.ORGANIZATION_HINT_EMPTY}
      to="/organization/branches"
      loading={isLoading}
    />
  );
}

function StorageTile() {
  const { data, isLoading } = useStorageStatus();
  const { token } = theme.useToken();
  const canOpen = authStorage.hasAnyPermission(...STORAGE_VIEW);
  const measured = data && data.usedMb !== null && data.limitMb !== null;
  return (
    <StatTile
      icon={<CloudServerOutlined />}
      label={HOME_LABEL.STORAGE}
      value={
        measured
          ? `${Math.round(gaugePercent(data.percentUsed))}%`
          : formatStorage(data?.usedMb ?? 0)
      }
      hint={
        measured ? (
          <div className="flex flex-col gap-1">
            <span className="truncate">
              {HOME_LABEL.STORAGE_OF(
                formatStorage(data.usedMb),
                formatStorage(data.limitMb),
              )}
            </span>
            <Progress
              percent={gaugePercent(data.percentUsed)}
              showInfo={false}
              size={{ height: 6 }}
              strokeColor={token[STORAGE_LEVEL_COLOR[data.level]]}
              className="m-0! block! leading-none!"
            />
          </div>
        ) : (
          HOME_LABEL.STORAGE_UNLIMITED
        )
      }
      to={canOpen ? "/billing/storage" : undefined}
      loading={isLoading}
    />
  );
}

/** A figure Home can show, and who may see it. Add a tile by adding an entry. */
interface HomeTile {
  key: string;
  /** Shown when the person holds any of these. None: everyone. */
  permission?: string[];
  Component: FC;
}

const HOME_TILES: readonly HomeTile[] = [
  { key: "users", permission: USERS_VIEW, Component: UsersTile },
  { key: "roles", permission: ROLES_VIEW, Component: RolesTile },
  { key: "organization", permission: ORG_VIEW, Component: OrganizationTile },
  { key: "storage", Component: StorageTile },
];

/** The row of figures at the top of Home: only the ones this person may open. */
export function StatTiles() {
  useAuthUser(); // re-check permissions when the session changes
  const tiles = HOME_TILES.filter(
    (tile) =>
      !tile.permission || authStorage.hasAnyPermission(...tile.permission),
  );
  if (tiles.length === 0) return null;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map(({ key, Component }) => (
        <Component key={key} />
      ))}
    </div>
  );
}
