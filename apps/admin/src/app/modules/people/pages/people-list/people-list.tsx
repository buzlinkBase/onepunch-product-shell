import { useMemo, useState } from "react";
import { Alert, Input, Space, Table, Tag } from "antd";
import {
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import type { Person } from "@onepunch/core/people/person.model";
import { personName } from "@onepunch/core/people/person-name";
import { usePeople } from "@onepunch/core/people/use-people";
import { Button } from "@onepunch/ui/components/button/button";
import { PermissionGate } from "@onepunch/ui/components/permission-gate/permission-gate";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { useOrgUnits } from "../../../organization/hooks/use-org-unit-queries";
import { PersonFormModal } from "../../components/person-form-modal/person-form-modal";
import { PEOPLE_LABEL } from "../../constants/label.const";

/** The company's people: list, add, edit, mark inactive. */
export default function PeopleListPage() {
  const { data = [], isLoading, isFetching, refetch, error } = usePeople();
  const { data: departments = [] } = useOrgUnits("department");
  const { data: positions = [] } = useOrgUnits("position");

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Person | undefined>();
  const [formOpen, setFormOpen] = useState(false);

  const unitName = useMemo(
    () => new Map([...departments, ...positions].map((u) => [u.id, u.name])),
    [departments, positions],
  );
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? data.filter((p) =>
          [p.employeeNumber, personName(p), p.email ?? ""].some((text) =>
            text.toLowerCase().includes(term),
          ),
        )
      : data;
  }, [data, search]);

  const openForm = (person?: Person) => {
    setEditing(person);
    setFormOpen(true);
  };

  const unit = (id?: string | null) => (id && unitName.get(id)) || "—";

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <PageTitle info={PEOPLE_LABEL.INFO}>{PEOPLE_LABEL.TITLE}</PageTitle>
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
                {PEOPLE_LABEL.ADD}
              </Button>
            </PermissionGate>
          </Space>
        </div>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message={apiErrorMessage(error, PEOPLE_LABEL.LOAD_FAILED)}
        />
      ) : (
        <>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder={PEOPLE_LABEL.SEARCH}
            className="mb-4 max-w-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Table<Person>
            rowKey="id"
            loading={isLoading}
            dataSource={rows}
            scroll={{ x: "max-content" }}
            pagination={{ pageSize: 20, hideOnSinglePage: true }}
            columns={[
              {
                title: PEOPLE_LABEL.EMPLOYEE_NUMBER,
                dataIndex: "employeeNumber",
              },
              {
                title: PEOPLE_LABEL.NAME,
                key: "name",
                render: (_, person) => personName(person),
              },
              { title: PEOPLE_LABEL.EMAIL, dataIndex: "email" },
              {
                title: PEOPLE_LABEL.DEPARTMENT,
                key: "department",
                render: (_, person) => unit(person.departmentId),
              },
              {
                title: PEOPLE_LABEL.POSITION,
                key: "position",
                render: (_, person) => unit(person.positionId),
              },
              {
                title: PEOPLE_LABEL.STATUS,
                key: "status",
                render: (_, person) => (
                  <Tag color={person.isActive ? "success" : "default"}>
                    {person.isActive
                      ? PEOPLE_LABEL.ACTIVE
                      : PEOPLE_LABEL.INACTIVE}
                  </Tag>
                ),
              },
              {
                key: "actions",
                align: "right",
                render: (_, person) => (
                  <PermissionGate permission="Organization Setup:Edit">
                    <Button
                      type="text"
                      aria-label={PEOPLE_LABEL.EDIT}
                      icon={<EditOutlined />}
                      onClick={() => openForm(person)}
                    />
                  </PermissionGate>
                ),
              },
            ]}
          />
        </>
      )}

      <PersonFormModal
        person={editing}
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
