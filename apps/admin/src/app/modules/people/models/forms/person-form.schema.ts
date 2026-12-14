import { z } from "zod";

const optionalText = z.string().trim().max(100).optional();

export const personFormSchema = z.object({
  employeeNumber: z
    .string()
    .trim()
    .min(1, "Employee number is required")
    .max(64),
  firstName: z.string().trim().min(1, "First name is required").max(100),
  middleName: optionalText,
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  branchId: z.string().optional(),
  departmentId: z.string().optional(),
  positionId: z.string().optional(),
  isActive: z.boolean(),
});

export type PersonFormValues = z.infer<typeof personFormSchema>;
