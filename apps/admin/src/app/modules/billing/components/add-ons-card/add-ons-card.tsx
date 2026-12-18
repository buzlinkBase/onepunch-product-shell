import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  Alert,
  Card,
  Descriptions,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Skeleton,
  Table,
  Tag,
  Tooltip,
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
  useKeepAddOnQuantity,
  useQuoteAddOn,
  useRemoveAddOn,
  useScheduleAddOnQuantity,
  useStartAddOnCheckout,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type {
  AvailableAddOnResponse,
  HeldAddOnResponse,
} from "@onepunch/core/subscription/models/api/response/addon-response.model";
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
  const [initialCode, setInitialCode] = useState<string | undefined>();
  const navigate = useNavigate();
  const buy = (useSearch({ strict: false }) as { buy?: string }).buy;
  const [changing, setChanging] = useState<HeldAddOnResponse | null>(null);
  const remove = useRemoveAddOn();
  const keep = useKeepAddOn();
  const keepUnits = useKeepAddOnQuantity();
  const accept = useAcceptAddOnListPrice();

  // Sent here to buy one add-on (e.g. extra companies): open the picker on it, once, then drop the link's parameter.
  const buyable = !!buy && !!data?.available.some((a) => a.code === buy);
  useEffect(() => {
    if (!buy || !data) return;
    if (buyable && canManage) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- act on arriving through the link
      setInitialCode(buy);
      setAdding(true);
    }
    navigate({ to: "/billing", search: {}, replace: true });
  }, [buy, data, buyable, canManage, navigate]);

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
      render: (_, row) => (
        <span className="font-medium">
          {row.name}
          {row.limitKey && ` × ${row.quantity}`}
        </span>
      ),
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
            {row.limitKey && row.price !== 0 && (
              <span className="text-xs text-(--ant-color-text-secondary)">
                {" "}
                {ADDON_LABEL.PER_UNIT}
              </span>
            )}
            {row.oneTime && (
              <div>
                <Tag>{ADDON_LABEL.ONE_TIME}</Tag>
              </div>
            )}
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
          {row.pendingQuantity != null && row.pendingEffectiveAtUtc && (
            <Tag color="orange">
              {ADDON_LABEL.REDUCES_TO.replace(
                "{n}",
                String(row.pendingQuantity),
              )}{" "}
              {formatManilaDate(row.pendingEffectiveAtUtc)}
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
                {row.pendingQuantity != null && (
                  <Button
                    size="small"
                    loading={
                      keepUnits.isPending && keepUnits.variables === row.code
                    }
                    onClick={() => keepUnits.mutate(row.code)}
                  >
                    {ADDON_LABEL.KEEP_UNITS}
                  </Button>
                )}
                {row.limitKey && !row.oneTime && !row.removesAtUtc && (
                  <Button size="small" onClick={() => setChanging(row)}>
                    {ADDON_LABEL.CHANGE_QUANTITY}
                  </Button>
                )}
                {row.oneTime ? (
                  <span className="text-xs text-(--ant-color-text-secondary)">
                    {ADDON_LABEL.PAID_ONCE}
                  </span>
                ) : row.removesAtUtc ? (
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
        canManage && (
          <Tooltip
            title={
              data.available.length === 0 ? ADDON_LABEL.NONE_AVAILABLE : ""
            }
          >
            <span>
              <Button
                type="primary"
                size="large"
                icon={<PlusCircleOutlined />}
                disabled={data.available.length === 0}
                onClick={() => setAdding(true)}
              >
                {ADDON_LABEL.ADD}
              </Button>
            </span>
          </Tooltip>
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
      <ChangeQuantityModal row={changing} onClose={() => setChanging(null)} />
      <AddAddOnModal
        open={adding}
        initialCode={initialCode}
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
  initialCode?: string;
  onClose: () => void;
  available: AvailableAddOnResponse[];
  onlinePaymentEnabled: boolean;
  currency: string;
}

/** Pick an add-on, see the days left it costs and the next renewal, then pay; it takes effect once paid. */
function AddAddOnModal({
  open,
  initialCode,
  onClose,
  available,
  onlinePaymentEnabled,
  currency,
}: AddAddOnModalProps) {
  const [code, setCode] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const quote = useQuoteAddOn();
  const checkout = useStartAddOnCheckout();
  const { mutate: requestQuote, reset: resetQuote } = quote;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preselect when opened from a link
    if (open && initialCode) setCode(initialCode);
  }, [open, initialCode]);

  useEffect(() => {
    if (!open || !code) {
      resetQuote();
      return;
    }
    requestQuote({ code, quantity });
  }, [open, code, quantity, requestQuote, resetQuote]);

  const data = quote.data;
  // Nothing to pay: it goes into effect without a payment page, so it doesn't need online payment.
  const canPay = !!data && (data.amountDue <= 0 || onlinePaymentEnabled);
  const chosen = available.find((a) => a.code === code);
  const byQuantity = !!chosen?.limitKey;
  // How many more can be added: the most one account may hold, less what it already has.
  const room =
    chosen?.maxQuantity != null
      ? Math.max(1, chosen.maxQuantity - chosen.heldQuantity)
      : undefined;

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
          onClick={() =>
            code &&
            checkout.mutate({ code, quantity: byQuantity ? quantity : 1 })
          }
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
            onChange={(value) => {
              setCode(value);
              setQuantity(1);
            }}
            placeholder={ADDON_LABEL.ADD}
            options={available.map((a) => ({
              value: a.code,
              label: `${a.name} — ${formatMoney(a.price, currency)}${a.limitKey ? ` ${ADDON_LABEL.PER_UNIT}` : ""}${a.billingKind === "OneTime" ? `, ${ADDON_LABEL.ONE_TIME.toLowerCase()}` : ""}${a.terms ? ` (${a.terms})` : ""}`,
            }))}
          />
        </label>
        {chosen && (
          <p className="m-0 text-sm text-(--ant-color-text-secondary)">
            {chosen.description}
            {chosen.billingKind === "OneTime" &&
              ` ${ADDON_LABEL.ONE_TIME_HINT}`}
          </p>
        )}
        {byQuantity && (
          <label className="flex flex-col gap-1">
            <span className="text-sm">{ADDON_LABEL.QUANTITY}</span>
            <InputNumber
              min={1}
              max={room}
              precision={0}
              value={quantity}
              onChange={(value) => setQuantity(value ?? 1)}
              className="w-32!"
            />
            {chosen && chosen.heldQuantity > 0 && (
              <span className="text-xs text-(--ant-color-text-secondary)">
                {ADDON_LABEL.HOLDING_MORE.replace(
                  "{n}",
                  String(chosen.heldQuantity),
                )}
              </span>
            )}
            {chosen?.maxQuantity != null && (
              <span className="text-xs text-(--ant-color-text-secondary)">
                {ADDON_LABEL.AT_MOST.replace("{n}", String(chosen.maxQuantity))}
              </span>
            )}
          </label>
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
                {data.oneTime
                  ? ADDON_LABEL.ONE_TIME_HINT
                  : `${data.daysLeft} of ${data.cycleDays} days left; your paid period still ends ${formatManilaDate(data.periodEndUtc)}.`}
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

interface ChangeQuantityModalProps {
  row: HeldAddOnResponse | null;
  onClose: () => void;
}

/** Hold fewer units of an add-on paid on every renewal: it applies when the paid period ends, never below what the account uses. */
function ChangeQuantityModal({ row, onClose }: ChangeQuantityModalProps) {
  const schedule = useScheduleAddOnQuantity();
  const [quantity, setQuantity] = useState<number | null>(null);
  const current = row?.pendingQuantity ?? row?.quantity ?? 0;
  const next = quantity ?? Math.max(0, current - 1);

  return (
    <Modal
      open={row !== null}
      title={
        row ? `${row.name}: ${ADDON_LABEL.CHANGE_QUANTITY.toLowerCase()}` : ""
      }
      onCancel={onClose}
      destroyOnHidden
      afterClose={() => setQuantity(null)}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="save"
          type="primary"
          loading={schedule.isPending}
          disabled={!row || next >= current}
          onClick={() =>
            row &&
            schedule.mutate(
              { code: row.code, quantity: next },
              { onSuccess: onClose },
            )
          }
        >
          {ADDON_LABEL.SAVE}
        </Button>,
      ]}
    >
      <div className="flex flex-col gap-3">
        <p className="m-0 text-sm text-(--ant-color-text-secondary)">
          {ADDON_LABEL.CHANGE_QUANTITY_HINT}
        </p>
        <label className="flex flex-col gap-1">
          <span className="text-sm">{ADDON_LABEL.QUANTITY}</span>
          <InputNumber
            min={0}
            max={Math.max(0, current - 1)}
            precision={0}
            value={next}
            onChange={(value) => setQuantity(value)}
            className="w-32!"
          />
        </label>
        {row?.removesAtUtc == null && next === 0 && (
          <Alert type="info" showIcon message={ADDON_LABEL.REMOVE_HINT} />
        )}
      </div>
    </Modal>
  );
}
