import { Button } from "@onepunch/ui/components/button/button";
import { BILLING_LABEL } from "@onepunch/core/subscription/constants/label.const";
import { useStartCheckout } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import { formatMoney } from "@onepunch/core/subscription/utils/format";

interface PayNowButtonProps {
  /** What the server will charge (BillingView.paymentDue / the plan change quote). */
  amount: number;
  currency: string;
}

/**
 * Opens the payment gateway's page for what's due now -- or, when the account's credit covers it all
 * (nothing to charge), pays it from the credit. Stays busy while the browser leaves for the page; a
 * refusal is shown by the global error notification.
 */
export function PayNowButton({ amount, currency }: PayNowButtonProps) {
  const checkout = useStartCheckout();
  const leaving = checkout.isSuccess && !!checkout.data?.checkoutUrl;

  return (
    <Button
      type="primary"
      loading={checkout.isPending || leaving}
      onClick={() => checkout.mutate()}
    >
      {amount > 0
        ? `${BILLING_LABEL.PAY} ${formatMoney(amount, currency)}`
        : BILLING_LABEL.USE_CREDIT}
    </Button>
  );
}
