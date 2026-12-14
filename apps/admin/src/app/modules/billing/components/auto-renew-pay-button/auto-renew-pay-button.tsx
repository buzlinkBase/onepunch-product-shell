import { useState } from "react";
import { Button } from "@onepunch/ui/components/button/button";
import { SyncOutlined } from "@ant-design/icons";
import { AUTO_RENEW_LABEL } from "@onepunch/core/subscription/constants/label.const";
import { usePayWithAutoRenew } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { StartAutoRenewRequest } from "@onepunch/core/subscription/models/api/request/auto-renew-request.model";
import type { BillingCycle } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatMoney } from "@onepunch/core/subscription/utils/format";
import { PaymentMethodModal } from "../payment-method-modal";

interface AutoRenewPayButtonProps {
  /** What paying now covers: the plan's due. */
  start: StartAutoRenewRequest;
  /** What the server will charge now (the due or quote shown next to the button). */
  amount: number;
  currency: string;
  /** The cycle it then renews on. */
  cycle: BillingCycle;
  disabled?: boolean;
}

/**
 * "Pay and renew automatically": pays what's due now by card or Maya, which saves it at PayMongo, so
 * every next period is charged automatically. Card details are tokenized by PayMongo in the browser --
 * they never reach our servers.
 */
export function AutoRenewPayButton({
  start,
  amount,
  currency,
  cycle,
  disabled,
}: AutoRenewPayButtonProps) {
  const [open, setOpen] = useState(false);
  const pay = usePayWithAutoRenew();
  const price = formatMoney(amount, currency);
  const cycleWord = cycle === "Annual" ? "year" : "month";
  const intro = AUTO_RENEW_LABEL.INTRO.replace("{amount}", price);

  return (
    <>
      <Button
        icon={<SyncOutlined />}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {AUTO_RENEW_LABEL.PAY_BUTTON}
      </Button>
      <PaymentMethodModal
        open={open}
        title={AUTO_RENEW_LABEL.MODAL_TITLE}
        intro={intro.replace("{cycle}", cycleWord)}
        okText={AUTO_RENEW_LABEL.CONFIRM.replace("{amount}", price)}
        busy={pay.isPending || pay.isSuccess}
        error={pay.isError ? pay.error : null}
        onCancel={() => setOpen(false)}
        onSubmit={(method, card) => pay.mutate({ start, method, card })}
      />
    </>
  );
}
