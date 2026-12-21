import { useEffect, type ReactNode } from "react";
import { Checkbox, DatePicker, Form, Input, Modal, Select } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import { useHasHris } from "@/app/products/hris/use-has-hris";
import { useOrgUnits } from "@/app/modules/organization/hooks/use-org-unit-queries";
import { EMPLOYEE_LABEL } from "../../constants/label.const";
import {
  employeeFormSchema,
  type EmployeeFormValues,
} from "../../models/forms/employee-form.schema";
import type { Employee, EmployeeInput } from "../../models/api/employee.model";
import { useSaveEmployee } from "../../hooks/use-employee-queries";

interface Props {
  /** The employee being edited; undefined adds a new one. */
  employee?: Employee;
  open: boolean;
  onClose: () => void;
}

type TextField =
  | "employeeNo"
  | "firstName"
  | "middleName"
  | "lastName"
  | "suffix"
  | "email"
  | "mobile";
type UnitField = "branchId" | "departmentId" | "positionId";

const toValues = (employee?: Employee): EmployeeFormValues => ({
  employeeNo: employee?.employeeNo ?? "",
  firstName: employee?.firstName ?? "",
  middleName: employee?.middleName ?? "",
  lastName: employee?.lastName ?? "",
  suffix: employee?.suffix ?? "",
  email: employee?.email ?? "",
  mobile: employee?.mobile ?? "",
  branchId: employee?.branchId ?? "",
  departmentId: employee?.departmentId ?? "",
  positionId: employee?.positionId ?? "",
  hireDate: employee?.hireDate ?? "",
  isSeparated: employee?.isSeparated ?? false,
});

// Blank text is sent as null so the server clears it.
const blankToNull = (value?: string) =>
  value && value.trim() ? value.trim() : null;

/** Adds or edits one employee's basic record. */
export function EmployeeFormModal({ employee, open, onClose }: Props) {
  const branches = useOrgUnits("branch", open);
  const departments = useOrgUnits("department", open);
  const positions = useOrgUnits("position", open);
  const { mutateAsync: save, isPending } = useSaveEmployee();
  const hasHris = useHasHris();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
  });

  useEffect(() => {
    if (open) reset(toValues(employee));
  }, [open, employee, reset]);

  const onSubmit = async (values: EmployeeFormValues) => {
    const data: EmployeeInput = {
      employeeNo: blankToNull(values.employeeNo),
      firstName: values.firstName.trim(),
      middleName: blankToNull(values.middleName),
      lastName: values.lastName.trim(),
      suffix: blankToNull(values.suffix),
      email: blankToNull(values.email),
      mobile: blankToNull(values.mobile),
      branchId: values.branchId || null,
      departmentId: values.departmentId || null,
      positionId: values.positionId || null,
      hireDate: values.hireDate || null,
      isSeparated: values.isSeparated,
    };
    try {
      await save({ id: employee?.id, data });
      getNotify().success({ message: EMPLOYEE_LABEL.SAVED });
      onClose();
    } catch (err) {
      getNotify().error({
        message: EMPLOYEE_LABEL.SAVE_FAILED,
        description: apiErrorMessage(err, EMPLOYEE_LABEL.TRY_AGAIN),
      });
    }
  };

  const text = (
    name: TextField,
    label: string,
    required = false,
  ): ReactNode => (
    <Form.Item
      label={label}
      required={required}
      validateStatus={errors[name] ? "error" : ""}
      help={errors[name]?.message}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => <Input {...field} value={field.value ?? ""} />}
      />
    </Form.Item>
  );

  const unit = (
    name: UnitField,
    label: string,
    { data: units = [], isFetching }: ReturnType<typeof useOrgUnits>,
  ): ReactNode => (
    <Form.Item label={label}>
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
            loading={isFetching}
            // A unit not in the list (still loading, or it failed) never shows as its raw id.
            labelRender={({ label }) => label ?? EMPLOYEE_LABEL.UNIT_NOT_LOADED}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={EMPLOYEE_LABEL.NONE}
          />
        )}
      />
    </Form.Item>
  );

  return (
    <Modal
      open={open}
      title={employee ? EMPLOYEE_LABEL.EDIT : EMPLOYEE_LABEL.ADD}
      okText={EMPLOYEE_LABEL.SAVE}
      cancelText={EMPLOYEE_LABEL.CANCEL}
      confirmLoading={isPending}
      onOk={handleSubmit(onSubmit)}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          {text("firstName", EMPLOYEE_LABEL.FIRST_NAME, true)}
          {text("lastName", EMPLOYEE_LABEL.LAST_NAME, true)}
          {text("middleName", EMPLOYEE_LABEL.MIDDLE_NAME)}
          {text("suffix", EMPLOYEE_LABEL.SUFFIX)}
          {text("employeeNo", EMPLOYEE_LABEL.EMPLOYEE_NO)}
          {text("email", EMPLOYEE_LABEL.EMAIL)}
          {text("mobile", EMPLOYEE_LABEL.MOBILE)}
          {unit("branchId", EMPLOYEE_LABEL.BRANCH, branches)}
          {unit("departmentId", EMPLOYEE_LABEL.DEPARTMENT, departments)}
          {unit("positionId", EMPLOYEE_LABEL.POSITION, positions)}
          <Form.Item label={EMPLOYEE_LABEL.HIRE_DATE}>
            <Controller
              name="hireDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  className="w-full"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) =>
                    field.onChange(date ? date.format("YYYY-MM-DD") : "")
                  }
                />
              )}
            />
          </Form.Item>
        </div>
        {employee && (
          <Form.Item
            extra={
              hasHris
                ? EMPLOYEE_LABEL.STATUS_IN_HRIS
                : EMPLOYEE_LABEL.SEPARATED_HINT
            }
          >
            <Controller
              name="isSeparated"
              control={control}
              render={({ field }) => (
                <Checkbox
                  disabled={hasHris}
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                >
                  {EMPLOYEE_LABEL.SEPARATED}
                </Checkbox>
              )}
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
