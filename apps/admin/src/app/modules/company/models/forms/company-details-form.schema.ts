import { z } from "zod";
import { CLASSIFICATION_LABEL } from "@/shared/industry/constants/classification.const";

const optionalText = z.string().trim().optional();

export const companyDetailsFormSchema = z.object({
  name: z.string().trim().min(1, "Company name is required"),
  shortName: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9&]{0,4}$/, "Up to 4 letters or numbers (& is allowed)")
    .optional(),
  registeredName: optionalText,
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  phone: optionalText,
  secondaryPhone: optionalText,
  website: optionalText,
  address: optionalText,
  barangay: optionalText,
  city: optionalText,
  province: optionalText,
  zipCode: optionalText,
  country: optionalText,
  tin: optionalText,
  tinBranchCode: optionalText,
  rdoCode: optionalText,
  secDtiNumber: optionalText,
  registrationDate: z.string().optional(),
  businessPermitNo: optionalText,
  businessPermitExpiry: z.string().optional(),
  // Required: the sub-industry switches industry features on or off in the products.
  industryCode: z
    .string()
    .trim()
    .min(1, CLASSIFICATION_LABEL.INDUSTRY_REQUIRED),
  subIndustryCode: z
    .string()
    .trim()
    .min(1, CLASSIFICATION_LABEL.SUB_INDUSTRY_REQUIRED),
  businessType: optionalText,
  companySize: optionalText,
  timeZone: optionalText,
  currency: optionalText,
  // The brand color every app's theme uses; blank for the default teal.
  primaryColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #2563EB")
    .optional()
    .or(z.literal("")),
});

export type CompanyDetailsFormValues = z.infer<typeof companyDetailsFormSchema>;
