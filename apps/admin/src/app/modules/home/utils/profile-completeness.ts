import type { CompanyDetails } from "@onepunch/core/company/company-details.model";

/** The company details Home asks to have filled in, in the order the Company page shows them. */
export const PROFILE_FIELDS: readonly {
  key: keyof CompanyDetails;
  label: string;
}[] = [
  { key: "name", label: "Company name" },
  { key: "registeredName", label: "Registered name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Address" },
  { key: "city", label: "City" },
  { key: "province", label: "Province" },
  { key: "tin", label: "TIN" },
  { key: "secDtiNumber", label: "SEC/DTI number" },
  { key: "industryCode", label: "Industry" },
  { key: "businessType", label: "Business type" },
  { key: "companySize", label: "Company size" },
];

export interface ProfileCompleteness {
  /** Whole percent of PROFILE_FIELDS that have a value. */
  percent: number;
  /** Labels of the empty ones. */
  missing: string[];
}

const isFilled = (value: unknown) =>
  value !== null && value !== undefined && String(value).trim() !== "";

/** How much of the company's profile is filled in. */
export function profileCompleteness(
  details: CompanyDetails,
  fields = PROFILE_FIELDS,
): ProfileCompleteness {
  const missing = fields
    .filter((field) => !isFilled(details[field.key]))
    .map((field) => field.label);
  const filled = fields.length - missing.length;
  return {
    percent: fields.length ? Math.round((filled / fields.length) * 100) : 100,
    missing,
  };
}
