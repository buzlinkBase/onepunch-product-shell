import type { CompanyDetails } from "@onepunch/core/company/company-details.model";
import type { CompanyDetailsFormValues } from "../models/forms/company-details-form.schema";

const toDate = (value?: string | null) => (value ? value.slice(0, 10) : "");

export function toFormValues(
  details: CompanyDetails,
): CompanyDetailsFormValues {
  return {
    name: details.name ?? "",
    shortName: details.shortName ?? "",
    registeredName: details.registeredName ?? "",
    email: details.email ?? "",
    phone: details.phone ?? "",
    secondaryPhone: details.secondaryPhone ?? "",
    website: details.website ?? "",
    address: details.address ?? "",
    barangay: details.barangay ?? "",
    city: details.city ?? "",
    province: details.province ?? "",
    zipCode: details.zipCode ?? "",
    country: details.country ?? "",
    tin: details.tin ?? "",
    tinBranchCode: details.tinBranchCode ?? "",
    rdoCode: details.rdoCode ?? "",
    secDtiNumber: details.secDtiNumber ?? "",
    registrationDate: toDate(details.registrationDate),
    businessPermitNo: details.businessPermitNo ?? "",
    businessPermitExpiry: toDate(details.businessPermitExpiry),
    industryCode: details.industryCode ?? "",
    subIndustryCode: details.subIndustryCode ?? "",
    businessType: details.businessType ?? "",
    companySize: details.companySize ?? "",
    timeZone: details.timeZone ?? "",
    currency: details.currency ?? "",
    primaryColor: details.primaryColor ?? "",
  };
}

// Blank text is sent as null so the server clears it rather than storing an empty string.
export function toRequest(values: CompanyDetailsFormValues): CompanyDetails {
  const entries = Object.entries(values).map(([key, value]) => [
    key,
    typeof value === "string" && value.trim() === "" ? null : value,
  ]);
  return { ...Object.fromEntries(entries), name: values.name.trim() };
}
