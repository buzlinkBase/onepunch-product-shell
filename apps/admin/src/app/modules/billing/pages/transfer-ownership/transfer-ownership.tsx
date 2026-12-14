import { useMemo } from "react";
import {
  Alert,
  Card,
  Checkbox,
  Form,
  Input,
  Select,
  Skeleton,
  notification,
} from "antd";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@onepunch/ui/components/button/button";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { OWNERSHIP_LABEL } from "../../constants/ownership-label.const";
import {
  useCancelOwnershipTransfer,
  useOwnershipTransfer,
  useRequestOwnershipTransfer,
} from "../../hooks/use-ownership-queries";
import {
  ownershipTransferFormSchema,
  type OwnershipTransferFormValues,
} from "../../models/forms/ownership-transfer-form.schema";
import type {
  OwnershipCandidateResponse,
  OwnershipTransferResponse,
} from "../../models/api/response/ownership-response.model";
import {
  candidateLabel,
  candidateSearchText,
  isOwnEmail,
  joinCompanies,
} from "../../utils/ownership";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";

interface CandidateOption {
  value: string;
  label: string;
  search: string;
  companies: string;
}

const toOption = (candidate: OwnershipCandidateResponse): CandidateOption => ({
  value: candidate.userId,
  label: candidateLabel(candidate),
  search: candidateSearchText(candidate),
  companies: joinCompanies(candidate.companies),
});

const filterCandidate = (input: string, option?: CandidateOption) =>
  (option?.search ?? "").includes(input.trim().toLowerCase());

const renderCandidate = (option: { data: CandidateOption }) => (
  <div className="flex flex-col">
    <span>{option.data.label}</span>
    <span className="text-xs text-(--ant-color-text-secondary)">
      {option.data.companies}
    </span>
  </div>
);

function PendingOffer({
  offer,
  withdrawing,
  onWithdraw,
}: {
  offer: OwnershipTransferResponse;
  withdrawing: boolean;
  onWithdraw: () => void;
}) {
  return (
    <Alert
      type="info"
      showIcon
      message={OWNERSHIP_LABEL.PENDING_TITLE.replace(
        "{name}",
        offer.toName || offer.toEmail,
      )}
      description={OWNERSHIP_LABEL.PENDING_TEXT.replace(
        "{email}",
        offer.toEmail,
      ).replace("{date}", formatManilaDate(offer.expiresAtUtc))}
      action={
        <Button loading={withdrawing} onClick={onWithdraw}>
          {OWNERSHIP_LABEL.WITHDRAW}
        </Button>
      }
    />
  );
}

/** Billing > Transfer ownership: the owner offers the whole account to another user, who accepts by email. */
export default function TransferOwnership() {
  const navigate = useNavigate();
  const user = useAuthUser();
  const isOwner = !!user?.roles?.includes("Owner");
  const { data, isLoading } = useOwnershipTransfer(isOwner);
  const request = useRequestOwnershipTransfer();
  const cancel = useCancelOwnershipTransfer();

  const form = useForm<OwnershipTransferFormValues>({
    resolver: zodResolver(ownershipTransferFormSchema),
    defaultValues: { toUserId: "", confirmEmail: "", understood: false },
  });

  const options = useMemo(
    () => (data?.candidates ?? []).map(toOption),
    [data?.candidates],
  );

  if (!isOwner) {
    return (
      <div className="content-page">
        <Alert type="info" showIcon message={OWNERSHIP_LABEL.OWNERS_ONLY} />
      </div>
    );
  }

  const pending = data?.request ?? null;

  const submit = form.handleSubmit(async (values) => {
    if (!isOwnEmail(values.confirmEmail, user?.email)) {
      form.setError("confirmEmail", {
        message: OWNERSHIP_LABEL.EMAIL_MISMATCH,
      });
      return;
    }
    try {
      await request.mutateAsync({
        toUserId: values.toUserId,
        confirmEmail: values.confirmEmail.trim(),
      });
      notification.success({
        message: OWNERSHIP_LABEL.REQUESTED,
        placement: "topRight",
      });
      form.reset();
    } catch {
      // The server's reason is already shown by the HTTP client; keep the form as typed.
    }
  });

  const withdraw = async () => {
    try {
      await cancel.mutateAsync();
      notification.success({
        message: OWNERSHIP_LABEL.WITHDRAWN,
        placement: "topRight",
      });
    } catch {
      // Shown by the HTTP client.
    }
  };

  const offerForm =
    options.length === 0 ? (
      <Alert type="info" showIcon message={OWNERSHIP_LABEL.NO_CANDIDATES} />
    ) : (
      <Form layout="vertical" requiredMark={false} className="max-w-xl">
        <Controller
          name="toUserId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Form.Item
              label={OWNERSHIP_LABEL.NEW_OWNER}
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
            >
              <Select<string, CandidateOption>
                value={field.value || undefined}
                onChange={(value) => field.onChange(value ?? "")}
                onBlur={field.onBlur}
                options={options}
                placeholder={OWNERSHIP_LABEL.NEW_OWNER_PLACEHOLDER}
                showSearch={{ filterOption: filterCandidate }}
                optionRender={renderCandidate}
                allowClear
              />
            </Form.Item>
          )}
        />
        <Controller
          name="confirmEmail"
          control={form.control}
          render={({ field, fieldState }) => (
            <Form.Item
              label={`${OWNERSHIP_LABEL.CONFIRM_EMAIL} (${user?.email ?? ""})`}
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
            >
              <Input {...field} autoComplete="off" />
            </Form.Item>
          )}
        />
        <Controller
          name="understood"
          control={form.control}
          render={({ field, fieldState }) => (
            <Form.Item
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
            >
              <Checkbox
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              >
                {OWNERSHIP_LABEL.UNDERSTOOD}
              </Checkbox>
            </Form.Item>
          )}
        />
        <Button
          type="primary"
          loading={request.isPending}
          onClick={() => void submit()}
        >
          {OWNERSHIP_LABEL.SUBMIT}
        </Button>
      </Form>
    );

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>
            <PageTitle info={OWNERSHIP_LABEL.PAGE_SUBTITLE}>
              {OWNERSHIP_LABEL.PAGE_TITLE}
            </PageTitle>
          </div>
          <Button onClick={() => navigate({ to: "/billing" })}>
            {OWNERSHIP_LABEL.BACK}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <div className="flex flex-col gap-4">
          {pending && (
            <PendingOffer
              offer={pending}
              withdrawing={cancel.isPending}
              onWithdraw={() => void withdraw()}
            />
          )}
          <Card title={OWNERSHIP_LABEL.WHAT_MOVES_TITLE}>
            <ul className="m-0 list-disc space-y-2 pl-5 text-sm text-(--ant-color-text-secondary)">
              {OWNERSHIP_LABEL.WHAT_MOVES.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Card>
          {!pending && (
            <Card title={OWNERSHIP_LABEL.CHOOSE_TITLE}>{offerForm}</Card>
          )}
        </div>
      )}
    </div>
  );
}
