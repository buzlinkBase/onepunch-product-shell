import { z } from "zod";

const baseAcceptInvitationFormSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least 1 uppercase letter")
      .regex(/[a-z]/, "Must contain at least 1 lowercase letter")
      .regex(/[0-9]/, "Must contain at least 1 number")
      .regex(/[^a-zA-Z0-9]/, "Must contain at least 1 special character"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    agreeToTerms: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** The Terms box is shown, and required, only for someone opening an owner account while the Terms are live. */
export function acceptInvitationFormSchema(termsRequired: boolean) {
  return baseAcceptInvitationFormSchema.refine(
    (data) => !termsRequired || data.agreeToTerms,
    {
      message: "Please agree to the Terms of Service to continue.",
      path: ["agreeToTerms"],
    },
  );
}

export type AcceptInvitationFormValues = z.infer<
  typeof baseAcceptInvitationFormSchema
>;
