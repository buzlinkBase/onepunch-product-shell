import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const employeeFormSchema = z.object({
  employeeNo: optionalText(64),
  firstName: z.string().trim().min(1, "First name is required").max(128),
  middleName: optionalText(128),
  lastName: z.string().trim().min(1, "Last name is required").max(128),
  suffix: optionalText(32),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(256)
    .optional()
    .or(z.literal("")),
  mobile: optionalText(64),
  branchId: z.string().optional(),
  departmentId: z.string().optional(),
  positionId: z.string().optional(),
  hireDate: z.string().optional(),
  isSeparated: z.boolean(),
});

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;
