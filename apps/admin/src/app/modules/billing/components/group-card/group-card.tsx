import { Card, Collapse, Tag } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { CheckCircleFilled, CheckOutlined } from "@ant-design/icons";
import {
  BILLING_LABEL,
  GROUP_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import type {
  AccountGroupResponse,
  GroupMemberResponse,
} from "@onepunch/core/subscription/models/api/response/group-response.model";
import type {
  BillingCycle,
  PlanResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatMoney } from "@onepunch/core/subscription/utils/format";
import { featuresOf } from "./member-features";

interface GroupCardProps {
  group: AccountGroupResponse;
  cycle: BillingCycle;
  /** The plans the other tabs list, to describe a member the API sent without its features. */
  knownPlans: PlanResponse[];
  canBuy: boolean;
  onAdd: (group: AccountGroupResponse) => void;
}

const priceOf = (member: GroupMemberResponse, cycle: BillingCycle) =>
  cycle === "Annual" ? member.annualPrice : member.monthlyPrice;

function MemberFeatures({ features }: { features: string[] }) {
  if (features.length === 0)
    return (
      <span className="text-(--ant-color-text-secondary)">
        {GROUP_LABEL.NO_FEATURES}
      </span>
    );
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-2">
          <CheckOutlined className="mt-1 text-xs text-(--ant-color-primary)!" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * One bundle: the plans it includes, its price, and what the same plans cost apart. The bundle is billed
 * as a single line, so the saving is the difference between that line and the plans bought one by one.
 */
export function GroupCard({
  group,
  cycle,
  knownPlans,
  canBuy,
  onAdd,
}: GroupCardProps) {
  const annual = cycle === "Annual";
  const price = annual ? group.annualPrice : group.monthlyPrice;
  const apart = annual ? group.annualSum : group.monthlySum;
  const saving = apart - price;

  return (
    <Card
      className={
        group.held
          ? "h-full border-2! border-(--ant-color-primary)!"
          : "h-full transition-shadow hover:shadow-md!"
      }
      classNames={{ body: "h-full p-6!" }}
    >
      <div className="flex h-full flex-col gap-5">
        <div>
          <div className="flex min-h-7 items-center justify-between gap-2">
            <h3 className="m-0 text-xl font-semibold text-(--ant-color-primary)">
              {group.name}
            </h3>
            {group.held && (
              <Tag color="green" className="m-0">
                {GROUP_LABEL.HELD}
              </Tag>
            )}
          </div>
          {group.description && (
            <p className="mt-1 mb-0 text-sm text-(--ant-color-text-secondary)">
              {group.description}
            </p>
          )}
        </div>

        <div className="flex min-h-12 flex-wrap items-baseline gap-x-1 gap-y-1">
          <span className="text-4xl font-bold tracking-tight">
            {formatMoney(price, group.currency)}
          </span>
          <span className="text-sm text-(--ant-color-text-secondary)">
            {annual ? BILLING_LABEL.PER_YEAR : BILLING_LABEL.PER_MONTH}
          </span>
        </div>

        {saving > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-(--ant-color-text-secondary)">
              {GROUP_LABEL.INSTEAD_OF}{" "}
              <span className="line-through">
                {formatMoney(apart, group.currency)}
              </span>
            </span>
            <Tag color="gold" className="m-0">
              {GROUP_LABEL.SAVE} {formatMoney(saving, group.currency)}
            </Tag>
          </div>
        ) : (
          <div className="min-h-5 text-sm text-(--ant-color-text-secondary)">
            {GROUP_LABEL.INSTEAD_OF} {formatMoney(apart, group.currency)}
          </div>
        )}

        {group.held ? (
          <Button block size="large" disabled>
            {GROUP_LABEL.HELD}
          </Button>
        ) : (
          canBuy && (
            <Button
              block
              size="large"
              type="primary"
              onClick={() => onAdd(group)}
            >
              {GROUP_LABEL.ADD}
            </Button>
          )
        )}

        <div>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-sm font-semibold">
              {GROUP_LABEL.INCLUDES}
            </span>
            <span className="text-xs text-(--ant-color-text-secondary)">
              {GROUP_LABEL.INCLUDES_HINT}
            </span>
          </div>
          <Collapse
            bordered={false}
            size="small"
            expandIconPlacement="end"
            items={group.members.map((member) => ({
              key: member.planCode,
              label: (
                <span className="flex items-start gap-2">
                  <CheckCircleFilled className="mt-0.5 text-base text-(--ant-color-primary)!" />
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">
                      {productName(member.product)}
                    </span>
                    <span className="text-(--ant-color-text-secondary)">
                      {" "}
                      — {member.planName}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-(--ant-color-text-secondary)">
                    {formatMoney(priceOf(member, cycle), group.currency)}
                  </span>
                </span>
              ),
              children: (
                <MemberFeatures
                  features={featuresOf(
                    member,
                    knownPlans.find((p) => p.code === member.planCode),
                  )}
                />
              ),
            }))}
          />
        </div>
      </div>
    </Card>
  );
}
