import { useEffect, useState } from "react";
import { Alert, Descriptions, Modal, Select } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import {
  PRODUCT_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import {
  useQuoteProduct,
  useStartProductCheckout,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { ProductPlanResponse } from "@onepunch/core/subscription/models/api/response/product-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  available: ProductPlanResponse[];
  /** Whether the server can open the payment gateway's page (BillingView.onlinePaymentEnabled). */
  onlinePaymentEnabled: boolean;
  /** A plan to price as soon as the dialog opens (the one chosen on the plan screen). */
  initialPlanCode?: string;
}

/**
 * Pick a plan of another product (or a higher plan of one already held), see what the days left of the
 * paid period cost, each line of it, and what the next renewal will be, then pay. It takes effect when
 * the payment is confirmed; the renewal date stays where it is.
 */
export function AddProductModal({
  open,
  onClose,
  available,
  onlinePaymentEnabled,
  initialPlanCode,
}: AddProductModalProps) {
  const [planCode, setPlanCode] = useState<string | undefined>(initialPlanCode);
  const quote = useQuoteProduct();
  const checkout = useStartProductCheckout();
  const { mutate: requestQuote, reset: resetQuote } = quote;

  // Reprice whenever the plan changes while the dialog is open.
  useEffect(() => {
    if (!open || !planCode) {
      resetQuote();
      return;
    }
    requestQuote({ planCode });
  }, [open, planCode, requestQuote, resetQuote]);

  const data = quote.data;
  // Nothing to pay: it goes into effect without a payment page, so it doesn't need online payment.
  const canPay = !!data && (data.amountDue <= 0 || onlinePaymentEnabled);

  return (
    <Modal
      open={open}
      title={PRODUCT_LABEL.ADD}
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
          onClick={() => planCode && checkout.mutate({ planCode })}
        >
          {data && data.amountDue <= 0
            ? PRODUCT_LABEL.ADD
            : `${PRODUCT_LABEL.PAY}${data ? ` ${formatMoney(data.amountDue, data.currency)}` : ""}`}
        </Button>,
      ]}
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm">{PRODUCT_LABEL.CHOOSE_PLAN}</span>
          <Select
            value={planCode}
            onChange={setPlanCode}
            placeholder={PRODUCT_LABEL.CHOOSE_PLAN}
            options={available.map((a) => ({
              value: a.plan.code,
              label: `${productName(a.product)} — ${a.plan.name}`,
            }))}
          />
        </label>

        {quote.isError && (
          <Alert
            type="error"
            showIcon
            message={
              quote.error instanceof Error
                ? quote.error.message
                : PRODUCT_LABEL.UNAVAILABLE
            }
          />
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
            <Descriptions.Item label={PRODUCT_LABEL.DUE_NOW}>
              <span className="font-semibold">
                {formatMoney(data.amountDue, data.currency)}
              </span>
              <div className="text-xs text-(--ant-color-text-secondary)">
                {data.daysLeft} {PRODUCT_LABEL.DAYS_LEFT}{" "}
                {formatManilaDate(data.periodEndUtc)}.
              </div>
            </Descriptions.Item>
            <Descriptions.Item label={PRODUCT_LABEL.NEXT_RENEWAL}>
              {formatMoney(data.nextRenewalAmount, data.currency)}
            </Descriptions.Item>
          </Descriptions>
        )}

        {data && data.amountDue > 0 && !onlinePaymentEnabled && (
          <Alert
            type="warning"
            showIcon
            message={PRODUCT_LABEL.UNAVAILABLE}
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
