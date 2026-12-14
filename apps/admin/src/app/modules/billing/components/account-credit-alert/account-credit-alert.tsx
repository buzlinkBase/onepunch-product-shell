import { Alert } from "antd";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { BILLING_LABEL } from "@onepunch/core/subscription/constants/label.const";
import type {
  BillingResponse,
  CreditedPaymentResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";

interface AccountCreditAlertProps {
  billing: Pick<
    BillingResponse,
    "accountCredit" | "creditedPayments" | "currency"
  >;
  className?: string;
}

/** "₱4,999.00 paid on November 15, 2026", noting a refund being processed. */
function creditLine(item: CreditedPaymentResponse, currency: string): string {
  const template =
    item.status === "RefundRequested"
      ? BILLING_LABEL.ACCOUNT_CREDIT_ON_HOLD
      : BILLING_LABEL.ACCOUNT_CREDIT_ITEM;
  const amount = formatMoney(item.creditRemaining, currency);
  const text = template.replace("{amount}", amount);
  return text.replace("{date}", formatManilaDate(item.paidAtUtc));
}

/**
 * The account's credit from payments for a period already paid: how much, where it came from, and that
 * it comes off the next billing cycle by itself -- or, for a refund, who to contact. Nothing when there's none.
 */
export function AccountCreditAlert({
  billing,
  className,
}: AccountCreditAlertProps) {
  const items = billing.creditedPayments ?? [];
  if (items.length === 0) return null;
  const currency = billing.currency;
  const total = formatMoney(billing.accountCredit ?? 0, currency);

  return (
    <Alert
      className={className}
      type="info"
      showIcon
      message={BILLING_LABEL.ACCOUNT_CREDIT_TITLE.replace("{amount}", total)}
      description={
        <div className="flex flex-col gap-2">
          <span>{BILLING_LABEL.ACCOUNT_CREDIT_HINT}</span>
          <ul className="m-0 pl-5">
            {items.map((item) => (
              <li key={item.id}>{creditLine(item, currency)}</li>
            ))}
          </ul>
          <SupportContact variant="inline" className="justify-start!" />
        </div>
      }
    />
  );
}
