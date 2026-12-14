import {
  BILLING_LABEL,
  STORAGE_LABEL,
} from "@onepunch/core/subscription/constants/label.const";
import type { PaymentDueResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatMoney } from "@onepunch/core/subscription/utils/format";
import { cycleLabel, paymentDueAmounts } from "../../utils/payment";

interface DueBreakdownProps {
  due: PaymentDueResponse;
  currency: string;
}

/**
 * The lines of a plan charge: the plan, its storage add-ons, an upgrade's credit, the account's credit
 * (an earlier duplicate payment), and the total.
 */
export function DueBreakdown({ due, currency }: DueBreakdownProps) {
  const amounts = paymentDueAmounts(due);

  return (
    <div className="max-w-md space-y-1 font-medium">
      <div className="flex justify-between gap-6">
        <span>
          {due.planName} ({cycleLabel(due.billingCycle)})
        </span>
        <span>{formatMoney(amounts.plan, currency)}</span>
      </div>
      {amounts.addOns > 0 && (
        <div className="flex justify-between gap-6">
          <span>{STORAGE_LABEL.ADD_ONS_LINE}</span>
          <span>{formatMoney(amounts.addOns, currency)}</span>
        </div>
      )}
      {amounts.credit > 0 && (
        <div className="flex justify-between gap-6 text-(--ant-color-success)">
          <span>
            {BILLING_LABEL.UPGRADE_CREDIT_LINE.replace(
              "{days}",
              String(due.unusedDays),
            )}
          </span>
          <span>{formatMoney(-amounts.credit, currency)}</span>
        </div>
      )}
      {amounts.accountCredit > 0 && (
        <div className="flex justify-between gap-6 text-(--ant-color-success)">
          <span>{BILLING_LABEL.ACCOUNT_CREDIT_LINE}</span>
          <span>{formatMoney(-amounts.accountCredit, currency)}</span>
        </div>
      )}
      <div className="flex justify-between gap-6 border-t border-(--ant-color-border-secondary) pt-1 font-semibold">
        <span>{STORAGE_LABEL.TOTAL_LINE}</span>
        <span>{formatMoney(amounts.total, currency)}</span>
      </div>
    </div>
  );
}
