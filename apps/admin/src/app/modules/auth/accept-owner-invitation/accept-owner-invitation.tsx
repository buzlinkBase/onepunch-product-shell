import { notification } from "antd";
import {
  BankOutlined,
  CheckCircleOutlined,
  MailOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Link, useLocation } from "@tanstack/react-router";
import { authErrorMessage } from "@onepunch/core/auth/auth-error-message";
import { problemDetail } from "@onepunch/core/auth/guard-error";
import { Button } from "@onepunch/ui/components/button/button";
import { usePublishedTerms } from "@onepunch/ui/legal/hooks/use-terms-queries";
import InvitationStatusCard from "../accept-invitation/components/invitation-status-card";
import InvitedAccountForm from "../accept-invitation/components/invited-account-form";
import {
  useAcceptOwnerInvitationMutation,
  useClaimOwnerInvitationMutation,
  useGoogleOwnerSignUpMutation,
  useOwnerInvitationPreviewQuery,
} from "./hooks/use-owner-invitation-queries";

const companies = (count: number) =>
  count === 1 ? "one company" : `up to ${count} companies`;

const showError = (err: unknown) =>
  notification.error({
    message: "Couldn't accept invitation",
    description: problemDetail(
      err,
      authErrorMessage(err, "Something went wrong. Please try again."),
    ),
  });

/** Opens an owner account from our invitation, then goes on to setting up the company. */
export default function AcceptOwnerInvitation() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token") ?? "";
  const previewQuery = useOwnerInvitationPreviewQuery(token);
  const preview = previewQuery.data;
  const accept = useAcceptOwnerInvitationMutation();
  const googleSignUp = useGoogleOwnerSignUpMutation();
  const claim = useClaimOwnerInvitationMutation();
  const { data: terms } = usePublishedTerms();

  if (token && previewQuery.isPending) {
    return <InvitationStatusCard title="Checking your invitation…" loading />;
  }

  if (!preview?.valid) {
    return (
      <InvitationStatusCard
        icon={<WarningOutlined />}
        title="Invitation expired or invalid"
        subtitle="This link was already used, replaced or has expired. Contact us for a new one."
      >
        <div className="text-center">
          <Link to="/login">Back to sign in</Link>
        </div>
      </InvitationStatusCard>
    );
  }

  if (claim.isSuccess) {
    return (
      <InvitationStatusCard
        icon={<CheckCircleOutlined />}
        title="Your account is ready"
        subtitle={`You can now create ${companies(preview.includedCompanies)}. Sign in as ${preview.email} to set it up.`}
      >
        <Link to="/login">
          <Button type="primary" block size="large">
            Sign in
          </Button>
        </Link>
      </InvitationStatusCard>
    );
  }

  if (preview.accountExists) {
    return (
      <InvitationStatusCard
        icon={<MailOutlined />}
        title="You already have an account"
        subtitle={`Add this invitation to the account for ${preview.email}, so it can create ${companies(preview.includedCompanies)}.`}
      >
        <Button
          type="primary"
          block
          size="large"
          loading={claim.isPending}
          onClick={() => claim.mutate(token, { onError: showError })}
        >
          Add to my account
        </Button>
      </InvitationStatusCard>
    );
  }

  return (
    <InvitedAccountForm
      icon={<BankOutlined />}
      title="Create your account"
      subtitle={`You've been invited to One Punch. Create your account, then create ${companies(preview.includedCompanies)}.`}
      email={preview.email}
      initialName={preview.name}
      submitLabel="Create account"
      // The public Terms, not useTermsLive: that asks as whoever is signed in here.
      termsRequired={!!terms}
      // isSuccess too: the page is leaving, so the button keeps spinning until it does.
      submitting={accept.isPending || accept.isSuccess}
      googleJoining={googleSignUp.isPending || googleSignUp.isSuccess}
      onSubmit={(values) =>
        accept.mutate(
          { token, ...values, termsVersion: terms?.version },
          { onError: showError },
        )
      }
      onGoogleCode={(code) =>
        googleSignUp.mutate(
          { code, token, termsVersion: terms?.version },
          { onError: showError },
        )
      }
    />
  );
}
