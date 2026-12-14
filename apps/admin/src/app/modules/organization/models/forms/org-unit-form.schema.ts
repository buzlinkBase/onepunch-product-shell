import { z } from "zod";

const optionalText = z.string().trim().optional();

export const orgUnitFormSchema = z.object({
  code: z.string().trim().min(1, "Code is required").max(64),
  name: z.string().trim().min(1, "Name is required").max(256),
  shortName: optionalText,
  address: optionalText,
  contact: optionalText,
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  parentId: z.string().optional(),
});

export type OrgUnitFormValues = z.infer<typeof orgUnitFormSchema>;
