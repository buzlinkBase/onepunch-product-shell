import { notification } from "antd";
import { TeamOutlined } from "@ant-design/icons";
import { authErrorMessage } from "@onepunch/core/auth/auth-error-message";
import { problemDetail } from "@onepunch/core/auth/guard-error";
import type { InvitationPreviewResponse } from "@onepunch/core/auth/models/response/invitation-preview-response.model";
import {
  useAcceptInvitationByTokenMutation,
  useGoogleJoinMutation,
} from "../../hooks/use-accept-invitation-queries";
import InvitedAccountForm from "../invited-account-form";

interface NewAccountFormProps {
  token: string;
  preview: InvitationPreviewResponse;
}

/** Invited to join a company, with no account yet. */
export default function NewAccountForm({
  token,
  preview,
}: NewAccountFormProps) {
  const acceptByToken = useAcceptInvitationByTokenMutation();
  const googleJoin = useGoogleJoinMutation();

  return (
    <InvitedAccountForm
      icon={<TeamOutlined />}
      title={`Join ${preview.tenantName}`}
      subtitle={`You've been invited as ${(preview.roles ?? [preview.role]).join(", ")}. Set up your account to get started — no separate email confirmation needed.`}
      email={preview.email}
      initialName={preview.name}
      submitLabel="Join company"
      // isSuccess too: onSuccess starts a full-page navigation, and the button must keep spinning
      // until the page actually unloads instead of flashing back to clickable.
      submitting={acceptByToken.isPending || acceptByToken.isSuccess}
      googleJoining={googleJoin.isPending || googleJoin.isSuccess}
      onSubmit={(values) =>
        acceptByToken.mutate(
          { token, ...values },
          {
            onError: (err) =>
              notification.error({
                message: "Couldn't accept invitation",
                description: problemDetail(err, "Failed to accept invitation."),
              }),
          },
        )
      }
      onGoogleCode={(code) =>
        googleJoin.mutate(
          { code, token },
          {
            onError: (err) =>
              notification.error({
                message: "Couldn't join company",
                description: problemDetail(
                  err,
                  authErrorMessage(err, "Google sign-up failed."),
                ),
              }),
          },
        )
      }
    />
  );
}
