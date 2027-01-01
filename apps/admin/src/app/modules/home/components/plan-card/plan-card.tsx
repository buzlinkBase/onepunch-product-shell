import { Button, Card, Skeleton, Tag } from "antd";
import { CrownOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { productUrl } from "@onepunch/core/products/products";
import { useMyProducts } from "@onepunch/core/products/use-my-products";
import {
  STATUS_COLORS,
  STATUS_LABELS,
} from "@onepunch/core/subscription/constants/label.const";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import type { EntitlementSnapshot } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";
import { PRODUCT_ICONS } from "@onepunch/ui/components/app-switcher/product-icons";
import { HOME_LABEL } from "../../constants/label.const";

/** The line under the plan name: when the trial or the period ends. */
function periodLine(snapshot: EntitlementSnapshot): string | null {
  if (snapshot.status === "Trialing" && snapshot.trialEndsAtUtc) {
    return HOME_LABEL.TRIAL_ENDS(formatManilaDate(snapshot.trialEndsAtUtc));
  }
  if (!snapshot.currentPeriodEndUtc) return null;
  const date = formatManilaDate(snapshot.currentPeriodEndUtc);
  return snapshot.cancelAtPeriodEnd
    ? HOME_LABEL.ENDS_ON(date)
    : HOME_LABEL.RENEWS_ON(date);
}

/** The company's plan, its status and the other apps the person can open. */
export function PlanCard() {
  const navigate = useNavigate();
  const { snapshot, isLoading, canViewBilling } = useSubscriptionState();
  const products = useMyProducts().filter(({ key }) => key !== "admin");

  return (
    <Card
      title={HOME_LABEL.PLAN}
      size="small"
      extra={
        canViewBilling && (
          <Button type="link" onClick={() => navigate({ to: "/billing" })}>
            {HOME_LABEL.MANAGE_BILLING}
          </Button>
        )
      }
    >
      {isLoading || !snapshot ? (
        <Skeleton active paragraph={{ rows: 2 }} />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-(--primary) to-(--brand-gradient-end) text-lg text-white">
              <CrownOutlined />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold text-(--text-heading)">
                  {snapshot.planName ?? HOME_LABEL.PLAN_NONE}
                </span>
                <Tag color={STATUS_COLORS[snapshot.status]} className="m-0">
                  {STATUS_LABELS[snapshot.status]}
                </Tag>
              </div>
              {periodLine(snapshot) && (
                <div className="text-xs text-(--text-secondary)">
                  {periodLine(snapshot)}
                </div>
              )}
            </div>
          </div>

          {products.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wider text-(--text-muted)">
                {HOME_LABEL.YOUR_APPS}
              </div>
              <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0">
                {products.map((product) => (
                  <li key={product.key}>
                    <button
                      type="button"
                      title={product.description}
                      onClick={() => {
                        const url = productUrl(product.key);
                        if (url) window.location.href = url;
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent p-2 text-left transition-colors hover:bg-(--bg-hover)"
                    >
                      <span className="text-(--primary)">
                        {PRODUCT_ICONS[product.key]}
                      </span>
                      <span className="min-w-0 truncate text-sm text-(--text-heading)">
                        {product.name}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
