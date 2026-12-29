import { useEffect, useMemo, useState } from "react";
import { Alert, Input, Popconfirm, Space } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate, useRouterState, useSearch } from "@tanstack/react-router";
import { useHasPermission } from "@onepunch/core/hooks/use-has-permission";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import { Button } from "@onepunch/ui/components/button/button";
import { PermissionGate } from "@onepunch/ui/components/permission-gate/permission-gate";
import { PageTitle } from "@/shared/components/page-title/page-title";
import {
  ORG_UNIT_LABEL,
  orgUnitKind,
  orgUnitKindByRoute,
  type OrgUnitKindConfig,
} from "../../constants/org-unit-kinds.const";
import type { OrgUnit } from "../../models/api/org-unit.model";
import {
  useDeleteOrgUnit,
  useOrgUnits,
} from "../../hooks/use-org-unit-queries";
import { OrgUnitFormModal } from "../../components/org-unit-form-modal/org-unit-form-modal";
import { FitTable } from "@onepunch/ui/components/fit-table/fit-table";

/** The kind of organization unit from the route; each kind gets a fresh page. */
export default function OrgUnitListPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const config = orgUnitKindByRoute(pathname.split("/").pop() ?? "");
  if (!config) return null;
  return <OrgUnitList key={config.slug} config={config} />;
}

/** One kind of organization unit: list, add, edit, delete. */
function OrgUnitList({ config }: { config: OrgUnitKindConfig }) {
  const parentSlug = config.parent && orgUnitKind(config.parent.kind).slug;

  const {
    data = [],
    isLoading,
    isFetching,
    refetch,
    error,
  } = useOrgUnits(config.slug);
  const { data: parents = [] } = useOrgUnits(parentSlug);
  const { mutateAsync: remove } = useDeleteOrgUnit(config.slug);

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<OrgUnit | undefined>();
  // Another app's "Add new" link asks for the add form with ?add=1.
  const linked = useSearch({ strict: false }) as { add?: unknown };
  const mayCreate = useHasPermission("Organization Setup:Create");
  const asked = linked.add !== undefined;
  const [formOpen, setFormOpen] = useState(() => asked && mayCreate);
  const navigate = useNavigate();

  // Once read, the request leaves the address, so a refresh doesn't open the form again.
  useEffect(() => {
    if (asked) void navigate({ to: ".", search: {}, replace: true });
  }, [asked, navigate]);

  const parentName = useMemo(
    () => new Map(parents.map((p) => [p.id, `${p.code} — ${p.name}`])),
    [parents],
  );
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? data.filter(
          (u) =>
            u.code.toLowerCase().includes(term) ||
            u.name.toLowerCase().includes(term),
        )
      : data;
  }, [data, search]);

  const openForm = (unit?: OrgUnit) => {
    setEditing(unit);
    setFormOpen(true);
  };

  const onDelete = async (unit: OrgUnit) => {
    try {
      await remove(unit.id);
      getNotify().success({
        message: ORG_UNIT_LABEL.DELETED,
      });
    } catch (err) {
      getNotify().error({
        message: ORG_UNIT_LABEL.DELETE_FAILED,
        description: apiErrorMessage(err, ORG_UNIT_LABEL.TRY_AGAIN),
      });
    }
  };

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <PageTitle info={ORG_UNIT_LABEL.INFO}>{config.title}</PageTitle>
          <Space>
            <Button
              aria-label="Refresh"
              icon={<ReloadOutlined spin={isFetching} />}
              onClick={() => refetch()}
            />
            <PermissionGate permission="Organization Setup:Create">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => openForm()}
              >
                {ORG_UNIT_LABEL.ADD} {config.singular}
              </Button>
            </PermissionGate>
          </Space>
        </div>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message={apiErrorMessage(error, ORG_UNIT_LABEL.LOAD_FAILED)}
        />
      ) : (
        <>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder={ORG_UNIT_LABEL.SEARCH}
            className="mb-4 max-w-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FitTable<OrgUnit>
            rowKey="id"
            loading={isLoading}
            dataSource={rows}
            pagination={{ pageSize: 20, hideOnSinglePage: true }}
            columns={[
              { title: ORG_UNIT_LABEL.CODE, dataIndex: "code", width: 140 },
              { title: ORG_UNIT_LABEL.NAME, dataIndex: "name" },
              ...(config.parent
                ? [
                    {
                      title: config.parent.label,
                      key: "parent",
                      render: (_: unknown, unit: OrgUnit) =>
                        (unit.parentId && parentName.get(unit.parentId)) ?? "—",
                    },
                  ]
                : []),
              ...(config.hasAddress
                ? [{ title: ORG_UNIT_LABEL.ADDRESS, dataIndex: "address" }]
                : []),
              {
                key: "actions",
                width: 110,
                align: "right" as const,
                render: (_: unknown, unit: OrgUnit) => (
                  <Space>
                    <PermissionGate permission="Organization Setup:Edit">
                      <Button
                        type="text"
                        aria-label={ORG_UNIT_LABEL.EDIT}
                        icon={<EditOutlined />}
                        onClick={() => openForm(unit)}
                      />
                    </PermissionGate>
                    <PermissionGate permission="Organization Setup:Delete">
                      <Popconfirm
                        title={`${ORG_UNIT_LABEL.DELETE} ${unit.name}?`}
                        onConfirm={() => onDelete(unit)}
                      >
                        <Button
                          type="text"
                          danger
                          aria-label={ORG_UNIT_LABEL.DELETE}
                          icon={<DeleteOutlined />}
                        />
                      </Popconfirm>
                    </PermissionGate>
                  </Space>
                ),
              },
            ]}
          />
        </>
      )}

      <OrgUnitFormModal
        config={config}
        unit={editing}
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
