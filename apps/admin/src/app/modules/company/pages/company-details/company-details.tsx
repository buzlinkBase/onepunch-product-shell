import { useEffect, type ReactNode } from "react";
import { Alert, Card, DatePicker, Form, Input, Select, Space } from "antd";
import { SaveOutlined, UndoOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { apiErrorMessage } from "@onepunch/core/http/api-error";
import { getNotify } from "@onepunch/core/utils/notify";
import { Button } from "@onepunch/ui/components/button/button";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { CompanyClassificationFields } from "@/shared/components/company-classification-fields/company-classification-fields";
import { useUnsavedChangesGuard } from "@/shared/hooks/use-unsaved-changes-guard";
import {
  COUNTRY_OPTIONS,
  CURRENCY_OPTIONS,
  TIME_ZONE_OPTIONS,
} from "@/app/modules/setup/company-policy/constants/label.const";
import { COMPANY_LABEL } from "../../constants/label.const";
import {
  companyDetailsFormSchema,
  type CompanyDetailsFormValues,
} from "../../models/forms/company-details-form.schema";
import { toFormValues, toRequest } from "../../utils/company-details-form.util";
import {
  useCompanyDetails,
  useUpdateCompanyDetails,
} from "@onepunch/core/company/use-company-details";
import { CompanyBrandField } from "@onepunch/ui/components/company-brand-field/company-brand-field";

type TextField = Exclude<
  keyof CompanyDetailsFormValues,
  | "registrationDate"
  | "businessPermitExpiry"
  | "country"
  | "timeZone"
  | "currency"
  | "industryCode"
  | "subIndustryCode"
  | "businessType"
  | "companySize"
  | "primaryColor"
>;

type DateField = "registrationDate" | "businessPermitExpiry";
type SelectField = "country" | "timeZone" | "currency";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card size="small" title={title}>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

export default function CompanyDetailsPage() {
  useAuthUser();
  // Same audience as the server: any member with a role beyond the employee portal.
  const readOnly = authStorage.isEmployeeOnly();
  const { data, isLoading, error } = useCompanyDetails();
  const { mutateAsync: save, isPending: saving } = useUpdateCompanyDetails();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty, isSubmitted },
  } = useForm<CompanyDetailsFormValues>({
    resolver: zodResolver(companyDetailsFormSchema),
  });

  useEffect(() => {
    if (data) reset(toFormValues(data));
  }, [data, reset]);

  useUnsavedChangesGuard(isDirty && !readOnly);

  const [industryCode, subIndustryCode, businessType, companySize] = useWatch({
    control,
    name: ["industryCode", "subIndustryCode", "businessType", "companySize"],
  });

  const onSubmit = async (values: CompanyDetailsFormValues) => {
    try {
      const saved = await save(toRequest(values));
      reset(toFormValues(saved));
      getNotify().success({
        message: COMPANY_LABEL.SAVED,
        description: COMPANY_LABEL.SAVED_DESCRIPTION,
        placement: "topRight",
      });
    } catch (err) {
      getNotify().error({
        message: COMPANY_LABEL.SAVE_FAILED,
        description: apiErrorMessage(err, COMPANY_LABEL.SAVE_FAILED_RETRY),
        placement: "topRight",
      });
    }
  };

  const text = (
    name: TextField,
    label: string,
    options: { required?: boolean; help?: string; wide?: boolean } = {},
  ) => (
    <Form.Item
      label={label}
      required={options.required}
      tooltip={options.help}
      validateStatus={errors[name] ? "error" : ""}
      help={errors[name]?.message}
      className={options.wide ? "sm:col-span-2" : undefined}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => <Input {...field} value={field.value ?? ""} />}
      />
    </Form.Item>
  );

  const date = (name: DateField, label: string) => (
    <Form.Item label={label}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <DatePicker
            className="w-full"
            value={field.value ? dayjs(field.value) : null}
            onChange={(value) =>
              field.onChange(value ? value.format("YYYY-MM-DD") : "")
            }
          />
        )}
      />
    </Form.Item>
  );

  const select = (
    name: SelectField,
    label: string,
    options: { label: string; value: string }[],
  ) => (
    <Form.Item label={label}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select
            {...field}
            value={field.value || undefined}
            options={options}
            showSearch
            optionFilterProp="label"
          />
        )}
      />
    </Form.Item>
  );

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <PageTitle info={COMPANY_LABEL.INFO}>{COMPANY_LABEL.TITLE}</PageTitle>
          {!readOnly && (
            <Space>
              <Button
                icon={<UndoOutlined />}
                disabled={!isDirty || saving}
                onClick={() => data && reset(toFormValues(data))}
              >
                {COMPANY_LABEL.RESET}
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                loading={saving}
                disabled={!isDirty}
                onClick={handleSubmit(onSubmit)}
              >
                {COMPANY_LABEL.SAVE}
              </Button>
            </Space>
          )}
        </div>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message={apiErrorMessage(error, COMPANY_LABEL.LOAD_FAILED)}
        />
      ) : (
        <Form
          layout="vertical"
          disabled={readOnly || isLoading}
          onFinish={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          {readOnly && (
            <Alert type="info" showIcon message={COMPANY_LABEL.READ_ONLY} />
          )}

          <Section title={COMPANY_LABEL.SECTION_PROFILE}>
            {text("name", COMPANY_LABEL.NAME, { required: true })}
            {text("shortName", COMPANY_LABEL.SHORT_NAME, {
              help: COMPANY_LABEL.SHORT_NAME_HELP,
            })}
            {text("registeredName", COMPANY_LABEL.REGISTERED_NAME)}
            {text("email", COMPANY_LABEL.EMAIL)}
            {text("phone", COMPANY_LABEL.PHONE)}
            {text("secondaryPhone", COMPANY_LABEL.SECONDARY_PHONE)}
            {text("website", COMPANY_LABEL.WEBSITE, { wide: true })}
          </Section>

          <Section title={COMPANY_LABEL.SECTION_ADDRESS}>
            {text("address", COMPANY_LABEL.ADDRESS, { wide: true })}
            {text("barangay", COMPANY_LABEL.BARANGAY)}
            {text("city", COMPANY_LABEL.CITY)}
            {text("province", COMPANY_LABEL.PROVINCE)}
            {text("zipCode", COMPANY_LABEL.ZIP_CODE)}
            {select("country", COMPANY_LABEL.COUNTRY, COUNTRY_OPTIONS)}
          </Section>

          <Section title={COMPANY_LABEL.SECTION_REGISTRATION}>
            {text("tin", COMPANY_LABEL.TIN)}
            {text("tinBranchCode", COMPANY_LABEL.TIN_BRANCH_CODE)}
            {text("rdoCode", COMPANY_LABEL.RDO_CODE)}
            {text("secDtiNumber", COMPANY_LABEL.SEC_DTI)}
            {date("registrationDate", COMPANY_LABEL.REGISTRATION_DATE)}
            {text("businessPermitNo", COMPANY_LABEL.BUSINESS_PERMIT)}
            {date("businessPermitExpiry", COMPANY_LABEL.BUSINESS_PERMIT_EXPIRY)}
          </Section>

          <Section title={COMPANY_LABEL.SECTION_CLASSIFICATION}>
            <CompanyClassificationFields
              value={{
                industryCode,
                subIndustryCode,
                businessType,
                companySize,
              }}
              onChange={(next) => {
                const options = {
                  shouldDirty: true,
                  shouldValidate: isSubmitted,
                };
                setValue("industryCode", next.industryCode ?? "", options);
                setValue(
                  "subIndustryCode",
                  next.subIndustryCode ?? "",
                  options,
                );
                setValue("businessType", next.businessType ?? "", options);
                setValue("companySize", next.companySize ?? "", options);
              }}
              disabled={readOnly}
              required
              errors={{
                industryCode: errors.industryCode?.message,
                subIndustryCode: errors.subIndustryCode?.message,
              }}
            />
          </Section>

          <Section title={COMPANY_LABEL.SECTION_BRANDING}>
            <Form.Item
              label={COMPANY_LABEL.BRAND_COLOR}
              tooltip={COMPANY_LABEL.BRAND_COLOR_HELP}
              validateStatus={errors.primaryColor ? "error" : ""}
              help={errors.primaryColor?.message}
            >
              <Controller
                name="primaryColor"
                control={control}
                render={({ field }) => (
                  <CompanyBrandField
                    value={field.value}
                    onChange={field.onChange}
                    savedColor={data?.primaryColor}
                    disabled={readOnly}
                  />
                )}
              />
            </Form.Item>
          </Section>

          <Section title={COMPANY_LABEL.SECTION_REGIONAL}>
            {select("timeZone", COMPANY_LABEL.TIME_ZONE, TIME_ZONE_OPTIONS)}
            {select("currency", COMPANY_LABEL.CURRENCY, CURRENCY_OPTIONS)}
          </Section>
        </Form>
      )}
    </div>
  );
}
