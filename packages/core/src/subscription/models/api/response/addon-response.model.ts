import type { BillingCycle } from "./subscription-response.model";
import type { ProductChangeLineResponse } from "./product-response.model";

export type AddOnPriceKind =
  "List" | "PercentOff" | "AmountOff" | "Special" | "Free";

/** An add-on the account holds, at the price it pays now. */
export interface HeldAddOnResponse {
  code: string;
  name: string;
  source: "Purchased" | "Granted";
  price: number;
  listPrice: number;
  priceKind: AddOnPriceKind;
  priceReason: string | null;
  /** When an agreed price ends; the add-on ends with it unless the owner accepts the list price. */
  priceEndsAtUtc: string | null;
  priceEnded: boolean;
  acceptedListPrice: boolean;
  /** When it ends (the end of the paid period, or sooner when an operator removed it). */
  removesAtUtc: string | null;
  /** The plan already includes the feature, so nothing is charged. */
  included: boolean;
}

/** An add-on the account may buy, at the price it would pay. */
export interface AvailableAddOnResponse {
  code: string;
  name: string;
  description: string;
  listPrice: number;
  price: number;
  /** What makes the price differ from the list price, e.g. "20% off". */
  terms: string | null;
  currency: string;
  pricesIncludeVat: boolean;
}

export interface AddOnsResponse {
  held: HeldAddOnResponse[];
  available: AvailableAddOnResponse[];
}

export interface AddOnQuoteResponse {
  code: string;
  name: string;
  billingCycle: BillingCycle;
  listPrice: number;
  price: number;
  terms: string | null;
  daysLeft: number;
  cycleDays: number;
  amountDue: number;
  nextRenewalAmount: number;
  periodEndUtc: string;
  currency: string;
  pricesIncludeVat: boolean;
  lines: ProductChangeLineResponse[];
}
