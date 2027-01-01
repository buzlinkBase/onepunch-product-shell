/** What an owner invitation's link opens, before the person has an account. */
export interface OwnerInvitationPreviewResponse {
  email: string;
  name: string | null;
  /** How many companies the account may create. */
  includedCompanies: number;
  expiresAtUtc: string;
  valid: boolean;
  accountExists: boolean;
}

export interface AcceptOwnerInvitationRequest {
  token: string;
  name: string;
  password: string;
  termsVersion?: number;
}
