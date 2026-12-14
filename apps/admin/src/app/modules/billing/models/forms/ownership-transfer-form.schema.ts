import { z } from "zod";

/** The "Transfer ownership" form. Whether the email is the owner's is checked against the session by the caller. */
export const ownershipTransferFormSchema = z.object({
  toUserId: z.string().min(1, "Choose the new owner"),
  confirmEmail: z.string().trim().min(1, "Type your email to confirm"),
  understood: z.boolean().refine((value) => value, {
    message: "Please confirm you understand what changes hands",
  }),
});

export type OwnershipTransferFormValues = z.infer<
  typeof ownershipTransferFormSchema
>;
