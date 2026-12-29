import { useDeferredValue, useEffect, useState } from "react";
import { Alert, Checkbox, Input, Space, Tag, type TableProps } from "antd";
import {
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate, useRouterState, useSearch } from "@tanstack/react-router";
import { useHasPermission } from "@onepunch/core/hooks/use-has-permission";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { Button } from "@onepunch/ui/components/button/button";
import { FitTable } from "@onepunch/ui/components/fit-table/fit-table";
import { PermissionGate } from "@onepunch/ui/components/permission-gate/permission-gate";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { RECORD_LABEL } from "../../constants/label.const";
import {
  recordKindByRoute,
  type RecordField,
  type RecordKindConfig,
} from "../../constants/record-kinds.const";
import type { MasterRecord } from "../../models/api/master-record.model";
import { useMasterRecords } from "../../hooks/use-master-record-queries";
import { RecordFormModal } from "../../components/record-form-modal/record-form-modal";
import { RecordName } from "../../components/record-name/record-name";

const PAGE_SIZE = 20;

type Column = NonNullable<TableProps<MasterRecord>["columns"]>[number];

// The fields worth a column; the rest are in the form.
const FIELD_COLUMNS: Partial<Record<RecordField, Column>> = {
  contactPerson: {
    title: RECORD_LABEL.CONTACT_PERSON,
    dataIndex: "contactPerson",
  },
  phone: { title: RECORD_LABEL.PHONE, dataIndex: "phone" },
  email: { title: RECORD_LABEL.EMAIL, dataIndex: "email" },
  tin: { title: RECORD_LABEL.TIN, dataIndex: "tin" },
  brand: { title: RECORD_LABEL.BRAND, dataIndex: "brand" },
};

const parentColumn = (config: RecordKindConfig): Column => ({
  title:
    config.slug === "item"
      ? RECORD_LABEL.CATEGORY
      : RECORD_LABEL.PARENT_CATEGORY,
  key: "parent",
  render: (_, record) => (
    <RecordName slug="item-category" id={record.parentId} />
  ),
});

const fieldColumns = (config: RecordKindConfig): Column[] =>
  config.fields.flatMap((field) => {
    const column =
      field === "parentId" ? parentColumn(config) : FIELD_COLUMNS[field];
    return column ? [column] : [];
  });

/** The kind of record from the route; each kind gets a fresh page. */
export default function MasterRecordListPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const config = recordKindByRoute(pathname.split("/").pop() ?? "");
  if (!config) return null;
  return <MasterRecordList key={config.slug} config={config} />;
}

/** One kind of shared record: list, add and edit. Records are made inactive, never deleted. */
function MasterRecordList({ config }: { config: RecordKindConfig }) {
  // Another page may link here already searched for one record.
  const linked = useSearch({ strict: false }) as {
    search?: string;
    add?: unknown;
  };
  const [search, setSearch] = useState(linked.search ?? "");
  // A linked record must show even when it is inactive.
  const [includeInactive, setIncludeInactive] = useState(!!linked.search);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<MasterRecord | undefined>();
  // Another screen's "Add new" link asks for the add form with ?add=1.
  const mayCreate = useHasPermission(...[config.permissions.create].flat());
  const asked = linked.add !== undefined;
  const [formOpen, setFormOpen] = useState(
    () => asked && mayCreate && !config.keptBy,
  );
  const navigate = useNavigate();

  // Once read, the request leaves the address, so a refresh doesn't open the form again.
  useEffect(() => {
    if (asked) void navigate({ to: ".", search: {}, replace: true });
  }, [asked, navigate]);

  const { data, isLoading, isFetching, refetch, error } = useMasterRecords(
    config.slug,
    {
      search: useDeferredValue(search.trim()),
      includeInactive,
      page,
      pageSize: PAGE_SIZE,
    },
  );

  const openForm = (record?: MasterRecord) => {
    setEditing(record);
    setFormOpen(true);
  };

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <PageTitle info={config.info}>{config.title}</PageTitle>
          <Space>
            <Button
              aria-label="Refresh"
              icon={<ReloadOutlined spin={isFetching} />}
              onClick={() => refetch()}
            />
            {!config.keptBy && (
              <PermissionGate permission={config.permissions.create}>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => openForm()}
                >
                  {RECORD_LABEL.ADD} {config.singular}
                </Button>
              </PermissionGate>
            )}
          </Space>
        </div>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message={apiErrorMessage(error, RECORD_LABEL.LOAD_FAILED)}
        />
      ) : (
        <>
          <Space className="mb-4" wrap>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder={RECORD_LABEL.SEARCH}
              className="w-72"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Checkbox
              checked={includeInactive}
              onChange={(e) => {
                setIncludeInactive(e.target.checked);
                setPage(1);
              }}
            >
              {RECORD_LABEL.SHOW_INACTIVE}
            </Checkbox>
          </Space>
          <FitTable<MasterRecord>
            rowKey="id"
            loading={isLoading}
            dataSource={data?.items ?? []}
            pagination={{
              current: page,
              pageSize: PAGE_SIZE,
              total: data?.total ?? 0,
              onChange: setPage,
              showSizeChanger: false,
              hideOnSinglePage: true,
            }}
            columns={[
              { title: RECORD_LABEL.CODE, dataIndex: "code", width: 140 },
              { title: RECORD_LABEL.NAME, dataIndex: "name" },
              ...fieldColumns(config),
              {
                title: RECORD_LABEL.STATUS,
                key: "status",
                width: 110,
                render: (_, record) =>
                  record.isActive ? (
                    <Tag color="success">{RECORD_LABEL.ACTIVE}</Tag>
                  ) : (
                    <Tag>{RECORD_LABEL.INACTIVE}</Tag>
                  ),
              },
              {
                key: "actions",
                width: 70,
                align: "right",
                render: (_, record) => (
                  <PermissionGate permission={config.permissions.edit}>
                    <Button
                      type="text"
                      aria-label={`${RECORD_LABEL.EDIT} ${record.name}`}
                      icon={<EditOutlined />}
                      onClick={() => openForm(record)}
                    />
                  </PermissionGate>
                ),
              },
            ]}
          />
        </>
      )}

      <RecordFormModal
        config={config}
        record={editing}
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
