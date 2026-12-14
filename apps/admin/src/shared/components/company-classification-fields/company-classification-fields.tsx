import { useMemo } from "react";
import { Form, Select } from "antd";
import { useIndustries } from "@/shared/industry/hooks/use-industry-queries";
import {
  BUSINESS_TYPE_OPTIONS,
  CLASSIFICATION_LABEL,
  COMPANY_SIZE_OPTIONS,
} from "@/shared/industry/constants/classification.const";

export interface CompanyClassificationValue {
  industryCode?: string;
  subIndustryCode?: string;
  businessType?: string;
  companySize?: string;
}

/** Validation messages for the industry pair, from the form's schema. */
export interface IndustryFieldErrors {
  industryCode?: string;
  subIndustryCode?: string;
}

interface FieldsProps {
  value: CompanyClassificationValue;
  onChange: (next: CompanyClassificationValue) => void;
  disabled?: boolean;
}

interface IndustryFieldsProps extends FieldsProps {
  /** Marks both as required (the schema enforces it) and stops them being cleared. */
  required?: boolean;
  errors?: IndustryFieldErrors;
}

const filterOption = (input: string, option?: { label: string }) =>
  (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

// Industry and sub-industry (limited to the chosen industry) as two Form.Items -- drop it straight
// into a form grid. The sub-industry decides industry features (industry-features.const.ts).
export function IndustryFields({
  value,
  onChange,
  disabled,
  required,
  errors,
}: IndustryFieldsProps) {
  const { data: industries = [], isLoading } = useIndustries();

  const industryOptions = useMemo(
    () => industries.map((i) => ({ value: i.code, label: i.name })),
    [industries],
  );
  const subOptions = useMemo(
    () =>
      (
        industries.find((i) => i.code === value.industryCode)?.subIndustries ??
        []
      ).map((s) => ({ value: s.code, label: s.name })),
    [industries, value.industryCode],
  );

  return (
    <>
      <Form.Item
        label={CLASSIFICATION_LABEL.INDUSTRY}
        required={required}
        validateStatus={errors?.industryCode ? "error" : ""}
        help={errors?.industryCode}
      >
        <Select
          showSearch
          allowClear={!required}
          loading={isLoading}
          disabled={disabled}
          placeholder="Select industry"
          options={industryOptions}
          filterOption={filterOption}
          value={value.industryCode || undefined}
          // Changing the industry drops the sub-industry: it belonged to the old one.
          onChange={(industryCode) =>
            onChange({
              ...value,
              industryCode: industryCode ?? "",
              subIndustryCode: "",
            })
          }
        />
      </Form.Item>

      <Form.Item
        label={CLASSIFICATION_LABEL.SUB_INDUSTRY}
        required={required}
        validateStatus={errors?.subIndustryCode ? "error" : ""}
        help={errors?.subIndustryCode}
      >
        <Select
          showSearch
          allowClear={!required}
          disabled={disabled || !value.industryCode}
          placeholder={
            value.industryCode
              ? "Select sub-industry"
              : CLASSIFICATION_LABEL.SELECT_INDUSTRY_FIRST
          }
          options={subOptions}
          filterOption={filterOption}
          value={value.subIndustryCode || undefined}
          onChange={(subIndustryCode) =>
            onChange({ ...value, subIndustryCode: subIndustryCode ?? "" })
          }
        />
      </Form.Item>
    </>
  );
}

// Business type and company size as two optional Form.Items; "" / undefined means none.
export function BusinessProfileFields({
  value,
  onChange,
  disabled,
}: FieldsProps) {
  return (
    <>
      <Form.Item label={CLASSIFICATION_LABEL.BUSINESS_TYPE}>
        <Select
          allowClear
          disabled={disabled}
          placeholder="Select business type"
          options={BUSINESS_TYPE_OPTIONS}
          value={value.businessType || undefined}
          onChange={(businessType) =>
            onChange({ ...value, businessType: businessType ?? "" })
          }
        />
      </Form.Item>

      <Form.Item label={CLASSIFICATION_LABEL.COMPANY_SIZE}>
        <Select
          allowClear
          disabled={disabled}
          placeholder="Select company size"
          options={COMPANY_SIZE_OPTIONS}
          value={value.companySize || undefined}
          onChange={(companySize) =>
            onChange({ ...value, companySize: companySize ?? "" })
          }
        />
      </Form.Item>
    </>
  );
}

// All four as Form.Items: the industry pair, then business type and company size.
export function CompanyClassificationFields(props: IndustryFieldsProps) {
  const { value, onChange, disabled } = props;
  return (
    <>
      <IndustryFields {...props} />
      <BusinessProfileFields
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </>
  );
}
