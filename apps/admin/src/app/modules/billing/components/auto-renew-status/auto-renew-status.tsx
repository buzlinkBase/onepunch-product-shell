import { useState } from "react";
import { Alert, Popconfirm, Space, message } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { CreditCardOutlined, RedoOutlined } from "@ant-design/icons";
import { AUTO_RENEW_LABEL } from "@onepunch/core/subscription/constants/label.const";
import {
  useChangeAutoRenewMethod,
  useRetryAutoRenew,
  useTurnOffAutoRenew,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { AutoRenewResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  autoRenewSummary,
  canChangeMethod,
  canRetry,
} from "@onepunch/ui/subscription/utils/auto-renew";
import { PaymentMethodModal } from "../payment-method-modal";

interface AutoRenewStatusProps {
  autoRenew: AutoRenewResponse;
  /** Owner or billing admin: may retry a failed charge, change the card, or turn it off. */
  canManage: boolean;
  /** PayMongo's publishable key, for tokenizing a new card; null: only Maya can be chosen. */
  publicKey?: string | null;
  className?: string;
}

/** Where an auto renew stands -- on (and when it charges next), retrying a failed charge, or waiting for
 * its first payment -- with Retry payment after a failed charge, Change card, and Turn off. */
export function AutoRenewStatus({
  autoRenew,
  canManage,
  publicKey = null,
  className,
}: AutoRenewStatusProps) {
  const [changing, setChanging] = useState(false);
  const turnOff = useTurnOffAutoRenew();
  const retry = useRetryAutoRenew();
  const change = useChangeAutoRenewMethod();
  const summary = autoRenewSummary(autoRenew);

  const retryNow = () =>
    retry.mutate(autoRenew.target, {
      onSuccess: ({ status }) =>
        status === "paid"
          ? message.success(AUTO_RENEW_LABEL.RETRY_PAID)
          : message.info(AUTO_RENEW_LABEL.RETRY_PROCESSING),
    });

  return (
    <>
      <Alert
        className={className}
        type={summary.type}
        showIcon
        message={summary.message}
        action={
          canManage && autoRenew.status !== "Pending" ? (
            <Space wrap>
              {canRetry(autoRenew) && (
                <Button
                  size="small"
                  type="primary"
                  icon={<RedoOutlined />}
                  loading={retry.isPending}
                  onClick={retryNow}
                >
                  {AUTO_RENEW_LABEL.RETRY}
                </Button>
              )}
              {canChangeMethod(autoRenew) && (
                <Button
                  size="small"
                  icon={<CreditCardOutlined />}
                  onClick={() => setChanging(true)}
                >
                  {AUTO_RENEW_LABEL.CHANGE_METHOD}
                </Button>
              )}
              <Popconfirm
                title={AUTO_RENEW_LABEL.TURN_OFF}
                description={AUTO_RENEW_LABEL.TURN_OFF_CONFIRM}
                okText={AUTO_RENEW_LABEL.TURN_OFF}
                okButtonProps={{ danger: true }}
                onConfirm={() => turnOff.mutate(autoRenew.target)}
              >
                <Button size="small" loading={turnOff.isPending}>
                  {AUTO_RENEW_LABEL.TURN_OFF}
                </Button>
              </Popconfirm>
            </Space>
          ) : undefined
        }
      />
      <PaymentMethodModal
        open={changing}
        title={AUTO_RENEW_LABEL.CHANGE_TITLE}
        intro={AUTO_RENEW_LABEL.CHANGE_INTRO}
        okText={AUTO_RENEW_LABEL.CHANGE_CONFIRM}
        busy={change.isPending || change.isSuccess}
        error={change.isError ? change.error : null}
        onCancel={() => setChanging(false)}
        onSubmit={(method, card) =>
          change.mutate({ target: autoRenew.target, method, card, publicKey })
        }
      />
    </>
  );
}
