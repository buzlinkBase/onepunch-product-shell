import { useDeferredValue, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { Alert, Checkbox, Input, Popconfirm, Space, Tag } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import { Button } from "@onepunch/ui/components/button/button";
import { PermissionGate } from "@onepunch/ui/components/permission-gate/permission-gate";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { useOrgUnits } from "@/app/modules/organization/hooks/use-org-unit-queries";
import { useHasHris } from "@/app/products/hris/use-has-hris";
import { EMPLOYEE_LABEL } from "../../constants/label.const";
import type { Employee } from "../../models/api/employee.model";
import {
  useDeleteEmployee,
  useEmployees,
} from "../../hooks/use-employee-queries";
import { EmployeeFormModal } from "../../components/employee-form-modal/employee-form-modal";
import { FitTable } from "@onepunch/ui/components/fit-table/fit-table";

const PAGE_SIZE = 20;

const fullName = (e: Employee) =>
  `${e.lastName}, ${[e.firstName, e.middleName, e.suffix].filter(Boolean).join(" ")}`;

/** The company's employees: list, add, edit and (without HRIS) delete. */
export default function EmployeeListPage() {
  const hasHris = useHasHris();
  // Another page may link here already searched for one person.
  const linked = useSearch({ strict: false }) as { search?: string };
  const [search, setSearch] = useState(linked.search ?? "");
  // A linked person must show even when they have left.
  const [includeSeparated, setIncludeSeparated] = useState(!!linked.search);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Employee | undefined>();
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading, isFetching, refetch, error } = useEmployees({
    search: useDeferredValue(search.trim()),
    includeSeparated,
    page,
    pageSize: PAGE_SIZE,
  });
  const { data: departments = [] } = useOrgUnits("department");
  const { data: positions = [] } = useOrgUnits("position");
  const { mutateAsync: remove } = useDeleteEmployee();

  const unitName = new Map(
    [...departments, ...positions].map((u) => [u.id, u.name]),
  );

  const openForm = (employee?: Employee) => {
    setEditing(employee);
    setFormOpen(true);
  };

  const onDelete = async (employee: Employee) => {
    try {
      await remove(employee.id);
      getNotify().success({ message: EMPLOYEE_LABEL.DELETED });
    } catch (err) {
      getNotify().error({
        message: EMPLOYEE_LABEL.DELETE_FAILED,
        description: apiErrorMessage(err, EMPLOYEE_LABEL.TRY_AGAIN),
      });
    }
  };

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <PageTitle info={EMPLOYEE_LABEL.INFO}>
            {EMPLOYEE_LABEL.TITLE}
          </PageTitle>
          <Space>
            <Button
              aria-label="Refresh"
              icon={<ReloadOutlined spin={isFetching} />}
              onClick={() => refetch()}
            />
            <PermissionGate permission="Workforce Setup:Create">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => openForm()}
              >
                {EMPLOYEE_LABEL.ADD}
              </Button>
            </PermissionGate>
          </Space>
        </div>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message={apiErrorMessage(error, EMPLOYEE_LABEL.LOAD_FAILED)}
        />
      ) : (
        <>
          <Space className="mb-4" wrap>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder={EMPLOYEE_LABEL.SEARCH}
              className="w-72"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Checkbox
              checked={includeSeparated}
              onChange={(e) => {
                setIncludeSeparated(e.target.checked);
                setPage(1);
              }}
            >
              {EMPLOYEE_LABEL.SHOW_SEPARATED}
            </Checkbox>
          </Space>
          <FitTable<Employee>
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
              { title: EMPLOYEE_LABEL.EMPLOYEE_NO, dataIndex: "employeeNo" },
              {
                title: EMPLOYEE_LABEL.NAME,
                key: "name",
                render: (_, e) => fullName(e),
              },
              {
                title: EMPLOYEE_LABEL.DEPARTMENT,
                key: "department",
                render: (_, e) =>
                  (e.departmentId && unitName.get(e.departmentId)) ?? "—",
              },
              {
                title: EMPLOYEE_LABEL.POSITION,
                key: "position",
                render: (_, e) =>
                  (e.positionId && unitName.get(e.positionId)) ?? "—",
              },
              { title: EMPLOYEE_LABEL.EMAIL, dataIndex: "email" },
              {
                title: EMPLOYEE_LABEL.STATUS,
                key: "status",
                render: (_, e) =>
                  e.isSeparated ? (
                    <Tag>{EMPLOYEE_LABEL.SEPARATED}</Tag>
                  ) : (
                    <Tag color="success">{EMPLOYEE_LABEL.ACTIVE}</Tag>
                  ),
              },
              {
                key: "actions",
                width: 110,
                align: "right",
                render: (_, employee) => (
                  <Space>
                    <PermissionGate permission="Workforce Setup:Edit">
                      <Button
                        type="text"
                        aria-label={EMPLOYEE_LABEL.EDIT}
                        icon={<EditOutlined />}
                        onClick={() => openForm(employee)}
                      />
                    </PermissionGate>
                    {!hasHris && (
                      <PermissionGate permission="Workforce Setup:Delete">
                        <Popconfirm
                          title={`${EMPLOYEE_LABEL.DELETE} ${fullName(employee)}?`}
                          onConfirm={() => onDelete(employee)}
                        >
                          <Button
                            type="text"
                            danger
                            aria-label={EMPLOYEE_LABEL.DELETE}
                            icon={<DeleteOutlined />}
                          />
                        </Popconfirm>
                      </PermissionGate>
                    )}
                  </Space>
                ),
              },
            ]}
          />
        </>
      )}

      <EmployeeFormModal
        employee={editing}
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
