import {
  BILLING_LABEL,
  PAYMENT_METHOD_LABELS,
} from "@onepunch/core/subscription/constants/label.const";
import type {
  BillingCycle,
  BillingResponse,
  CheckoutResponse,
  PaymentDueResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatMoney } from "@onepunch/core/subscription/utils/format";

export function cycleLabel(cycle: BillingCycle): string {
  return cycle === "Annual" ? BILLING_LABEL.ANNUAL : BILLING_LABEL.MONTHLY;
}

/**
 * "Payroll (Monthly): ₱4,999.00", "...: ₱5,799.00 (includes ₱800.00 storage)", for an upgrade
 * "Premium (Monthly): ₱7,418.87 (after ₱2,580.13 credit)", or with account credit
 * "Payroll (Monthly): ₱3,999.00 (after ₱1,000.00 account credit)"
 */
export function describeDue(due: PaymentDueResponse, currency: string): string {
  const notes = [
    due.addOnsAmount > 0
      ? `includes ${formatMoney(due.addOnsAmount, currency)} storage`
      : null,
    due.creditAmount > 0
      ? `after ${formatMoney(due.creditAmount, currency)} credit`
      : null,
    (due.accountCreditAmount ?? 0) > 0
      ? `after ${formatMoney(due.accountCreditAmount, currency)} account credit`
      : null,
  ].filter((note): note is string => note !== null);
  const suffix = notes.length > 0 ? ` (${notes.join(", ")})` : "";
  return `${due.planName} (${cycleLabel(due.billingCycle)}): ${formatMoney(due.amount, currency)}${suffix}`;
}

/** Splits the combined plan-period charge into the amounts shown before checkout. */
export function paymentDueAmounts(due: PaymentDueResponse): {
  plan: number;
  addOns: number;
  credit: number;
  accountCredit: number;
  total: number;
} {
  const accountCredit = due.accountCreditAmount ?? 0;
  return {
    plan: roundMoney(
      due.amount + due.creditAmount + accountCredit - due.addOnsAmount,
    ),
    addOns: due.addOnsAmount,
    credit: due.creditAmount,
    accountCredit,
    total: due.amount,
  };
}

/** Whether a due needs its lines itemized (storage, or a credit taken off) rather than one line. */
export function hasDueBreakdown(due: PaymentDueResponse): boolean {
  return (
    due.addOnsAmount > 0 ||
    due.creditAmount > 0 ||
    (due.accountCreditAmount ?? 0) > 0
  );
}

/**
 * Renew early, as this person may use it: the next period's quote -- only for someone who can manage
 * billing, on a plan without auto renew (which pays the next period by itself) that isn't set to cancel.
 */
export function renewEarlyOffer(
  billing: Pick<BillingResponse, "earlyRenewal" | "autoRenew" | "entitlements">,
  canManage: boolean,
): PaymentDueResponse | null {
  if (!canManage || !billing.earlyRenewal) return null;
  if (billing.entitlements.cancelAtPeriodEnd) return null;
  if (billing.autoRenew.some((item) => item.target === "Plan")) return null;
  return billing.earlyRenewal;
}

/** Centavos: sums of two-decimal amounts can pick up floating-point noise. */
function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** "Payroll (Monthly): ₱4,999.00 via GCash"; a storage purchase has no cycle: "2 x 50 GB storage block: ₱400.00" */
export function describeCheckout(checkout: CheckoutResponse): string {
  const method = checkout.paymentMethod
    ? ` via ${PAYMENT_METHOD_LABELS[checkout.paymentMethod]}`
    : "";
  const what =
    checkout.kind === "StorageAddOn"
      ? checkout.planName
      : `${checkout.planName} (${cycleLabel(checkout.billingCycle)})`;
  return `${what}: ${formatMoney(checkout.amount, checkout.currency)}${method}`;
}

/**
 * What this person can pay online right now -- null when nothing is due, online payment isn't
 * set up, or they can't manage billing (only the owner or a billing admin can).
 */
export function onlinePayable(
  billing: Pick<BillingResponse, "onlinePaymentEnabled" | "paymentDue">,
  canPay: boolean,
): PaymentDueResponse | null {
  return billing.onlinePaymentEnabled && canPay ? billing.paymentDue : null;
}

export type CheckoutScreen =
  | "not-found"
  | "confirming"
  | "paid"
  | "credited"
  | "closed"
  | "canceled"
  | "waiting";

interface CheckoutScreenInput {
  checkoutId: string | undefined;
  isError: boolean;
  checkout: CheckoutResponse | undefined;
  /** The payer backed out of the payment page. */
  canceled: boolean;
  /** The return screen stopped waiting for confirmation. */
  timedOut: boolean;
}

/**
 * Which screen the payment return page shows. What the server says wins over how the payer came
 * back: a page they "canceled" may still have been paid.
 */
export function checkoutScreen({
  checkoutId,
  isError,
  checkout,
  canceled,
  timedOut,
}: CheckoutScreenInput): CheckoutScreen {
  if (!checkoutId || isError) return "not-found";
  if (!checkout) return "confirming";
  if (checkout.status === "Paid")
    return checkout.keptAsCredit ? "credited" : "paid";
  if (checkout.status !== "Open") return "closed";
  if (canceled) return "canceled";
  return timedOut ? "waiting" : "confirming";
}
