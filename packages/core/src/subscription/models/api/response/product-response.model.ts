import type { BillingCycle, PlanResponse } from "./subscription-response.model";

/** One line of what a product change costs: the plan, then credit and discounts as negative amounts. */
export interface ProductChangeLineResponse {
  name: string;
  amount: number;
  description: string | null;
}

/** What adding a product, or moving one to a higher plan, costs today (the days left of the paid period). */
export interface ProductChangeQuoteResponse {
  product: string;
  planCode: string;
  planName: string;
  isNewProduct: boolean;
  billingCycle: BillingCycle;
  newPrice: number;
  currentPrice: number;
  discountPercent: number;
  daysLeft: number;
  cycleDays: number;
  amountDue: number;
  nextRenewalAmount: number;
  periodEndUtc: string;
  currency: string;
  pricesIncludeVat: boolean;
  lines: ProductChangeLineResponse[];
}

export interface HeldProductResponse {
  product: string;
  planCode: string;
  planName: string;
  /** What it costs per billing period at this account's price. */
  price: number;
  /** When a scheduled removal or downgrade takes effect. */
  changeAtUtc: string | null;
  nextPlanCode: string | null;
  removing: boolean;
  /** Set while the product is on a trial of its own: not charged until bought, and it stops when this passes. */
  trialEndsAtUtc?: string | null;
}

export interface ProductPlanResponse {
  product: string;
  plan: PlanResponse;
}

export interface ProductsResponse {
  held: HeldProductResponse[];
  /** Plans of other products the account may add. */
  available: ProductPlanResponse[];
  /** API codes of the products it may take on trial: on sale, and never held or tried by it. */
  trialable?: string[] | null;
}

/** A product taken on trial. `trialEndsAtUtc` is its own trial's end, or the account's when it joined that trial. */
export interface ProductTrialStartedResponse {
  product: string;
  planCode: string;
  trialEndsAtUtc: string | null;
}

export interface ScheduledProductChangeResponse {
  product: string;
  planCode: string | null;
  effectiveAtUtc: string;
  nextRenewalAmount: number;
}
