import { useState } from "react";
import { MailOutlined } from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { RequirePermission } from "@onepunch/core/auth/require-permission";
import BatchInviteModal from "../../components/batch-invite-modal/batch-invite-modal";
import { INVITE_USERS_LABEL } from "../../constants/label.const";

export default function InviteUsers() {
  const [open, setOpen] = useState(false);

  return (
    <RequirePermission permission="Users:Invite">
      <div className="content-page">
        <div className="page-toolbar">
          <div className="page-toolbar-row">
            <div>
              <PageTitle info={INVITE_USERS_LABEL.SUBTITLE}>
                {INVITE_USERS_LABEL.TITLE}
              </PageTitle>
            </div>
            <Button
              type="primary"
              icon={<MailOutlined />}
              onClick={() => setOpen(true)}
            >
              {INVITE_USERS_LABEL.BUTTON}
            </Button>
          </div>
        </div>
        <BatchInviteModal
          open={open}
          onClose={() => setOpen(false)}
          defaultEntityType="Employee"
        />
      </div>
    </RequirePermission>
  );
}
