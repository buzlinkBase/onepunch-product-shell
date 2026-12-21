import {
  Alert,
  Card,
  Descriptions,
  Popconfirm,
  Skeleton,
  Space,
  Table,
  Tag,
} from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import type { ColumnsType } from "antd/es/table";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { LIMIT_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import { useHasPermission } from "@onepunch/core/hooks/use-has-permission";
import { PaymentDueAlert } from "../../components/payment-due-alert";
import { CLOSURE_LABEL } from "../../constants/closure-label.const";
import { OWNERSHIP_LABEL } from "../../constants/ownership-label.const";
import { AddOnsCard } from "../../components/add-ons-card";
import { ProductsCard } from "../../components/products-card";
import { StorageCard } from "../../components/storage-card";
import {
  BILLING_LABEL,
  LIMIT_SHORT_LABELS,
  PAYMENT_METHOD_LABELS,
  PRODUCT_LABEL,
  STATUS_COLORS,
  STATUS_LABELS,
} from "@onepunch/core/subscription/constants/label.const";
import {
  useBilling,
  useCancelSubscription,
  useResumeSubscription,
  useUsage,
  useWithdrawPlanChange,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import { BILLING_PERMISSION } from "@onepunch/core/subscription/hooks/use-subscription-state";
import type {
  CompanyUsageResponse,
  PaymentResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";
import {
  autoRenewOf,
  isCharging,
} from "@onepunch/ui/subscription/utils/auto-renew";
import { renewEarlyOffer } from "../../utils/payment";
import { AutoRenewStatus } from "../../components/auto-renew-status";
import { AccountCreditAlert } from "../../components/account-credit-alert";
import { RenewEarlyButton } from "../../components/renew-early-button";
import { InfoTip } from "@onepunch/ui/components/info-tip/info-tip";

const USAGE_KEYS = [
  LIMIT_KEYS.EMPLOYEES_MAX,
  LIMIT_KEYS.ADMINS_MAX,
  LIMIT_KEYS.BIOMETRIC_DEVICES_MAX,
];

function usageText(used: number | null, max: number | null): string {
  const usedText = used === null ? BILLING_LABEL.UNKNOWN : used.toString();
  return `${usedText} / ${max === null ? BILLING_LABEL.UNLIMITED : max}`;
}

function isOver(used: number | null, max: number | null): boolean {
  return used !== null && max !== null && used > max;
}

const USAGE_COLUMNS: ColumnsType<CompanyUsageResponse> = [
  { title: "Company", dataIndex: "name", key: "name" },
  ...USAGE_KEYS.map((key) => ({
    title: LIMIT_SHORT_LABELS[key],
    key,
    render: (_: unknown, row: CompanyUsageResponse) => {
      const used = row.used[key] ?? null;
      if (key === LIMIT_KEYS.EMPLOYEES_MAX) {
        return used === null ? BILLING_LABEL.UNKNOWN : used;
      }
      const max = row.max[key] ?? null;
      return (
        <span
          className={
            isOver(used, max) ? "font-semibold text-(--ant-color-error)" : ""
          }
        >
          {usageText(used, max)}
        </span>
      );
    },
  })),
];

const PAYMENT_COLUMNS: ColumnsType<PaymentResponse> = [
  {
    title: "Paid",
    dataIndex: "paidAtUtc",
    key: "paidAtUtc",
    render: (value: string) => formatManilaDate(value),
  },
  {
    title: "For",
    key: "for",
    render: (_, row) => {
      if (row.kind === "Storage") {
        return (
          <span>
            <Tag color="purple">{BILLING_LABEL.STORAGE_PAYMENT}</Tag>{" "}
            {row.description}
          </span>
        );
      }
      if (row.lineItems?.length) {
        return (
          <div className="space-y-0.5">
            {row.lineItems.map((item, index) => (
              <div key={`${item.name}-${index}`}>{item.name}</div>
            ))}
          </div>
        );
      }
      return row.planName;
    },
  },
  {
    title: "Period",
    key: "period",
    render: (_, row) =>
      `${formatManilaDate(row.periodStartUtc)} - ${formatManilaDate(row.periodEndUtc)}`,
  },
  {
    title: "Amount",
    key: "amount",
    align: "right",
    render: (_, row) => (
      <div>
        {row.kind === "Plan" && row.lineItems?.length ? (
          <div className="mb-1 space-y-0.5 text-xs text-(--ant-color-text-secondary)">
            {row.lineItems.map((item, index) => (
              <div key={`${item.name}-${index}`}>
                {formatMoney(item.amount, row.currency)}
              </div>
            ))}
          </div>
        ) : null}
        <div className="font-medium">
          {formatMoney(row.amount, row.currency)}
        </div>
        {row.refundedAmount > 0 && (
          <div className="text-xs text-(--ant-color-warning)">
            {BILLING_LABEL.REFUNDED_AMOUNT} -
            {formatMoney(row.refundedAmount, row.currency)}
          </div>
        )}
      </div>
    ),
  },
  {
    title: "Method",
    dataIndex: "method",
    key: "method",
    render: (value: PaymentResponse["method"]) =>
      PAYMENT_METHOD_LABELS[value] ?? value,
  },
  { title: "Reference", dataIndex: "reference", key: "reference" },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (value: PaymentResponse["status"]) => (
      <Tag color={PAYMENT_STATUS_COLORS[value] ?? "default"}>
        {PAYMENT_STATUS_LABELS[value] ?? value}
      </Tag>
    ),
  },
];

const PAYMENT_STATUS_COLORS: Record<PaymentResponse["status"], string> = {
  Paid: "success",
  PartiallyRefunded: "warning",
  Refunded: "warning",
  Cancelled: "default",
};

const PAYMENT_STATUS_LABELS: Record<PaymentResponse["status"], string> = {
  Paid: "Paid",
  PartiallyRefunded: "Partially refunded",
  Refunded: "Refunded",
  Cancelled: "Cancelled",
};

/** A partially refunded payment still counts, so only voided or fully refunded rows are greyed out. */
const isGreyedOut = (status: PaymentResponse["status"]) =>
  status === "Refunded" || status === "Cancelled";

/**
 * Usage per company. Counting asks other services and is slow, so this loads on its own: the rest
 * of the screen shows at once and this card fills in when its data lands.
 */
function UsageCard({
  companiesUsed,
  companiesMax,
}: {
  companiesUsed: number;
  companiesMax: number | null;
}) {
  const { data: usage, isLoading } = useUsage();

  // Employees are one pool for the account: the total across companies against its one limit.
  const companies = usage?.companies ?? [];
  const employeeCounts = companies.map(
    (company) => company.used[LIMIT_KEYS.EMPLOYEES_MAX] ?? null,
  );
  const employeesUsed = employeeCounts.includes(null)
    ? null
    : employeeCounts.reduce<number>((sum, count) => sum + (count ?? 0), 0);
  const employeesMax = companies[0]?.max[LIMIT_KEYS.EMPLOYEES_MAX] ?? null;

  return (
    <Card
      title={
        <>
          {BILLING_LABEL.USAGE}
          <InfoTip title={BILLING_LABEL.USAGE_HINT} />
        </>
      }
      extra={
        <Space
          size="large"
          className="text-sm text-(--ant-color-text-secondary)"
        >
          <span>
            {BILLING_LABEL.COMPANIES}: {companiesUsed} /{" "}
            {companiesMax ?? BILLING_LABEL.UNLIMITED}
          </span>
          {usage && (
            <span
              className={
                isOver(employeesUsed, employeesMax)
                  ? "font-semibold text-(--ant-color-error)"
                  : ""
              }
            >
              {LIMIT_SHORT_LABELS[LIMIT_KEYS.EMPLOYEES_MAX]}:{" "}
              {usageText(employeesUsed, employeesMax)}
            </span>
          )}
        </Space>
      }
    >
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 2 }} title={false} />
      ) : (
        <Table
          rowKey="tenantId"
          size="small"
          pagination={false}
          columns={USAGE_COLUMNS}
          dataSource={companies}
          scroll={{ x: "max-content" }}
        />
      )}
    </Card>
  );
}

/** Billing: the account's plan and status, usage against limits, and payments. */
export default function BillingOverview() {
  const navigate = useNavigate();
  const canManage = useHasPermission(BILLING_PERMISSION.MANAGE);
  // Only the account's own owner may close it (the server checks again).
  const isOwner = !!useAuthUser()?.roles?.includes("Owner");
  const { data: billing, isLoading } = useBilling();
  const withdraw = useWithdrawPlanChange();
  const cancel = useCancelSubscription();
  const resume = useResumeSubscription();

  if (isLoading || !billing) {
    return (
      <div className="content-page">
        <div className="page-toolbar">
          <div className="page-toolbar-row">
            <PageTitle>{BILLING_LABEL.TITLE}</PageTitle>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Card title={BILLING_LABEL.CURRENT_PLAN}>
            <Skeleton active paragraph={{ rows: 3 }} title={false} />
          </Card>
          <Card title={PRODUCT_LABEL.TITLE}>
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          </Card>
        </div>
      </div>
    );
  }

  const snapshot = billing.entitlements;
  const status = snapshot.status;
  const pending = billing.pendingChange;
  // How to pay: something is due (a chosen plan, a renewal, a comeback), or the account has to
  // pay to continue.
  const planAutoRenew = autoRenewOf(billing.autoRenew, "Plan");
  // Renew early: only off auto renew, which pays the next period by itself.
  const earlyRenewal = renewEarlyOffer(billing, canManage);
  const awaitingPayment =
    !!billing.paymentDue ||
    pending?.timing === "OnPayment" ||
    ["Expired", "PastDue", "Suspended", "Canceled"].includes(status);

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>
            <PageTitle>{BILLING_LABEL.TITLE}</PageTitle>
          </div>
          <Button
            type="primary"
            onClick={() => navigate({ to: "/billing/plans" })}
          >
            {status === "Active"
              ? BILLING_LABEL.CHANGE_PLAN
              : BILLING_LABEL.CHOOSE_PLAN}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Card title={BILLING_LABEL.CURRENT_PLAN}>
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }} size="small">
            <Descriptions.Item label="Plan">
              {snapshot.planName ?? "--"}
            </Descriptions.Item>
            <Descriptions.Item label={BILLING_LABEL.STATUS}>
              <Tag color={STATUS_COLORS[status] ?? "default"}>
                {STATUS_LABELS[status] ?? status}
              </Tag>
            </Descriptions.Item>
            {status === "Trialing" ? (
              <Descriptions.Item label={BILLING_LABEL.TRIAL_ENDS}>
                {formatManilaDate(snapshot.trialEndsAtUtc)}
              </Descriptions.Item>
            ) : (
              <Descriptions.Item label={BILLING_LABEL.PERIOD_ENDS}>
                {formatManilaDate(snapshot.currentPeriodEndUtc)}
              </Descriptions.Item>
            )}
            {billing.billingCycle && status !== "Trialing" && (
              <Descriptions.Item label={BILLING_LABEL.BILLING_CYCLE}>
                {billing.billingCycle === "Annual"
                  ? BILLING_LABEL.ANNUAL
                  : BILLING_LABEL.MONTHLY}
              </Descriptions.Item>
            )}
            {billing.nextAmountDue !== null && status !== "Trialing" && (
              <Descriptions.Item label={BILLING_LABEL.NEXT_AMOUNT}>
                {formatMoney(billing.nextAmountDue, billing.currency)}
              </Descriptions.Item>
            )}
            {status === "PastDue" && (
              <Descriptions.Item label="Read-only from">
                {formatManilaDate(snapshot.graceEndsAtUtc)}
              </Descriptions.Item>
            )}
            {billing.purgeAfterUtc && (
              <Descriptions.Item label="Records kept until">
                {formatManilaDate(billing.purgeAfterUtc)}
              </Descriptions.Item>
            )}
          </Descriptions>

          {pending && (
            <Alert
              className="mt-4!"
              type="info"
              showIcon
              message={
                pending.timing === "AtPeriodEnd"
                  ? `Moving to ${pending.planName} on ${formatManilaDate(pending.effectiveAtUtc)}.`
                  : `${pending.planName} (${pending.billingCycle.toLowerCase()}) starts once your payment of ${formatMoney(pending.amountDue, billing.currency)} is confirmed.`
              }
              action={
                canManage && (
                  <Button
                    size="small"
                    loading={withdraw.isPending}
                    onClick={() => withdraw.mutate(undefined)}
                  >
                    {BILLING_LABEL.WITHDRAW_CHANGE}
                  </Button>
                )
              }
            />
          )}

          <AccountCreditAlert className="mt-4!" billing={billing} />

          {awaitingPayment && (
            <PaymentDueAlert billing={billing} canPay={canManage} />
          )}

          {planAutoRenew &&
            !(
              awaitingPayment &&
              billing.paymentDue?.reason === "Renewal" &&
              isCharging(planAutoRenew)
            ) && (
              <AutoRenewStatus
                className="mt-4"
                autoRenew={planAutoRenew}
                canManage={canManage}
                publicKey={billing.paymentPublicKey}
              />
            )}

          {canManage && status === "Active" && (
            <Space className="mt-4" wrap>
              {earlyRenewal && (
                <RenewEarlyButton
                  quote={earlyRenewal}
                  periodEndUtc={snapshot.currentPeriodEndUtc}
                  currency={billing.currency}
                  onlinePaymentEnabled={billing.onlinePaymentEnabled}
                  paymentInstructions={billing.paymentInstructions}
                />
              )}
              {snapshot.cancelAtPeriodEnd ? (
                <Button
                  loading={resume.isPending}
                  onClick={() => resume.mutate(undefined)}
                >
                  {BILLING_LABEL.RESUME_SUBSCRIPTION}
                </Button>
              ) : (
                <Popconfirm
                  title="Cancel your subscription?"
                  description={`You keep full access until ${formatManilaDate(snapshot.currentPeriodEndUtc)}, then your companies become read-only.`}
                  okText="Cancel subscription"
                  cancelText="Keep it"
                  onConfirm={() => cancel.mutate(undefined)}
                >
                  <Button danger loading={cancel.isPending}>
                    {BILLING_LABEL.CANCEL_SUBSCRIPTION}
                  </Button>
                </Popconfirm>
              )}
            </Space>
          )}
        </Card>

        <ProductsCard
          canManage={canManage}
          onlinePaymentEnabled={billing.onlinePaymentEnabled}
          currency={billing.currency}
          billingCycle={billing.billingCycle}
          status={status}
        />

        <AddOnsCard
          canManage={canManage}
          onlinePaymentEnabled={billing.onlinePaymentEnabled}
          currency={billing.currency}
        />

        <StorageCard
          canManage={canManage}
          onlinePaymentEnabled={billing.onlinePaymentEnabled}
        />

        <UsageCard
          companiesUsed={billing.companiesUsed}
          companiesMax={billing.companiesMax}
        />

        <Card title={BILLING_LABEL.PAYMENTS}>
          <Table
            rowKey="id"
            size="small"
            columns={PAYMENT_COLUMNS}
            dataSource={billing.payments}
            rowClassName={(row) =>
              isGreyedOut(row.status) ? "text-(--ant-color-text-tertiary)" : ""
            }
            locale={{ emptyText: BILLING_LABEL.NO_PAYMENTS }}
            pagination={{ pageSize: 10, hideOnSinglePage: true }}
            scroll={{ x: "max-content" }}
          />
        </Card>

        {isOwner && (
          <Card
            title={
              <>
                {OWNERSHIP_LABEL.CARD_TITLE}
                <InfoTip title={OWNERSHIP_LABEL.CARD_TEXT} />
              </>
            }
          >
            <Link
              to="/billing/transfer-ownership"
              className="mt-3 inline-block text-sm hover:underline"
            >
              {OWNERSHIP_LABEL.CARD_BUTTON}
            </Link>
          </Card>
        )}

        {isOwner && (
          <Card
            title={
              <>
                {CLOSURE_LABEL.LINK_TITLE}
                <InfoTip title={CLOSURE_LABEL.LINK_TEXT} />
              </>
            }
          >
            <Link
              to="/billing/close"
              className="mt-3 inline-block text-sm text-(--ant-color-error)! hover:text-(--ant-color-error-hover)! hover:underline"
            >
              {CLOSURE_LABEL.LINK_BUTTON}
            </Link>
          </Card>
        )}

        <SupportContact
          title="Need help with billing?"
          description="Questions about a payment, your plan or storage: contact One Punch support."
        />
      </div>
    </div>
  );
}
