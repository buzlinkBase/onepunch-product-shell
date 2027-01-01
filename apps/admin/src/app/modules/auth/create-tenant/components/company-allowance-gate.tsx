import type { ReactNode } from "react";
import { BankOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useLogoutMutation } from "@onepunch/core/auth/hooks/use-auth-mutations";
import { useCompanyAllowance } from "@onepunch/core/subscription/hooks/use-company-allowance";
import type { CompanyAllowanceResponse } from "@onepunch/core/subscription/models/api/response/company-allowance-response.model";
import { Button } from "@onepunch/ui/components/button/button";
import InvitationStatusCard from "../../accept-invitation/components/invitation-status-card";

interface CompanyAllowanceGateProps {
  /** Given what the account may create, when that could be read. */
  children: (allowance?: CompanyAllowanceResponse) => ReactNode;
}

/**
 * Shows the company form only to someone who may create a company; anyone else is told to contact us.
 * A company still being set up is never blocked: it already counts, and this page is where it finishes.
 */
export function CompanyAllowanceGate({ children }: CompanyAllowanceGateProps) {
  const navigate = useNavigate();
  const resuming = authStorage
    .getTenants()
    .some((t) => t.state === "Provisioning");
  const { data, isLoading, isFetching, refetch } =
    useCompanyAllowance(!resuming);
  const { mutateAsync: logout, isPending: signingOut } = useLogoutMutation();

  const signOut = async () => {
    await logout().catch(() => {});
    authStorage.clear();
    window.location.assign("/login");
  };

  if (isLoading) return <InvitationStatusCard title="One moment…" loading />;
  // Couldn't be read: let them try, the server checks again.
  if (resuming || !data || data.canCreate) return children(data);

  const hasCompany = authStorage.getTenants().length > 0;
  return (
    <InvitationStatusCard
      icon={<BankOutlined />}
      title="Contact us to add a company"
      subtitle={
        data.refusal ?? "Your account can't create a company. Contact us."
      }
    >
      <div className="flex flex-col gap-3">
        <Button
          type="primary"
          block
          size="large"
          loading={isFetching}
          onClick={() => void refetch()}
        >
          Check again
        </Button>
        {hasCompany ? (
          <Button
            block
            size="large"
            onClick={() => void navigate({ to: "/dashboard" })}
          >
            Back to dashboard
          </Button>
        ) : (
          <Button
            block
            size="large"
            loading={signingOut}
            onClick={() => void signOut()}
          >
            Sign out
          </Button>
        )}
      </div>
    </InvitationStatusCard>
  );
}
