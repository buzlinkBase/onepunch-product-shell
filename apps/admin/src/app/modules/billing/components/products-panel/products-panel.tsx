import { Alert, Tag, message } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import {
  PLAN_SCREEN_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import { useStartProductTrial } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { ProductsResponse } from "@onepunch/core/subscription/models/api/response/product-response.model";
import type {
  BillingCycle,
  PlanResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";
import { PlanCard } from "../plan-card";
import { sectionsOf } from "./product-sections";

interface ProductsPanelProps {
  products: ProductsResponse;
  cycle: BillingCycle;
  /** The owner or a billing admin: only they can try or buy a product. */
  canManage: boolean;
  /** The plan is paid and running: a product can be bought (trying one is free either way). */
  isPaidActive: boolean;
  onBuy: (plan: PlanResponse) => void;
  openSections: string[];
  onOpenSectionsChange: (sections: string[]) => void;
}

/** Column classes by plan count: written out in full so Tailwind sees them. */
function gridColumns(count: number): string {
  if (count <= 1) return "md:max-w-md";
  if (count === 2) return "md:grid-cols-2";
  return "md:grid-cols-3";
}

/**
 * The other products an account may try or buy, one section each: the plans on offer, a free trial where it
 * is allowed, and what the account already has. HRIS-only details are left off these cards.
 */
export function ProductsPanel({
  products,
  cycle,
  canManage,
  isPaidActive,
  onBuy,
  openSections,
  onOpenSectionsChange,
}: ProductsPanelProps) {
  const trial = useStartProductTrial();
  const sections = sectionsOf(products);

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
          message={PLAN_SCREEN_LABEL.BUY_AFTER_PAID}
        />
      )}
      {sections.map(({ product, held, plans, trialable }) => {
        const trialing = !!held?.trialEndsAtUtc;
        return (
          <section key={product} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="m-0 text-xl font-semibold">
                {productName(product)}
              </h2>
              {held && !trialing && (
                <Tag color="green">{PLAN_SCREEN_LABEL.HELD}</Tag>
              )}
              {trialing && (
                <Tag color="blue">
                  {PLAN_SCREEN_LABEL.TRIAL_UNTIL}{" "}
                  {formatManilaDate(held?.trialEndsAtUtc ?? undefined)}
                </Tag>
              )}
              {!held && !trialable && <Tag>{PLAN_SCREEN_LABEL.TRIED}</Tag>}
              {canManage && trialable && (
                <Button
                  type="primary"
                  loading={trial.isPending && trial.variables === product}
                  onClick={() => void tryProduct(product)}
                >
                  {PLAN_SCREEN_LABEL.TRY}
                </Button>
              )}
            </div>
            <div
              className={`grid grid-cols-1 gap-4 ${gridColumns(plans.length)}`}
            >
              {plans.map(({ plan }) => {
                // A product on trial isn't bought yet, so its plan can still be bought.
                const bought =
                  !!held && !trialing && held.planCode === plan.code;
                return (
                  <PlanCard
                    key={plan.code}
                    plan={plan}
                    product={product}
                    cycle={cycle}
                    highlighted={false}
                    isCurrent={bought}
                    openSections={openSections}
                    onOpenSectionsChange={onOpenSectionsChange}
                    canChoose={canManage && isPaidActive}
                    blockedReason={
                      canManage && !isPaidActive
                        ? PLAN_SCREEN_LABEL.PAY_PLAN_FIRST
                        : undefined
                    }
                    choosing={false}
                    onChoose={onBuy}
                    actionLabel={
                      held && !trialing
                        ? `Move to ${plan.name}`
                        : `Buy ${plan.name}`
                    }
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
