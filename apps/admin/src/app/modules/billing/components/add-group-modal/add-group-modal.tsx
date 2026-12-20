import { useEffect } from "react";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { Alert, Descriptions, Modal } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { GROUP_LABEL } from "@onepunch/core/subscription/constants/label.const";
import {
  useQuoteGroup,
  useStartGroupCheckout,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { AccountGroupResponse } from "@onepunch/core/subscription/models/api/response/group-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";

interface AddGroupModalProps {
  group: AccountGroupResponse | null;
  onClose: () => void;
  /** Whether the server can open the payment gateway's page (BillingView.onlinePaymentEnabled). */
  onlinePaymentEnabled: boolean;
}

/**
 * See what a bundle costs today -- the days left of the paid period, each line of it, and what the next
 * renewal will be -- then pay. It takes effect when the payment is confirmed; the renewal date stays where it is.
 */
export function AddGroupModal({
  group,
  onClose,
  onlinePaymentEnabled,
}: AddGroupModalProps) {
  const quote = useQuoteGroup();
  const checkout = useStartGroupCheckout();
  const { mutate: requestQuote, reset: resetQuote } = quote;
  const code = group?.code;

  // Price the bundle whenever the dialog opens on one.
  useEffect(() => {
    if (!code) {
      resetQuote();
      return;
    }
    requestQuote({ groupCode: code });
  }, [code, requestQuote, resetQuote]);

  const data = quote.data;
  // Nothing to pay: it goes into effect without a payment page, so it doesn't need online payment.
  const canPay = !!data && (data.amountDue <= 0 || onlinePaymentEnabled);

  return (
    <Modal
      open={!!group}
      title={group ? `${GROUP_LABEL.ADD}: ${group.name}` : GROUP_LABEL.ADD}
      onCancel={onClose}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="pay"
          type="primary"
          disabled={!canPay}
          loading={checkout.isPending || checkout.isSuccess}
          onClick={() => code && checkout.mutate({ groupCode: code })}
        >
          {data && data.amountDue <= 0
            ? GROUP_LABEL.ADD
            : `${GROUP_LABEL.PAY}${data ? ` ${formatMoney(data.amountDue, data.currency)}` : ""}`}
        </Button>,
      ]}
    >
      <div className="flex flex-col gap-4">
        <p className="m-0 text-sm text-(--ant-color-text-secondary)">
          {GROUP_LABEL.BILLED_NOTE}
        </p>

        {quote.isError && (
          <Alert
            type="error"
            showIcon
            message={apiErrorMessage(quote.error, GROUP_LABEL.UNAVAILABLE)}
          />
        )}

        {data?.warning && (
          <Alert type="warning" showIcon message={data.warning} />
        )}

        {data && (
          <Descriptions column={1} size="small" bordered>
            {data.lines.map((line) => (
              <Descriptions.Item key={line.name} label={line.name}>
                {formatMoney(line.amount, data.currency)}
                {line.description && (
                  <div className="text-xs text-(--ant-color-text-secondary)">
                    {line.description}
                  </div>
                )}
              </Descriptions.Item>
            ))}
            <Descriptions.Item label={GROUP_LABEL.DUE_NOW}>
              <span className="font-semibold">
                {formatMoney(data.amountDue, data.currency)}
              </span>
              <div className="text-xs text-(--ant-color-text-secondary)">
                {data.daysLeft} {GROUP_LABEL.DAYS_LEFT}{" "}
                {formatManilaDate(data.periodEndUtc)}.
              </div>
            </Descriptions.Item>
            <Descriptions.Item label={GROUP_LABEL.NEXT_RENEWAL}>
              {formatMoney(data.nextRenewalAmount, data.currency)}
            </Descriptions.Item>
          </Descriptions>
        )}

        {data && <p className="m-0 text-xs">{GROUP_LABEL.LOCKED_NOTE}</p>}

        {data && data.amountDue > 0 && !onlinePaymentEnabled && (
          <Alert
            type="warning"
            showIcon
            message={GROUP_LABEL.UNAVAILABLE}
            description={
              <SupportContact
                variant="inline"
                title="Reach us at:"
                className="justify-start!"
              />
            }
          />
        )}
      </div>
    </Modal>
  );
}
