import { useState } from "react";
import { Alert, Form, Input, Modal, Radio } from "antd";
import { isAxiosError } from "axios";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { AUTO_RENEW_LABEL } from "@onepunch/core/subscription/constants/label.const";
import type {
  AutoRenewPaymentMethod,
  CardDetails,
} from "@onepunch/core/subscription/models/api/request/auto-renew-request.model";
import {
  formatCardNumber,
  parseExpiry,
} from "@onepunch/ui/subscription/utils/auto-renew";

/**
 * What went wrong, in words the payer can act on: the server's explanation when it gave one (not
 * "Request failed with status code 502"), else a card tokenizing error, else a generic card hint.
 */
function errorText(error: unknown): string {
  const fallback =
    error instanceof Error && !isAxiosError(error)
      ? error.message
      : AUTO_RENEW_LABEL.INVALID_CARD;
  return apiErrorMessage(error, fallback);
}

interface CardFormValues {
  name: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

interface PaymentMethodModalProps {
  open: boolean;
  title: string;
  intro: string;
  okText: string;
  busy: boolean;
  /** The last attempt's failure, shown in the modal. */
  error: unknown;
  onCancel: () => void;
  /** A card's details are only handed on to be tokenized by PayMongo in the browser. */
  onSubmit: (method: AutoRenewPaymentMethod, card?: CardDetails) => void;
}

/**
 * Choosing a card or Maya account for auto renew: card details as typed (checked here, tokenized by
 * PayMongo in the browser -- they never reach our servers), or Maya, approved in the Maya app.
 */
export function PaymentMethodModal({
  open,
  title,
  intro,
  okText,
  busy,
  error,
  onCancel,
  onSubmit,
}: PaymentMethodModalProps) {
  const [method, setMethod] = useState<AutoRenewPaymentMethod>("card");
  const [form] = Form.useForm<CardFormValues>();

  const submit = async () => {
    if (method === "maya") {
      onSubmit(method);
      return;
    }
    const values = await form.validateFields();
    const expiry = parseExpiry(values.expiry);
    if (!expiry) {
      form.setFields([
        { name: "expiry", errors: [AUTO_RENEW_LABEL.INVALID_CARD] },
      ]);
      return;
    }
    onSubmit(method, {
      name: values.name.trim(),
      cardNumber: values.cardNumber,
      expMonth: expiry.month,
      expYear: expiry.year,
      cvc: values.cvc.trim(),
    });
  };

  return (
    <Modal
      open={open}
      title={title}
      onCancel={onCancel}
      okText={okText}
      onOk={submit}
      confirmLoading={busy}
      destroyOnHidden
    >
      <div className="flex flex-col gap-4">
        <p className="m-0">{intro}</p>

        <div className="flex flex-col gap-1">
          <span className="text-sm">{AUTO_RENEW_LABEL.METHOD}</span>
          <Radio.Group
            value={method}
            onChange={(event) => setMethod(event.target.value)}
            optionType="button"
            options={[
              { value: "card", label: AUTO_RENEW_LABEL.METHOD_CARD },
              { value: "maya", label: AUTO_RENEW_LABEL.METHOD_MAYA },
            ]}
          />
        </div>

        {method === "card" ? (
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item
              name="name"
              label={AUTO_RENEW_LABEL.CARD_NAME}
              rules={[{ required: true, whitespace: true }]}
            >
              <Input autoComplete="cc-name" />
            </Form.Item>
            <Form.Item
              name="cardNumber"
              label={AUTO_RENEW_LABEL.CARD_NUMBER}
              normalize={formatCardNumber}
              rules={[
                {
                  required: true,
                  pattern: /^[\d ]{12,23}$/,
                  message: AUTO_RENEW_LABEL.INVALID_CARD,
                },
              ]}
            >
              <Input inputMode="numeric" autoComplete="cc-number" />
            </Form.Item>
            <div className="flex gap-3">
              <Form.Item
                className="flex-1"
                name="expiry"
                label={AUTO_RENEW_LABEL.CARD_EXPIRY}
                rules={[{ required: true }]}
              >
                <Input placeholder="MM/YY" autoComplete="cc-exp" />
              </Form.Item>
              <Form.Item
                className="w-28"
                name="cvc"
                label={AUTO_RENEW_LABEL.CARD_CVC}
                rules={[{ required: true, pattern: /^\d{3,4}$/ }]}
              >
                <Input
                  className="[-webkit-text-security:disc]"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                />
              </Form.Item>
            </div>
            <p className="m-0 text-xs text-(--ant-color-text-secondary)">
              {AUTO_RENEW_LABEL.CARD_SAFE}
            </p>
          </Form>
        ) : (
          <p className="m-0 text-sm text-(--ant-color-text-secondary)">
            {AUTO_RENEW_LABEL.MAYA_HINT}
          </p>
        )}

        {!!error && <Alert type="error" showIcon message={errorText(error)} />}
      </div>
    </Modal>
  );
}
