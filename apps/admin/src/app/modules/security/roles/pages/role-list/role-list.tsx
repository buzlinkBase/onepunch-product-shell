import { Space } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useDeleteRole } from "../../hooks/use-role-queries";
import { usePlanRoles } from "../../hooks/use-plan-roles";
import RoleTable from "../../components/role-table";
import { ROLE_LABEL } from "../../constants/label.const";
import { PermissionGate } from "@onepunch/ui/components/permission-gate/permission-gate";

export default function RoleList() {
  const navigate = useNavigate();
  const { data: roles, isLoading } = usePlanRoles();
  const { mutate: remove } = useDeleteRole();

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>
            <PageTitle info="Manage custom roles and their permission grants. System roles are fixed and view-only.">
              {ROLE_LABEL.TITLE}
            </PageTitle>
          </div>
          <Space>
            <PermissionGate
              permission={["Tenant Roles:Manage", "Roles:Create"]}
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate({ to: "/security/roles/create" })}
              >
                Add Role
              </Button>
            </PermissionGate>
          </Space>
        </div>
      </div>

      <RoleTable data={roles} loading={isLoading} onDelete={remove} />
    </div>
  );
}
