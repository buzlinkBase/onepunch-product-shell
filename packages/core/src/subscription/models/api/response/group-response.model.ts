import type { ProductChangeLineResponse } from "./product-response.model";

/** One plan of a bundle (a plan group). */
export interface GroupMemberResponse {
  planCode: string;
  planName: string;
  product: string;
  monthlyPrice: number;
  annualPrice: number;
  /** What the plan switches on, and its limits (-1 = unlimited). Missing from an older server. */
  features?: Record<string, boolean>;
  limits?: Record<string, number>;
}

/**
 * A bundle -- one plan of each of several products, sold together for one price -- as this account sees it.
 * `monthlyPrice` / `annualPrice` are what it would pay (the price it locked when it holds the bundle); the
 * `*Sum` figures are the same plans bought separately.
 */
export interface AccountGroupResponse {
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  monthlySum: number;
  annualSum: number;
  currency: string;
  pricesIncludeVat: boolean;
  held: boolean;
  members: GroupMemberResponse[];
}

/** What buying a bundle costs today: the days left of the paid period on what it adds to the bill. */
export interface PlanGroupQuoteResponse {
  groupCode: string;
  groupName: string;
  billingCycle: "Monthly" | "Annual";
  groupPrice: number;
  /** What the plans it replaces cost per period now. */
  replacedPrice: number;
  daysLeft: number;
  cycleDays: number;
  amountDue: number;
  nextRenewalAmount: number;
  periodEndUtc: string;
  currency: string;
  pricesIncludeVat: boolean;
  products: string[];
  lines: ProductChangeLineResponse[];
  /** Something to know before going ahead, e.g. that unused paid time isn't refunded. */
  warning?: string | null;
}
