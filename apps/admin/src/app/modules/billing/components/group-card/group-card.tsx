import { Card, Tag } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { CheckCircleFilled } from "@ant-design/icons";
import {
  BILLING_LABEL,
  GROUP_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import type {
  AccountGroupResponse,
  GroupMemberResponse,
} from "@onepunch/core/subscription/models/api/response/group-response.model";
import type { BillingCycle } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatMoney } from "@onepunch/core/subscription/utils/format";

interface GroupCardProps {
  group: AccountGroupResponse;
  cycle: BillingCycle;
  canBuy: boolean;
  onAdd: (group: AccountGroupResponse) => void;
}

const priceOf = (member: GroupMemberResponse, cycle: BillingCycle) =>
  cycle === "Annual" ? member.annualPrice : member.monthlyPrice;

/**
 * One bundle: the plans it includes, its price, and what the same plans cost apart. The bundle is billed
 * as a single line, so the saving is the difference between that line and the plans bought one by one.
 */
export function GroupCard({ group, cycle, canBuy, onAdd }: GroupCardProps) {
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
          <p className="mt-1 mb-0 min-h-10 text-sm text-(--ant-color-text-secondary)">
            {group.description}
          </p>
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
          <div className="mb-2 text-sm font-semibold">
            {GROUP_LABEL.INCLUDES}
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 rounded-lg bg-(--ant-color-fill-quaternary) p-4 text-sm">
            {group.members.map((member) => (
              <li
                key={member.planCode}
                className="flex items-start justify-between gap-2"
              >
                <span className="flex items-start gap-2">
                  <CheckCircleFilled className="mt-0.5 text-base text-(--ant-color-primary)!" />
                  <span>
                    <span className="font-semibold">
                      {productName(member.product)}
                    </span>
                    <span className="text-(--ant-color-text-secondary)">
                      {" "}
                      — {member.planName}
                    </span>
                  </span>
                </span>
                <span className="whitespace-nowrap text-(--ant-color-text-secondary)">
                  {formatMoney(priceOf(member, cycle), group.currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
