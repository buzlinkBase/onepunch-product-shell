export type OwnershipTransferStatus =
  "Pending" | "Accepted" | "Declined" | "Canceled" | "Expired";

/** Someone the account can be handed to: an active user of its companies who owns nothing yet. */
export interface OwnershipCandidateResponse {
  userId: string;
  name: string | null;
  email: string;
  /** The account's companies they work in. */
  companies: string[];
}

/** A handover as the current owner sees it (TenantApi OwnershipTransferView). */
export interface OwnershipTransferResponse {
  id: string;
  status: OwnershipTransferStatus;
  toUserId: string;
  toName: string | null;
  toEmail: string;
  requestedAtUtc: string;
  expiresAtUtc: string;
}

/** GET subscriptions/ownership: the handover in progress, and who it could go to. */
export interface OwnershipTransferOverviewResponse {
  request: OwnershipTransferResponse | null;
  candidates: OwnershipCandidateResponse[];
}

/** What the emailed link offers the new owner. */
export interface OwnershipTransferPreviewResponse {
  fromName: string;
  fromEmail: string;
  toEmail: string;
  companies: string[];
  planName: string | null;
  expiresAtUtc: string;
}
