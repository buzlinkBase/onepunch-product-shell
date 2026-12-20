import { useState } from "react";
import { Card, Dropdown, Popconfirm, Skeleton, Table, Tag } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { PlusCircleOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { InfoTip } from "@onepunch/ui/components/info-tip/info-tip";
import {
  PLAN_SCREEN_LABEL,
  PRODUCT_LABEL,
  productName,
} from "@onepunch/core/subscription/constants/label.const";
import {
  useProducts,
  useScheduleProductChange,
  useWithdrawProductChange,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type {
  HeldProductResponse,
  ProductsResponse,
} from "@onepunch/core/subscription/models/api/response/product-response.model";
import type { BillingCycle } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";
import { AddProductModal } from "../add-product-modal";

interface ProductsCardProps {
  /** Owner or billing admin: may add, move and remove products. */
  canManage: boolean;
  onlinePaymentEnabled: boolean;
  currency: string;
  billingCycle: BillingCycle | null;
  /** The account's status: products change once paid, and can be removed during the trial. */
  status: string;
}

/**
 * The products on the account, one plan each. Adding one or moving to a higher plan is charged for the
 * days left of the paid period (the renewal date never moves); removing or moving to a cheaper plan waits
 * for the end of the paid period and can be taken back until then.
 */
export function ProductsCard({
  canManage,
  onlinePaymentEnabled,
  currency,
  billingCycle,
  status,
}: ProductsCardProps) {
  const trialing = status === "Trialing";
  const paid = status === "Active";
  const removeText = trialing
    ? PRODUCT_LABEL.REMOVE_AT_TRIAL_END
    : PRODUCT_LABEL.REMOVE;
  const { data, isLoading } = useProducts();
  const [adding, setAdding] = useState(false);
  const schedule = useScheduleProductChange();
  const withdraw = useWithdrawProductChange();

  if (isLoading || !data) {
    return (
      <Card title={PRODUCT_LABEL.TITLE}>
        <Skeleton active paragraph={{ rows: 2 }} />
      </Card>
    );
  }

  const cheaperPlans = (row: HeldProductResponse, products: ProductsResponse) =>
    products.available.filter(
      (a) =>
        a.product === row.product &&
        (billingCycle === "Annual" ? a.plan.annualPrice : a.plan.monthlyPrice) <
          row.price,
    );

  const columns: ColumnsType<HeldProductResponse> = [
    {
      title: PRODUCT_LABEL.TITLE,
      key: "product",
      render: (_, row) => (
        <span className="font-medium">{productName(row.product)}</span>
      ),
    },
    {
      title: "Plan",
      key: "plan",
      render: (_, row) => (
        <span>
          {row.planName}
          {row.trialEndsAtUtc && (
            <Tag color="blue" className="ml-2">
              {PLAN_SCREEN_LABEL.TRIAL_UNTIL}{" "}
              {formatManilaDate(row.trialEndsAtUtc)}
            </Tag>
          )}
        </span>
      ),
    },
    {
      title: PRODUCT_LABEL.PRICE,
      key: "price",
      align: "right",
      // A product on its own trial isn't charged until it is bought.
      render: (_, row) =>
        row.trialEndsAtUtc ? (
          <span className="text-(--ant-color-text-secondary)">Free trial</span>
        ) : (
          formatMoney(row.price, currency)
        ),
    },
    {
      title: PRODUCT_LABEL.NEXT_CHANGE,
      key: "change",
      render: (_, row) =>
        row.changeAtUtc ? (
          <Tag color="orange">
            {row.removing
              ? PRODUCT_LABEL.ENDS
              : `${PRODUCT_LABEL.MOVES_TO} ${row.nextPlanCode}`}{" "}
            {formatManilaDate(row.changeAtUtc)}
          </Tag>
        ) : (
          "—"
        ),
    },
    ...(canManage && (paid || trialing)
      ? [
          {
            title: "Actions",
            key: "actions",
            align: "right" as const,
            fixed: "right" as const,
            render: (_: unknown, row: HeldProductResponse) => {
              // The first product's plan changes on the plan screen. It can be removed when others remain: the
              // subscription then moves to one of them when the paid period ends.
              if (row.product === data.held[0]?.product) {
                // Once paid, a product being tried can't take over as the first.
                const others = data.held
                  .slice(1)
                  .filter(
                    (h) => !h.changeAtUtc && (trialing || !h.trialEndsAtUtc),
                  );
                if (row.changeAtUtc) {
                  return (
                    <Button
                      size="small"
                      loading={
                        withdraw.isPending && withdraw.variables === row.product
                      }
                      onClick={() => withdraw.mutate(row.product)}
                    >
                      {PRODUCT_LABEL.WITHDRAW}
                    </Button>
                  );
                }
                if (others.length === 0) return null;
                if (others.length > 1) {
                  return (
                    <Dropdown
                      menu={{
                        items: others.map((o) => ({
                          key: o.product,
                          label: `${PRODUCT_LABEL.CHOOSE_FIRST}: ${productName(o.product)}`,
                        })),
                        onClick: ({ key }) =>
                          schedule.mutate({
                            product: row.product,
                            newBaseProduct: key,
                          }),
                      }}
                    >
                      <Button size="small" danger>
                        {removeText}
                      </Button>
                    </Dropdown>
                  );
                }
                return (
                  <Popconfirm
                    title={PRODUCT_LABEL.REMOVE_TITLE}
                    description={
                      trialing
                        ? PRODUCT_LABEL.REMOVE_FIRST_TRIAL_HINT
                        : PRODUCT_LABEL.REMOVE_FIRST_HINT
                    }
                    okText={removeText}
                    okButtonProps={{ danger: true }}
                    onConfirm={() => schedule.mutate({ product: row.product })}
                  >
                    <Button size="small" danger>
                      {removeText}
                    </Button>
                  </Popconfirm>
                );
              }
              if (row.changeAtUtc) {
                return (
                  <Button
                    size="small"
                    loading={
                      withdraw.isPending && withdraw.variables === row.product
                    }
                    onClick={() => withdraw.mutate(row.product)}
                  >
                    {PRODUCT_LABEL.WITHDRAW}
                  </Button>
                );
              }
              const cheaper = trialing ? [] : cheaperPlans(row, data);
              return (
                <div className="flex justify-end gap-2">
                  {cheaper.length > 0 && (
                    <Dropdown
                      menu={{
                        items: cheaper.map((c) => ({
                          key: c.plan.code,
                          label: c.plan.name,
                        })),
                        onClick: ({ key }) =>
                          schedule.mutate({
                            product: row.product,
                            planCode: key,
                          }),
                      }}
                    >
                      <Button size="small">{PRODUCT_LABEL.DOWNGRADE}</Button>
                    </Dropdown>
                  )}
                  <Popconfirm
                    title={PRODUCT_LABEL.REMOVE_TITLE}
                    description={
                      trialing
                        ? PRODUCT_LABEL.REMOVE_TRIAL_HINT
                        : PRODUCT_LABEL.REMOVE_HINT
                    }
                    okText={removeText}
                    okButtonProps={{ danger: true }}
                    onConfirm={() => schedule.mutate({ product: row.product })}
                  >
                    <Button
                      size="small"
                      danger
                      loading={
                        schedule.isPending &&
                        schedule.variables?.product === row.product
                      }
                    >
                      {removeText}
                    </Button>
                  </Popconfirm>
                </div>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <Card
      title={
        <>
          {PRODUCT_LABEL.TITLE}
          <InfoTip title={PRODUCT_LABEL.SUBTITLE} />
        </>
      }
      extra={
        canManage &&
        data.available.length > 0 && (
          <Button
            type="primary"
            size="large"
            icon={<PlusCircleOutlined />}
            disabled={!paid}
            onClick={() => setAdding(true)}
          >
            {PRODUCT_LABEL.ADD}
          </Button>
        )
      }
    >
      <Table
        rowKey="product"
        size="small"
        columns={columns}
        dataSource={data.held}
        pagination={false}
        scroll={{ x: "max-content" }}
      />
      {canManage && !paid && data.available.length > 0 && (
        <p className="mb-0 mt-3 text-sm text-(--ant-color-text-secondary)">
          {PRODUCT_LABEL.ADD_AFTER_PAID}
        </p>
      )}
      {canManage && data.available.length === 0 && (
        <p className="mb-0 mt-3 text-sm text-(--ant-color-text-secondary)">
          {PRODUCT_LABEL.NONE_AVAILABLE}
        </p>
      )}
      <AddProductModal
        open={adding}
        onClose={() => setAdding(false)}
        available={data.available}
        onlinePaymentEnabled={onlinePaymentEnabled}
      />
    </Card>
  );
}
