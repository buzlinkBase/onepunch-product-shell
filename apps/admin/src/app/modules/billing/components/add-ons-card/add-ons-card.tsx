import { useEffect, useState } from "react";
import {
  Alert,
  Card,
  Descriptions,
  Modal,
  Popconfirm,
  Select,
  Skeleton,
  Table,
  Tag,
} from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { PlusCircleOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { InfoTip } from "@onepunch/ui/components/info-tip/info-tip";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { ADDON_LABEL } from "@onepunch/core/subscription/constants/label.const";
import {
  useAcceptAddOnListPrice,
  useAddOns,
  useKeepAddOn,
  useQuoteAddOn,
  useRemoveAddOn,
  useStartAddOnCheckout,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { HeldAddOnResponse } from "@onepunch/core/subscription/models/api/response/addon-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";

interface AddOnsCardProps {
  /** Owner or billing admin: may add and remove add-ons. */
  canManage: boolean;
  onlinePaymentEnabled: boolean;
  currency: string;
}

/**
 * The account's add-ons (Guard Monitoring, Client Portal): what it holds and pays for each, an agreed price
 * and when it ends (with the choice to keep the add-on at the list price), and what it may add. Adding is
 * charged for the days left of the paid period; removing waits for the end of it.
 */
export function AddOnsCard({
  canManage,
  onlinePaymentEnabled,
  currency,
}: AddOnsCardProps) {
  const { data, isLoading } = useAddOns();
  const [adding, setAdding] = useState(false);
  const remove = useRemoveAddOn();
  const keep = useKeepAddOn();
  const accept = useAcceptAddOnListPrice();

  // Nothing held and nothing for sale: the card has nothing to say.
  if (
    !isLoading &&
    data &&
    data.held.length === 0 &&
    data.available.length === 0
  ) {
    return null;
  }

  if (isLoading || !data) {
    return (
      <Card title={ADDON_LABEL.TITLE}>
        <Skeleton active paragraph={{ rows: 2 }} />
      </Card>
    );
  }

  const columns: ColumnsType<HeldAddOnResponse> = [
    {
      title: ADDON_LABEL.TITLE,
      key: "name",
      render: (_, row) => <span className="font-medium">{row.name}</span>,
    },
    {
      title: ADDON_LABEL.PRICE,
      key: "price",
      align: "right",
      render: (_, row) => {
        if (row.included) return <Tag>{ADDON_LABEL.INCLUDED}</Tag>;
        return (
          <div>
            {row.price === 0
              ? ADDON_LABEL.FREE
              : formatMoney(row.price, currency)}
            {row.priceKind !== "List" && !row.priceEnded && (
              <div className="text-xs text-(--ant-color-text-secondary)">
                {ADDON_LABEL.AGREED}
                {" · "}
                {ADDON_LABEL.LIST_PRICE} {formatMoney(row.listPrice, currency)}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      render: (_, row) => (
        <div className="flex flex-col gap-1">
          {row.removesAtUtc && (
            <Tag color="orange">
              {ADDON_LABEL.ENDS} {formatManilaDate(row.removesAtUtc)}
            </Tag>
          )}
          {row.priceKind !== "List" &&
            row.priceEndsAtUtc &&
            !row.priceEnded &&
            !row.acceptedListPrice && (
              <span className="text-xs text-(--ant-color-warning)">
                {ADDON_LABEL.PRICE_ENDS} {formatManilaDate(row.priceEndsAtUtc)}.{" "}
                {ADDON_LABEL.ACCEPT_HINT}
              </span>
            )}
          {row.acceptedListPrice && !row.priceEnded && row.priceEndsAtUtc && (
            <span className="text-xs text-(--ant-color-text-secondary)">
              From {formatManilaDate(row.priceEndsAtUtc)}:{" "}
              {formatMoney(row.listPrice, currency)}
            </span>
          )}
        </div>
      ),
    },
    ...(canManage
      ? [
          {
            title: "Actions",
            key: "actions",
            align: "right" as const,
            fixed: "right" as const,
            render: (_: unknown, row: HeldAddOnResponse) => (
              <div className="flex justify-end gap-2">
                {row.priceKind !== "List" &&
                  row.priceEndsAtUtc &&
                  !row.priceEnded &&
                  !row.acceptedListPrice && (
                    <Button
                      size="small"
                      type="primary"
                      loading={
                        accept.isPending && accept.variables === row.code
                      }
                      onClick={() => accept.mutate(row.code)}
                    >
                      {ADDON_LABEL.ACCEPT}
                    </Button>
                  )}
                {row.removesAtUtc ? (
                  <Button
                    size="small"
                    loading={keep.isPending && keep.variables === row.code}
                    onClick={() => keep.mutate(row.code)}
                  >
                    {ADDON_LABEL.KEEP}
                  </Button>
                ) : (
                  <Popconfirm
                    title={ADDON_LABEL.REMOVE_TITLE}
                    description={ADDON_LABEL.REMOVE_HINT}
                    okText={ADDON_LABEL.REMOVE}
                    okButtonProps={{ danger: true }}
                    onConfirm={() => remove.mutate(row.code)}
                  >
                    <Button
                      size="small"
                      danger
                      loading={
                        remove.isPending && remove.variables === row.code
                      }
                    >
                      {ADDON_LABEL.REMOVE}
                    </Button>
                  </Popconfirm>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <Card
      title={
        <>
          {ADDON_LABEL.TITLE}
          <InfoTip title={ADDON_LABEL.SUBTITLE} />
        </>
      }
      extra={
        canManage &&
        data.available.length > 0 && (
          <Button
            type="primary"
            size="large"
            icon={<PlusCircleOutlined />}
            onClick={() => setAdding(true)}
          >
            {ADDON_LABEL.ADD}
          </Button>
        )
      }
    >
      <Table
        rowKey="code"
        size="small"
        columns={columns}
        dataSource={data.held}
        pagination={false}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: ADDON_LABEL.NONE_AVAILABLE }}
      />
      <AddAddOnModal
        open={adding}
        onClose={() => setAdding(false)}
        available={data.available}
        onlinePaymentEnabled={onlinePaymentEnabled}
        currency={currency}
      />
    </Card>
  );
}

interface AddAddOnModalProps {
  open: boolean;
  onClose: () => void;
  available: {
    code: string;
    name: string;
    description: string;
    price: number;
    terms: string | null;
  }[];
  onlinePaymentEnabled: boolean;
  currency: string;
}

/** Pick an add-on, see the days left it costs and the next renewal, then pay; it takes effect once paid. */
function AddAddOnModal({
  open,
  onClose,
  available,
  onlinePaymentEnabled,
  currency,
}: AddAddOnModalProps) {
  const [code, setCode] = useState<string | undefined>();
  const quote = useQuoteAddOn();
  const checkout = useStartAddOnCheckout();
  const { mutate: requestQuote, reset: resetQuote } = quote;

  useEffect(() => {
    if (!open || !code) {
      resetQuote();
      return;
    }
    requestQuote(code);
  }, [open, code, requestQuote, resetQuote]);

  const data = quote.data;
  // Nothing to pay: it goes into effect without a payment page, so it doesn't need online payment.
  const canPay = !!data && (data.amountDue <= 0 || onlinePaymentEnabled);
  const chosen = available.find((a) => a.code === code);

  return (
    <Modal
      open={open}
      title={ADDON_LABEL.ADD}
      onCancel={onClose}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="pay"
          type="primary"
          disabled={!canPay}
          loading={checkout.isPending || checkout.isSuccess}
          onClick={() => code && checkout.mutate(code)}
        >
          {data && data.amountDue <= 0
            ? ADDON_LABEL.ADD
            : `${ADDON_LABEL.PAY}${data ? ` ${formatMoney(data.amountDue, data.currency)}` : ""}`}
        </Button>,
      ]}
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm">{ADDON_LABEL.TITLE}</span>
          <Select
            value={code}
            onChange={setCode}
            placeholder={ADDON_LABEL.ADD}
            options={available.map((a) => ({
              value: a.code,
              label: `${a.name} — ${formatMoney(a.price, currency)}${a.terms ? ` (${a.terms})` : ""}`,
            }))}
          />
        </label>
        {chosen && (
          <p className="m-0 text-sm text-(--ant-color-text-secondary)">
            {chosen.description}
          </p>
        )}

        {quote.isError && (
          <Alert
            type="error"
            showIcon
            message={
              quote.error instanceof Error
                ? quote.error.message
                : ADDON_LABEL.NONE_AVAILABLE
            }
          />
        )}

        {data && (
          <Descriptions column={1} size="small" bordered>
            {data.lines.map((line) => (
              <Descriptions.Item key={line.name} label={line.name}>
                {formatMoney(line.amount, data.currency)}
                {line.description && (
                  <div className="text-xs text-(--ant-color-text-secondary)">
                    {line.description}
                  </div>
                )}
              </Descriptions.Item>
            ))}
            <Descriptions.Item label={ADDON_LABEL.DUE_NOW}>
              <span className="font-semibold">
                {formatMoney(data.amountDue, data.currency)}
              </span>
              <div className="text-xs text-(--ant-color-text-secondary)">
                {data.daysLeft} of {data.cycleDays} days left; your paid period
                still ends {formatManilaDate(data.periodEndUtc)}.
              </div>
            </Descriptions.Item>
            <Descriptions.Item label={ADDON_LABEL.NEXT_RENEWAL}>
              {formatMoney(data.nextRenewalAmount, data.currency)}
            </Descriptions.Item>
          </Descriptions>
        )}

        {data && data.amountDue > 0 && !onlinePaymentEnabled && (
          <Alert
            type="warning"
            showIcon
            message="Online payment isn't available yet. Please contact support to add an add-on."
            description={
              <SupportContact
                variant="inline"
                title="Reach us at:"
                className="justify-start!"
              />
            }
          />
        )}
      </div>
    </Modal>
  );
}
