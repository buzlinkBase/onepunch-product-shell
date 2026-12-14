/** POST subscriptions/ownership: offer the account to another user. */
export interface OwnershipTransferRequest {
  toUserId: string;
  /** The owner's own email, typed to confirm. */
  confirmEmail: string;
}
