import { useEffect, type ReactNode } from "react";
import { Form, Input, Modal, Select } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import {
  ORG_UNIT_LABEL,
  type OrgUnitKindConfig,
} from "../../constants/org-unit-kinds.const";
import {
  orgUnitFormSchema,
  type OrgUnitFormValues,
} from "../../models/forms/org-unit-form.schema";
import type { OrgUnit, OrgUnitInput } from "../../models/api/org-unit.model";
import { useOrgUnits, useSaveOrgUnit } from "../../hooks/use-org-unit-queries";
import { orgUnitKind } from "../../constants/org-unit-kinds.const";

interface Props {
  config: OrgUnitKindConfig;
  /** The unit being edited; undefined adds a new one. */
  unit?: OrgUnit;
  open: boolean;
  onClose: () => void;
}

const toValues = (unit?: OrgUnit): OrgUnitFormValues => ({
  code: unit?.code ?? "",
  name: unit?.name ?? "",
  shortName: unit?.shortName ?? "",
  address: unit?.address ?? "",
  contact: unit?.contact ?? "",
  email: unit?.email ?? "",
  parentId: unit?.parentId ?? "",
});

// Blank text is sent as null so the server clears it.
const blankToNull = (value?: string) =>
  value && value.trim() ? value.trim() : null;

/** Adds or edits one organization unit; the fields shown follow the kind. */
export function OrgUnitFormModal({ config, unit, open, onClose }: Props) {
  const parentSlug = config.parent && orgUnitKind(config.parent.kind).slug;
  const { data: parents = [] } = useOrgUnits(parentSlug);
  const { mutateAsync: save, isPending } = useSaveOrgUnit(config.slug);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrgUnitFormValues>({ resolver: zodResolver(orgUnitFormSchema) });

  useEffect(() => {
    if (open) reset(toValues(unit));
  }, [open, unit, reset]);

  // A department can't sit under itself (deeper loops are refused by the server).
  const parentOptions = parents
    .filter((p) => p.id !== unit?.id)
    .map((p) => ({ label: `${p.code} — ${p.name}`, value: p.id }));

  const onSubmit = async (values: OrgUnitFormValues) => {
    const data: OrgUnitInput = {
      code: values.code.trim(),
      name: values.name.trim(),
      shortName: blankToNull(values.shortName),
      address: blankToNull(values.address),
      contact: blankToNull(values.contact),
      email: blankToNull(values.email),
      parentId: values.parentId || null,
    };
    try {
      await save({ id: unit?.id, data });
      getNotify().success({
        message: ORG_UNIT_LABEL.SAVED,
        placement: "topRight",
      });
      onClose();
    } catch (err) {
      getNotify().error({
        message: ORG_UNIT_LABEL.SAVE_FAILED,
        description: apiErrorMessage(err, ORG_UNIT_LABEL.TRY_AGAIN),
        placement: "topRight",
      });
    }
  };

  const text = (
    name: keyof Omit<OrgUnitFormValues, "parentId">,
    label: string,
    options: { required?: boolean; area?: boolean } = {},
  ): ReactNode => (
    <Form.Item
      label={label}
      required={options.required}
      validateStatus={errors[name] ? "error" : ""}
      help={errors[name]?.message}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) =>
          options.area ? (
            <Input.TextArea {...field} value={field.value ?? ""} rows={3} />
          ) : (
            <Input {...field} value={field.value ?? ""} />
          )
        }
      />
    </Form.Item>
  );

  return (
    <Modal
      open={open}
      title={`${unit ? ORG_UNIT_LABEL.EDIT : ORG_UNIT_LABEL.ADD} ${config.singular}`}
      okText={ORG_UNIT_LABEL.SAVE}
      cancelText={ORG_UNIT_LABEL.CANCEL}
      confirmLoading={isPending}
      onOk={handleSubmit(onSubmit)}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        {text("code", ORG_UNIT_LABEL.CODE, { required: true })}
        {text("name", ORG_UNIT_LABEL.NAME, { required: true })}
        {config.hasBranchContacts &&
          text("shortName", ORG_UNIT_LABEL.SHORT_NAME)}
        {config.parent && (
          <Form.Item label={config.parent.label}>
            <Controller
              name="parentId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onChange={(value) => field.onChange(value ?? "")}
                  options={parentOptions}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder={ORG_UNIT_LABEL.NONE}
                />
              )}
            />
          </Form.Item>
        )}
        {config.hasAddress &&
          text("address", ORG_UNIT_LABEL.ADDRESS, { area: true })}
        {config.hasBranchContacts && text("contact", ORG_UNIT_LABEL.CONTACT)}
        {config.hasBranchContacts && text("email", ORG_UNIT_LABEL.EMAIL)}
      </Form>
    </Modal>
  );
}
