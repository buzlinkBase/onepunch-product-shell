import { z } from "zod";
import { CLASSIFICATION_LABEL } from "@/shared/industry/constants/classification.const";

// The company name, industry and sub-industry are required -- the sub-industry switches industry
// features on or off (industry-features.const.ts). Everything else can be completed later in
// Company Settings.
const baseCreateTenantFormSchema = z.object({
  tenantName: z.string().trim().min(1, "Company name is required"),
  address: z.string().optional(),
  contact: z.string().optional(),
  email: z.union([z.literal(""), z.email("Enter a valid email")]).optional(),
  tin: z.string().optional(),
  rdoCode: z.string().optional(),
  sssNumber: z.string().optional(),
  philHealthNumber: z.string().optional(),
  pagIbigNumber: z.string().optional(),
  authorizedSignatoryName: z.string().optional(),
  authorizedSignatoryTitle: z.string().optional(),
  industryCode: z
    .string()
    .trim()
    .min(1, CLASSIFICATION_LABEL.INDUSTRY_REQUIRED),
  subIndustryCode: z
    .string()
    .trim()
    .min(1, CLASSIFICATION_LABEL.SUB_INDUSTRY_REQUIRED),
  businessType: z.string().optional(),
  companySize: z.string().optional(),
  acquisitionSource: z.string().optional(),
  acquisitionSourceOther: z.string().max(200).optional(),
  // Payroll policy: the OT/ND method the company starts on. Additive is a DOLE deviation,
  // covered by the Terms of Service and logged against the owner (DOLE Deviation Log).
  otNdCalculationMethod: z.string(),
  // The owner agrees to the Terms of Service for the company being created (never sent with it:
  // see toRequest; the acceptance is recorded once the company exists -- TermsAcceptanceGate).
  agreeToTerms: z.boolean(),
  // The products the account's first company tries (API codes). Not shown, and not sent, for a later company.
  products: z.array(z.string()).min(1, "Choose at least one product"),
});

/** The Terms box is required only while the Terms of Service are live (useTermsLive). */
export function createTenantFormSchema(termsRequired: boolean) {
  return baseCreateTenantFormSchema.refine(
    (data) => !termsRequired || data.agreeToTerms,
    {
      message: "Please agree to the Terms of Service to continue.",
      path: ["agreeToTerms"],
    },
  );
}

export type CreateTenantFormValues = z.infer<typeof baseCreateTenantFormSchema>;
