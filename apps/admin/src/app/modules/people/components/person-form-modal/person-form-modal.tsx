import { useEffect } from "react";
import { Form, Input, Modal, Select, Switch } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import type { Person, PersonInput } from "@onepunch/core/people/person.model";
import { useSavePerson } from "@onepunch/core/people/use-people";
import { useOrgUnits } from "../../../organization/hooks/use-org-unit-queries";
import { PEOPLE_LABEL } from "../../constants/label.const";
import {
  personFormSchema,
  type PersonFormValues,
} from "../../models/forms/person-form.schema";

interface Props {
  /** The person being edited; undefined adds a new one. */
  person?: Person;
  open: boolean;
  onClose: () => void;
}

const toValues = (person?: Person): PersonFormValues => ({
  employeeNumber: person?.employeeNumber ?? "",
  firstName: person?.firstName ?? "",
  middleName: person?.middleName ?? "",
  lastName: person?.lastName ?? "",
  email: person?.email ?? "",
  branchId: person?.branchId ?? "",
  departmentId: person?.departmentId ?? "",
  positionId: person?.positionId ?? "",
  isActive: person?.isActive ?? true,
});

const TEXT_FIELDS = [
  ["employeeNumber", PEOPLE_LABEL.EMPLOYEE_NUMBER, true],
  ["firstName", PEOPLE_LABEL.FIRST_NAME, true],
  ["middleName", PEOPLE_LABEL.MIDDLE_NAME, false],
  ["lastName", PEOPLE_LABEL.LAST_NAME, true],
  ["email", PEOPLE_LABEL.EMAIL, false],
] as const;

/** Adds or edits one person's basic details. */
export function PersonFormModal({ person, open, onClose }: Props) {
  const { data: branches = [] } = useOrgUnits("branch");
  const { data: departments = [] } = useOrgUnits("department");
  const { data: positions = [] } = useOrgUnits("position");
  const { mutateAsync: save, isPending } = useSavePerson();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PersonFormValues>({ resolver: zodResolver(personFormSchema) });

  useEffect(() => {
    if (open) reset(toValues(person));
  }, [open, person, reset]);

  const unitFields = [
    ["branchId", PEOPLE_LABEL.BRANCH, branches],
    ["departmentId", PEOPLE_LABEL.DEPARTMENT, departments],
    ["positionId", PEOPLE_LABEL.POSITION, positions],
  ] as const;

  const onSubmit = async (values: PersonFormValues) => {
    const data: PersonInput = {
      employeeNumber: values.employeeNumber,
      firstName: values.firstName,
      middleName: values.middleName || null,
      lastName: values.lastName,
      email: values.email || null,
      branchId: values.branchId || null,
      departmentId: values.departmentId || null,
      positionId: values.positionId || null,
      isActive: values.isActive,
    };
    try {
      await save({ id: person?.id, data });
      getNotify().success({
        message: PEOPLE_LABEL.SAVED,
        placement: "topRight",
      });
      onClose();
    } catch (err) {
      getNotify().error({
        message: PEOPLE_LABEL.SAVE_FAILED,
        description: apiErrorMessage(err, PEOPLE_LABEL.TRY_AGAIN),
        placement: "topRight",
      });
    }
  };

  return (
    <Modal
      open={open}
      title={person ? PEOPLE_LABEL.EDIT : PEOPLE_LABEL.ADD}
      okText={PEOPLE_LABEL.SAVE}
      cancelText={PEOPLE_LABEL.CANCEL}
      confirmLoading={isPending}
      onOk={handleSubmit(onSubmit)}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        {TEXT_FIELDS.map(([name, label, required]) => (
          <Form.Item
            key={name}
            label={label}
            required={required}
            validateStatus={errors[name] ? "error" : ""}
            help={errors[name]?.message}
          >
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} />
              )}
            />
          </Form.Item>
        ))}
        {unitFields.map(([name, label, units]) => (
          <Form.Item key={name} label={label}>
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onChange={(value) => field.onChange(value ?? "")}
                  options={units.map((u) => ({
                    label: `${u.code} — ${u.name}`,
                    value: u.id,
                  }))}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder={PEOPLE_LABEL.NONE}
                />
              )}
            />
          </Form.Item>
        ))}
        <Form.Item label={PEOPLE_LABEL.ACTIVE}>
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onChange={field.onChange} />
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
