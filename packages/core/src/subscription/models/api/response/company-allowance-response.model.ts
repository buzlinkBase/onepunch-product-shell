/** How many companies the signed-in person may own. */
export interface CompanyAllowanceResponse {
  /** What the account includes before extra companies it bought. */
  included: number;
  /** The most it may own now; null is unlimited. */
  max: number | null;
  used: number;
  canCreate: boolean;
  /** Why not, when it can't create one. */
  refusal: string | null;
  /** Extra companies are on sale to the account, so its owner can buy one instead of contacting us. */
  canBuyExtra: boolean;
  /** The apps One Punch picked for the first company (API codes), which can't be changed. Null or missing: the owner chooses. */
  products?: string[] | null;
}
