/** A company's details shared by every One Punch app (Tenant Service's CompanyDetailsData). */
export interface CompanyDetails {
  name: string;
  shortName?: string | null;
  registeredName?: string | null;
  email?: string | null;
  phone?: string | null;
  secondaryPhone?: string | null;
  website?: string | null;
  address?: string | null;
  barangay?: string | null;
  city?: string | null;
  province?: string | null;
  zipCode?: string | null;
  country?: string | null;
  tin?: string | null;
  tinBranchCode?: string | null;
  rdoCode?: string | null;
  secDtiNumber?: string | null;
  /** ISO date (the time part is ignored). */
  registrationDate?: string | null;
  businessPermitNo?: string | null;
  businessPermitExpiry?: string | null;
  industryCode?: string | null;
  subIndustryCode?: string | null;
  businessType?: string | null;
  companySize?: string | null;
  timeZone?: string | null;
  currency?: string | null;
  /** The brand color (#RRGGBB) every app's theme uses; null for the default teal. */
  primaryColor?: string | null;
}
