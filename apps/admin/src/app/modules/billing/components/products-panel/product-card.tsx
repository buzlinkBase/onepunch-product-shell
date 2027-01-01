import type { ReactNode } from "react";
import { AppstoreOutlined, CheckOutlined } from "@ant-design/icons";
import { Card, Tag } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { PRODUCT_ICONS } from "@onepunch/ui/components/app-switcher/product-icons";
import { PRODUCTS, productCode } from "@onepunch/core/products/products";
import {
  BILLING_LABEL,
  PLAN_SCREEN_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import type {
  BillingCycle,
  PlanResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";
import { factsOf } from "./product-facts";
import type { ProductSection } from "./product-sections";

interface ProductCardProps {
  section: ProductSection;
  cycle: BillingCycle;
  /** When the account's own trial ends, while it is on one: what it holds is free until then. */
  accountTrialEndsAtUtc?: string | null;
  /** They may try it. */
  canTry: boolean;
  trying: boolean;
  onTry: (product: string) => void;
  /** They may buy it now: the plan is paid and running. */
  canBuy: boolean;
  onBuy: (plan: PlanResponse) => void;
}

/** Where the account stands with the product, as one tag. */
function statusOf(
  { held, trialable }: ProductSection,
  accountTrialEndsAtUtc: string | null | undefined,
): { color?: string; text: string } | null {
  if (!held) return trialable ? null : { text: PLAN_SCREEN_LABEL.TRIED };
  if (held.removing)
    return {
      color: "orange",
      text: `${PLAN_SCREEN_LABEL.ENDS} ${formatManilaDate(held.changeAtUtc ?? undefined)}`,
    };
  const trialEnds = held.trialEndsAtUtc ?? accountTrialEndsAtUtc;
  return trialEnds
    ? {
        color: "blue",
        text: `${PLAN_SCREEN_LABEL.TRIAL_UNTIL} ${formatManilaDate(trialEnds)}`,
      }
    : { color: "green", text: PLAN_SCREEN_LABEL.HELD };
}

/** One other product: what it is, where the account stands with it, and its plans with their prices. */
export function ProductCard({
  section,
  cycle,
  accountTrialEndsAtUtc,
  canTry,
  trying,
  onTry,
  canBuy,
  onBuy,
}: ProductCardProps) {
  const { product, held, plans, trialable } = section;
  const app = PRODUCTS.find((p) => productCode(p) === product);
  const icon: ReactNode = app ? PRODUCT_ICONS[app.key] : <AppstoreOutlined />;
  const status = statusOf(section, accountTrialEndsAtUtc);
  const annual = cycle === "Annual";

  return (
    <Card className="h-full" classNames={{ body: "h-full p-5!" }}>
      <div className="flex h-full flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="app-switcher-tile-icon" aria-hidden>
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className="m-0 text-base font-semibold">
                {productName(product)}
              </h3>
              {status && (
                <Tag color={status.color} className="m-0!">
                  {status.text}
                </Tag>
              )}
            </div>
            {app && (
              <p className="m-0 text-sm text-(--ant-color-text-secondary)">
                {app.description}
              </p>
            )}
          </div>
        </div>

        <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0">
          {plans.map(({ plan }) => {
            const isHeldPlan = held?.planCode === plan.code;
            // A product on a trial of its own isn't bought yet, so its plan can still be bought.
            const bought = isHeldPlan && !held?.trialEndsAtUtc;
            const facts = factsOf(plan);
            return (
              <li
                key={plan.code}
                className="flex flex-col gap-3 rounded-lg bg-(--ant-color-fill-quaternary) p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">
                      {plan.name}
                      {isHeldPlan && (
                        <CheckOutlined
                          className="ml-2 text-(--ant-color-primary)!"
                          aria-label={BILLING_LABEL.CURRENT}
                        />
                      )}
                    </div>
                    {[plan.description, ...facts]
                      .filter(Boolean)
                      .map((line) => (
                        <div
                          key={line}
                          className="text-xs text-(--ant-color-text-secondary)"
                        >
                          {line}
                        </div>
                      ))}
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <span className="text-lg font-bold">
                      {formatMoney(
                        annual ? plan.annualPrice : plan.monthlyPrice,
                        plan.currency,
                      )}
                    </span>{" "}
                    <span className="text-xs text-(--ant-color-text-secondary)">
                      {annual
                        ? BILLING_LABEL.PER_YEAR
                        : BILLING_LABEL.PER_MONTH}
                    </span>
                  </div>
                </div>
                {canBuy && !bought && (
                  <Button block onClick={() => onBuy(plan)}>
                    {held && !held.trialEndsAtUtc
                      ? `Move to ${plan.name}`
                      : `Buy ${plan.name}`}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>

        {canTry && trialable && (
          <Button
            type="primary"
            block
            loading={trying}
            onClick={() => onTry(product)}
          >
            {PLAN_SCREEN_LABEL.TRY}
          </Button>
        )}
      </div>
    </Card>
  );
}
