import { Alert, message } from "antd";
import { PLAN_SCREEN_LABEL } from "@onepunch/core/subscription/constants/label.const";
import { useStartProductTrial } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { ProductsResponse } from "@onepunch/core/subscription/models/api/response/product-response.model";
import type {
  BillingCycle,
  PlanResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";
import { ProductCard } from "./product-card";
import { sectionsOf } from "./product-sections";

interface ProductsPanelProps {
  products: ProductsResponse;
  cycle: BillingCycle;
  /** The owner or a billing admin: only they can try or buy a product. */
  canManage: boolean;
  /** The plan is paid and running: a product can be bought (trying one is free either way). */
  isPaidActive: boolean;
  /** When the account's own trial ends, while it is on one. */
  accountTrialEndsAtUtc?: string | null;
  onBuy: (plan: PlanResponse) => void;
}

/**
 * The other products an account may try or buy, one card each: those it has first, then those it can add.
 */
export function ProductsPanel({
  products,
  cycle,
  canManage,
  isPaidActive,
  accountTrialEndsAtUtc,
  onBuy,
}: ProductsPanelProps) {
  const trial = useStartProductTrial();
  const sections = sectionsOf(products);
  const groups = [
    {
      title: PLAN_SCREEN_LABEL.YOUR_PRODUCTS,
      sections: sections.filter((s) => s.held),
    },
    {
      title: PLAN_SCREEN_LABEL.MORE_PRODUCTS,
      sections: sections.filter((s) => !s.held),
    },
  ].filter((group) => group.sections.length > 0);

  const tryProduct = async (product: string) => {
    try {
      const started = await trial.mutateAsync(product);
      message.success(
        started.trialEndsAtUtc
          ? `${PLAN_SCREEN_LABEL.TRIAL_STARTED} ${PLAN_SCREEN_LABEL.TRIAL_UNTIL} ${formatManilaDate(started.trialEndsAtUtc)}.`
          : PLAN_SCREEN_LABEL.ADDED_TO_TRIAL,
      );
    } catch {
      // The HTTP client has already told the person why (the trial was refused).
    }
  };

  if (sections.length === 0) {
    return (
      <Alert type="info" showIcon message={PLAN_SCREEN_LABEL.NO_PRODUCTS} />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {canManage && !isPaidActive && (
        <Alert
          type="info"
          showIcon
          message={
            sections.some((s) => s.trialable)
              ? PLAN_SCREEN_LABEL.BUY_AFTER_PAID
              : PLAN_SCREEN_LABEL.PAY_PLAN_TO_BUY
          }
        />
      )}
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <h2 className="m-0 text-lg font-semibold">{group.title}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {group.sections.map((section) => (
              <ProductCard
                key={section.product}
                section={section}
                cycle={cycle}
                accountTrialEndsAtUtc={accountTrialEndsAtUtc}
                canTry={canManage}
                trying={trial.isPending && trial.variables === section.product}
                onTry={(product) => void tryProduct(product)}
                canBuy={canManage && isPaidActive}
                onBuy={onBuy}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
