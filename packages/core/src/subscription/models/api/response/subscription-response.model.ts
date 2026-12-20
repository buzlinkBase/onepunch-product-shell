export type SubscriptionStatus =
  | "Trialing"
  | "Active"
  | "PastDue"
  | "Suspended"
  | "Expired"
  | "Canceled"
  | "None"
  | "Unrestricted"
  | "Unowned"
  | "Unavailable"
  /** The company is still setting up and its owner has no plan yet -- full access. */
  | "Provisioning"
  /** The company was deleted. */
  | "Invalid";

export type AccessMode = "Full" | "ReadOnly";

export type BillingCycle = "Monthly" | "Annual";

export type PlanChangeTiming = "OnPayment" | "AtPeriodEnd";

export type AccessRestrictionKind = "Suspended" | "LegalHold" | "NonPayment";

/**
 * An operator stopped the whole account, the owner included. `reason` is only sent to the owner
 * and billing admins; other members get null and are just told the account is unavailable.
 */
export interface AccessRestriction {
  kind: AccessRestrictionKind;
  reason: string | null;
  /** The owner may pay to lift it: always for NonPayment, the operator's choice for a suspension. */
  allowsPayment?: boolean;
  /** The operator lets the owner, admins and billing admins still use Data Backup while it lasts (never for a legal hold). */
  allowsBackup?: boolean;
}

/** One company's effective entitlements (TenantApi EntitlementSnapshot). Dates are UTC ISO. */
export interface EntitlementSnapshot {
  tenantId: string;
  ownerUserId: string | null;
  planCode: string | null;
  planName: string | null;
  status: SubscriptionStatus;
  accessMode: AccessMode;
  features: Record<string, boolean>;
  /** Limit key -> maximum; -1 = unlimited. */
  limits: Record<string, number>;
  /** Entitlement key -> "plan" | "account-override" | "company-override". */
  sources: Record<string, string>;
  supportTier: string | null;
  trialEndsAtUtc: string | null;
  currentPeriodEndUtc: string | null;
  graceEndsAtUtc: string | null;
  cancelAtPeriodEnd: boolean;
  /** Set while the account is suspended or on legal hold by an operator. */
  restriction?: AccessRestriction | null;
}

/** Who the support chat shows the caller as. No hash until the chat's key is configured. */
export interface SupportIdentityResponse {
  email: string;
  hash: string | null;
}

export interface EntitlementsResponse {
  entitlements: EntitlementSnapshot;
  /** Feature key -> name of the lowest plan that includes it. */
  featureAvailableOn: Record<string, string>;
  /** Whether the Terms of Service are live (the console's switch); missing from an older server. */
  termsLive?: boolean;
}

export interface PlanResponse {
  code: string;
  name: string;
  description: string;
  sortOrder: number;
  isRecommended: boolean;
  isPublic: boolean;
  monthlyPrice: number;
  annualPrice: number;
  currency: string;
  pricesIncludeVat: boolean;
  features: Record<string, boolean>;
  limits: Record<string, number>;
  supportTier: string | null;
  /** Badge beside the annual price; null shows none. */
  annualPromoLabel: string | null;
  /** The product the plan sells (an API code, e.g. "hrms" or "waterworks"). */
  product: string;
}

export interface PendingChangeResponse {
  planCode: string;
  planName: string;
  billingCycle: BillingCycle;
  timing: PlanChangeTiming;
  effectiveAtUtc: string | null;
  /** An upgrade waiting for payment: net of `creditAmount`. */
  amountDue: number;
  /** An upgrade's credit for the unused days of the running period. */
  creditAmount: number;
  unusedDays: number;
}

export interface CompanyUsageResponse {
  tenantId: string;
  name: string;
  /** Limit key -> used; null when it couldn't be counted. */
  used: Record<string, number | null>;
  /** Limit key -> maximum; null = unlimited. */
  max: Record<string, number | null>;
}

/** TenantApi PaymentMethod -- QrPh to BillEase only come from online checkout; Credit is an upgrade the unused time paid for. */
export type PaymentMethod =
  | "BankTransfer"
  | "Cash"
  | "Check"
  | "GCash"
  | "Maya"
  | "Card"
  | "Other"
  | "QrPh"
  | "GrabPay"
  | "ShopeePay"
  | "OnlineBanking"
  | "BillEase"
  | "Credit";

export interface PaymentResponse {
  id: string;
  paidAtUtc: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  reference: string | null;
  planName: string | null;
  billingCycle: BillingCycle;
  periodStartUtc: string;
  periodEndUtc: string;
  /** "Storage" for blocks bought mid-period. */
  kind: "Plan" | "Storage";
  /** Storage payments: what was bought, e.g. "2 x 50 GB Storage". */
  description: string | null;
  /** "Refunded" / "Cancelled" for a voided payment that stays in the history; "Paid" otherwise. */
  status: PaymentStatus;
  /** How much has gone back to the payer; set even before the payment is voided. */
  refundedAmount: number;
  /** Point-in-time itemized amounts; null for payments made before itemization was recorded. */
  lineItems: PaymentLineItemResponse[] | null;
  /** The unused time of the previous plan put towards this period on an upgrade. */
  creditAmount: number;
}

export interface PaymentLineItemResponse {
  name: string;
  amount: number;
  description: string | null;
}

/** "PartiallyRefunded": some was refunded but the payment still counts. "Refunded"/"Cancelled": voided or fully refunded. */
export type PaymentStatus =
  "Paid" | "PartiallyRefunded" | "Refunded" | "Cancelled";

/**
 * Usage per company and the recommended plan (TenantApi UsageView). Apart from `BillingResponse`
 * because counting asks other services and is slow -- it's loaded after the rest of the screen.
 */
export interface UsageResponse {
  companies: CompanyUsageResponse[];
  /** The cheapest plan covering what the account used and fitting its usage. */
  recommendedPlanCode: string | null;
}

/** The billing screen (TenantApi BillingView). */
export interface BillingResponse {
  entitlements: EntitlementSnapshot;
  billingCycle: BillingCycle | null;
  currentPeriodStartUtc: string | null;
  purgeAfterUtc: string | null;
  trialDays: number;
  trialDay: number | null;
  trialExtended: boolean;
  pendingChange: PendingChangeResponse | null;
  nextAmountDue: number | null;
  currency: string;
  companiesUsed: number;
  companiesMax: number | null;
  payments: PaymentResponse[];
  paymentInstructions: string;
  /** What Pay now would pay for; null when nothing is due. */
  paymentDue: PaymentDueResponse | null;
  /**
   * Renew early: the next period, payable now although it isn't due yet. Null while something is due,
   * the next period is already paid, or the plan has auto renew (which pays the next period itself).
   */
  earlyRenewal: PaymentDueResponse | null;
  /** Credit from duplicate payments, taken off the next billing cycle. */
  accountCredit: number;
  /** Duplicate payments that still have credit (or a pending refund), newest first. */
  creditedPayments: CreditedPaymentResponse[];
  /** Whether online payment (PayMongo) is set up on the server. */
  onlinePaymentEnabled: boolean;
  /** Auto renews that are on (or being set up), one per target at most. */
  autoRenew: AutoRenewResponse[];
  /** PayMongo's publishable key, for tokenizing a new card in the browser; null when cards aren't offered. */
  paymentPublicKey: string | null;
}

export type DuplicatePaymentStatus =
  "Credited" | "RefundRequested" | "Refunded" | "Applied" | "Closed";

/** A payment for a period that was already paid, kept as account credit (TenantApi CreditedPaymentView). */
export interface CreditedPaymentResponse {
  id: string;
  amount: number;
  creditRemaining: number;
  currency: string;
  paidAtUtc: string;
  status: DuplicatePaymentStatus;
}

/** What an auto renew pays for: the plan (its storage blocks renew with it). */
export type AutoRenewTarget = "Plan";

export type AutoRenewStatus = "Pending" | "Active" | "PastDue" | "Canceled";

/** An auto renew: PayMongo charges the saved card or Maya account every cycle (TenantApi AutoRenewView). */
export interface AutoRenewResponse {
  target: AutoRenewTarget;
  status: AutoRenewStatus;
  billingCycle: BillingCycle;
  /** "Visa •••• 4242", "Maya" -- never more of the card than that. */
  paymentMethodLabel: string | null;
  activatedAtUtc: string | null;
  nextChargeAtUtc: string | null;
  lastFailureAtUtc: string | null;
  lastFailureReason: string | null;
  canceledAtUtc: string | null;
  cancelReason: string | null;
}

/** POST subscriptions/auto-renew: the first payment to complete, which saves the card or Maya account. */
export interface AutoRenewStartedResponse {
  checkoutId: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  /** For handing card details straight to PayMongo from the browser; null: card isn't offered. */
  publicKey: string | null;
}

/** POST subscriptions/auto-renew/{checkoutId}/confirm. */
export interface AutoRenewConfirmedResponse {
  checkoutId: string;
  /** Where the payer authorizes the payment (3-D Secure, the Maya app); null when it's already done. */
  redirectUrl: string | null;
  status: CheckoutStatus;
}

/** POST subscriptions/auto-renew/{target}/retry: "paid" at once, or "processing" (the webhook settles it). */
export interface AutoRenewRetriedResponse {
  status: "paid" | "processing";
}

/** PUT subscriptions/auto-renew/{target}/payment-method. */
export interface AutoRenewMethodChangeResponse {
  status: string;
  /** Where the payer authorizes the new card (3-D Secure) or Maya account; null when it's already confirmed. */
  redirectUrl: string | null;
}

/** POST subscriptions/auto-renew/{target}/payment-method/refresh. */
export interface AutoRenewMethodStateResponse {
  status: "succeeded" | "processing" | "failed";
  paymentMethodLabel: string | null;
  error: string | null;
}

/** Why a payment is due: a chosen plan, the next period, or a lapsed plan coming back. */
export type PaymentDueReason = "PlanChange" | "Renewal" | "Reactivation";

export interface PaymentDueResponse {
  planCode: string;
  planName: string;
  billingCycle: BillingCycle;
  /** The whole charge: the plan's price plus `addOnsAmount`, less `creditAmount` and `accountCreditAmount`. */
  amount: number;
  reason: PaymentDueReason;
  /** The part of `amount` that renews the company's paid storage blocks. */
  addOnsAmount: number;
  /** An upgrade's credit for the unused days of the running period, already taken off `amount`. */
  creditAmount: number;
  unusedDays: number;
  /** The account's credit (an earlier duplicate payment), already taken off `amount`. */
  accountCreditAmount: number;
  /** A renewal of the running period: the paid-through date once it's paid. */
  extendsToUtc: string | null;
}

/**
 * POST subscriptions/checkout or renew-early: the payment page to send the browser to -- or none
 * (`paidWithCredit`) when the account's credit already paid it.
 */
export interface CheckoutStartedResponse {
  checkoutId: string;
  checkoutUrl: string | null;
  paidWithCredit?: boolean;
}

export type CheckoutStatus = "Open" | "Paid" | "Expired" | "Failed";

/** What a checkout buys: a period of a plan, or blocks of extra storage. */
export type CheckoutKind = "Plan" | "StorageAddOn";

/** GET subscriptions/checkout/{id}: where an online payment stands. */
export interface CheckoutResponse {
  id: string;
  status: CheckoutStatus;
  kind: CheckoutKind;
  /** The plan's name, or for a storage checkout what was bought ("2 x 50 GB storage block"). */
  planName: string;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  createdAtUtc: string;
  paidAtUtc: string | null;
  paymentMethod: PaymentMethod | null;
  /** It paid the first invoice of an auto renew: once paid, it renews by itself. */
  autoRenew: boolean;
  /** It paid for a period another payment had already paid: kept as account credit instead. */
  keptAsCredit?: boolean;
}

export interface PlanChangeQuoteResponse {
  planCode: string;
  planName: string;
  billingCycle: BillingCycle;
  timing: PlanChangeTiming;
  effectiveAtUtc: string | null;
  /** What's left to pay: `subtotal` less `creditAmount`. */
  amountDue: number;
  currency: string;
  pricesIncludeVat: boolean;
  /** The plan's full-period price plus `addOnsAmount`. */
  subtotal: number;
  addOnsAmount: number;
  /** An upgrade's credit for the unused days of the period already paid for. */
  creditAmount: number;
  unusedDays: number;
  /** The credit covered the whole price: the plan was switched right away. */
  appliedImmediately: boolean;
  /** When the new plan's first period ends once paid (extra days from leftover credit included). */
  periodEndUtc: string | null;
}

/** One limit a downgrade would exceed (409 plan-limit-reached). */
export interface LimitViolation {
  limitKey: string;
  tenantId: string | null;
  companyName: string | null;
  used: number;
  max: number | null;
}
