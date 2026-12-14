import { useMemo, type ReactNode } from "react";
import { Card, Skeleton } from "antd";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@onepunch/ui/components/button/button";
import { StatusScreen } from "@onepunch/ui/components/status-screen/status-screen";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { OWNERSHIP_LABEL } from "../../constants/ownership-label.const";
import {
  useOwnershipTransferLinkAction,
  useOwnershipTransferPreview,
} from "../../hooks/use-ownership-queries";
import type { OwnershipTransferPreviewResponse } from "../../models/api/response/ownership-response.model";
import { joinCompanies } from "../../utils/ownership";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";

type LinkAction = "accept" | "decline";

function readLink(): { action: LinkAction | null; token: string } {
  const params = new URLSearchParams(window.location.search);
  const action = params.get("action");
  return {
    action: action === "accept" || action === "decline" ? action : null,
    token: params.get("token") ?? "",
  };
}

const card = (content: ReactNode) => (
  <Card>
    <div className="py-2">{content}</div>
  </Card>
);

function offerText(
  action: LinkAction,
  offer: OwnershipTransferPreviewResponse,
) {
  const from = offer.fromName || offer.fromEmail;
  if (action === "decline")
    return OWNERSHIP_LABEL.LINK_DECLINE_TEXT.replace("{from}", from);
  const text = OWNERSHIP_LABEL.LINK_TEXT.replace("{from}", from).replace(
    "{companies}",
    joinCompanies(offer.companies),
  );
  const plan = OWNERSHIP_LABEL.LINK_PLAN.replace(
    "{plan}",
    offer.planName ?? "--",
  ).replace("{date}", formatManilaDate(offer.expiresAtUtc));
  return `${text} ${plan}`;
}

/**
 * The page the links in an ownership-transfer email open (accept / decline). Public: the new owner may
 * be signed out. Opening the link does nothing by itself (mail scanners open links); they press the button.
 */
export default function OwnershipTransferLink() {
  const navigate = useNavigate();
  const { action, token } = useMemo(() => readLink(), []);
  const preview = useOwnershipTransferPreview(action ? token : "");
  const accept = useOwnershipTransferLinkAction("accept");
  const decline = useOwnershipTransferLinkAction("decline");
  const run = action === "decline" ? decline : accept;

  if (!action || !token) {
    return card(
      <StatusScreen
        compact
        tone="warning"
        icon={<ExclamationCircleFilled />}
        title={OWNERSHIP_LABEL.LINK_MISSING}
      />,
    );
  }

  if (run.isSuccess) {
    const accepted = action === "accept";
    return card(
      <StatusScreen
        compact
        tone="success"
        icon={<CheckCircleFilled />}
        title={
          accepted
            ? OWNERSHIP_LABEL.LINK_ACCEPTED
            : OWNERSHIP_LABEL.LINK_DECLINED
        }
        actions={
          accepted && (
            <Button type="primary" onClick={() => navigate({ to: "/login" })}>
              {OWNERSHIP_LABEL.GO_TO_SIGN_IN}
            </Button>
          )
        }
      />,
    );
  }

  if (preview.isError || run.isError) {
    return card(
      <StatusScreen
        compact
        tone="error"
        icon={<CloseCircleFilled />}
        title={apiErrorMessage(
          run.error ?? preview.error,
          OWNERSHIP_LABEL.LINK_INVALID,
        )}
      />,
    );
  }

  if (!preview.data) {
    return card(<Skeleton active paragraph={{ rows: 3 }} />);
  }

  const isAccept = action === "accept";
  return card(
    <StatusScreen
      compact
      tone={isAccept ? "primary" : "warning"}
      icon={<InfoCircleFilled />}
      title={
        isAccept
          ? OWNERSHIP_LABEL.LINK_TITLE
          : OWNERSHIP_LABEL.LINK_DECLINE_TITLE
      }
      subtitle={offerText(action, preview.data)}
      actions={
        <Button
          type="primary"
          danger={!isAccept}
          loading={run.isPending}
          onClick={() => run.mutate(token)}
        >
          {isAccept
            ? OWNERSHIP_LABEL.LINK_ACCEPT
            : OWNERSHIP_LABEL.LINK_DECLINE}
        </Button>
      }
    />,
  );
}
