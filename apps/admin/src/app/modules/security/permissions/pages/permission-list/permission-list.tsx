import { PageTitle } from "@/shared/components/page-title/page-title";
import { usePermissions } from "../../hooks/use-permission-queries";
import PermissionTable from "../../components/permission-table";
import { PERMISSION_LABEL } from "../../constants/label.const";

export default function PermissionList() {
  const { data: permissions = [], isLoading } = usePermissions();

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>
            <PageTitle info="System-seeded catalog of granular access rights that roles can be granted. Read-only — assign these to a role from Security → Roles.">
              {PERMISSION_LABEL.TITLE}
            </PageTitle>
          </div>
        </div>
      </div>
      <PermissionTable data={permissions} loading={isLoading} />
    </div>
  );
}
