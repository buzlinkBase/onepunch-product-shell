import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Checkbox, Form, Input, Modal } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import {
  recordKind,
  type RecordField,
  type RecordKindConfig,
  type RecordSlug,
} from "../../constants/record-kinds.const";
import { codeKeptBy, RECORD_LABEL } from "../../constants/label.const";
import type { MasterRecord } from "../../models/api/master-record.model";
import {
  recordFormSchema,
  toFormValues,
  toInput,
  type RecordFormValues,
} from "../../models/forms/record-form.schema";
import { useSaveMasterRecord } from "../../hooks/use-master-record-queries";
import { RecordSelect } from "../record-select/record-select";

interface Props {
  config: RecordKindConfig;
  /** The record being edited; undefined adds a new one. */
  record?: MasterRecord;
  open: boolean;
  onClose: () => void;
  /** The record just saved, for a field that asked for a new one. */
  onSaved?: (id: string) => void;
}

type TextField = Exclude<keyof RecordFormValues, "isActive">;

const TEXT_LABELS = {
  contactPerson: RECORD_LABEL.CONTACT_PERSON,
  email: RECORD_LABEL.EMAIL,
  phone: RECORD_LABEL.PHONE,
  address: RECORD_LABEL.ADDRESS,
  tin: RECORD_LABEL.TIN,
  description: RECORD_LABEL.DESCRIPTION,
  barcode: RECORD_LABEL.BARCODE,
  brand: RECORD_LABEL.BRAND,
  model: RECORD_LABEL.MODEL,
} as const;

const LONG_FIELDS: ReadonlySet<RecordField> = new Set([
  "address",
  "description",
]);

/** Adds or edits one shared record's basic fields. */
export function RecordFormModal({
  config,
  record,
  open,
  onClose,
  onSaved,
}: Props) {
  const isNew = !record;
  // The field a new category or unit is being added for.
  const [adding, setAdding] = useState<{
    slug: RecordSlug;
    field: "parentId" | "unitId";
  } | null>(null);
  const { mutateAsync: save, isPending } = useSaveMasterRecord(config.slug);
  const schema = useMemo(
    () => recordFormSchema(config, isNew),
    [config, isNew],
  );
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RecordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(),
  });

  useEffect(() => {
    if (open) reset(toFormValues(record));
  }, [open, record, reset]);

  const onSubmit = async (values: RecordFormValues) => {
    try {
      const saved = await save({ id: record?.id, data: toInput(values) });
      onSaved?.(saved.id);
      getNotify().success({ message: RECORD_LABEL.SAVED });
      onClose();
    } catch (err) {
      getNotify().error({
        message: RECORD_LABEL.SAVE_FAILED,
        description: apiErrorMessage(err, RECORD_LABEL.TRY_AGAIN),
      });
    }
  };

  const item = (
    name: TextField,
    label: string,
    input: (field: {
      value: string;
      onChange: (value: string) => void;
    }) => ReactNode,
    options: { required?: boolean; hint?: string; wide?: boolean } = {},
  ) => (
    <Form.Item
      key={name}
      label={label}
      htmlFor={`record-${name}`}
      required={options.required}
      validateStatus={errors[name] ? "error" : ""}
      help={errors[name]?.message}
      extra={options.hint}
      className={options.wide ? "sm:col-span-2" : undefined}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => <>{input(field)}</>}
      />
    </Form.Item>
  );

  const field = (name: RecordField) => {
    if (name === "parentId")
      return item(
        name,
        config.slug === "item"
          ? RECORD_LABEL.CATEGORY
          : RECORD_LABEL.PARENT_CATEGORY,
        (f) => (
          <RecordSelect
            id="record-parentId"
            slug="item-category"
            excludeId={record?.id}
            onAddNew={() =>
              setAdding({ slug: "item-category", field: "parentId" })
            }
            {...f}
          />
        ),
      );
    if (name === "unitId")
      return item(
        name,
        RECORD_LABEL.UNIT,
        (f) => (
          <RecordSelect
            id="record-unitId"
            slug="unit"
            disabled={!isNew}
            onAddNew={() => setAdding({ slug: "unit", field: "unitId" })}
            {...f}
          />
        ),
        {
          required: true,
          hint: isNew ? undefined : RECORD_LABEL.UNIT_LOCKED,
        },
      );
    const wide = LONG_FIELDS.has(name);
    return item(
      name,
      TEXT_LABELS[name],
      (f) =>
        wide ? (
          <Input.TextArea
            id={`record-${name}`}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
            autoSize={{ minRows: 2, maxRows: 5 }}
          />
        ) : (
          <Input
            id={`record-${name}`}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
          />
        ),
      { wide },
    );
  };

  return (
    // This can open over another form: its Enter key must not submit that one too.
    <div className="contents" onSubmit={(e) => e.stopPropagation()}>
      <Modal
        open={open}
        title={`${isNew ? RECORD_LABEL.ADD : RECORD_LABEL.EDIT} ${config.singular}`}
        okText={RECORD_LABEL.SAVE}
        cancelText={RECORD_LABEL.CANCEL}
        confirmLoading={isPending}
        onOk={handleSubmit(onSubmit)}
        onCancel={onClose}
        destroyOnHidden
      >
        <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            {item(
              "code",
              RECORD_LABEL.CODE,
              (f) => (
                <Input
                  id="record-code"
                  value={f.value}
                  disabled={Boolean(config.keptBy)}
                  onChange={(e) => f.onChange(e.target.value)}
                />
              ),
              {
                required: !config.codeOptional && !config.keptBy,
                hint: config.keptBy && codeKeptBy(config.keptBy),
              },
            )}
            {item(
              "name",
              RECORD_LABEL.NAME,
              (f) => (
                <Input
                  id="record-name"
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                />
              ),
              { required: true },
            )}
            {config.fields.map(field)}
          </div>
          {!isNew && !config.keptBy && (
            <Form.Item extra={RECORD_LABEL.INACTIVE_HINT}>
              <Controller
                name="isActive"
                control={control}
                render={({ field: active }) => (
                  <Checkbox
                    checked={active.value}
                    onChange={(e) => active.onChange(e.target.checked)}
                  >
                    {RECORD_LABEL.ACTIVE}
                  </Checkbox>
                )}
              />
            </Form.Item>
          )}
        </Form>
        {adding && (
          <RecordFormModal
            config={recordKind(adding.slug)}
            open
            onClose={() => setAdding(null)}
            onSaved={(id) => setValue(adding.field, id, { shouldDirty: true })}
          />
        )}
      </Modal>
    </div>
  );
}
