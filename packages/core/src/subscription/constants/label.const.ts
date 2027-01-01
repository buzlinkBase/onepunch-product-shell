import {
  FEATURE_KEYS,
  LIMIT_KEYS,
} from "../../constants/entitlement-keys.const";
import type {
  PaymentDueReason,
  PaymentMethod,
  SubscriptionStatus,
} from "../models/api/response/subscription-response.model";

export const BILLING_LABEL = {
  TERMS_AGREEMENT_PREFIX: "By confirming, you agree to the",
  TERMS_AGREEMENT_LINK: "Terms of Service",
  TERMS_AGREEMENT_SUFFIX:
    ", including the fees, automatic renewal and no-refund terms.",
  TITLE: "Billing",
  SUBTITLE: "Your plan, what it includes, and your payments.",
  PLANS_TITLE: "Choose a plan",
  PLANS_SUBTITLE:
    "One price per plan for your whole account -- not per employee.",
  CURRENT_PLAN: "Current plan",
  STATUS: "Status",
  BILLING_CYCLE: "Billing",
  PERIOD_ENDS: "Current period ends",
  TRIAL_ENDS: "Trial ends",
  NEXT_AMOUNT: "Next payment",
  CHANGE_PLAN: "Change plan",
  CHOOSE_PLAN: "Choose a plan",
  PAY_NOW: "Pay now",
  READ_ONLY_TITLE: "You're in read-only mode",
  READ_ONLY_REFUSED:
    "Your changes weren't saved. You can still view and export your data.",
  CANCEL_SUBSCRIPTION: "Cancel subscription",
  RESUME_SUBSCRIPTION: "Keep my subscription",
  WITHDRAW_CHANGE: "Withdraw change",
  USAGE: "Usage",
  USAGE_HINT:
    "Employees are counted across all your companies together; admin users and biometric devices are limited per company.",
  COMPANIES: "Companies",
  PAYMENTS: "Payments",
  NO_PAYMENTS: "No payments recorded yet.",
  MONTHLY: "Monthly",
  ANNUAL: "Annual",
  PER_MONTH: "/ month",
  PER_YEAR: "/ year",
  RECOMMENDED: "Recommended",
  BEST_FIT: "Best fit for you",
  OFFERED_TO_YOU: "Offered to you",
  CURRENT: "Current plan",
  SELECT: "Choose",
  UNLIMITED: "Unlimited",
  STORAGE_PAYMENT: "Storage",
  REFUNDED_AMOUNT: "Refunded",
  STORAGE_PACKAGE: "Storage package",
  STORAGE_PACKAGE_NOTE: "Included in plan, shared by all your companies",
  SYSTEMS_TITLE: "Systems",
  FEATURES_TITLE: "HRMS features",
  UNKNOWN: "--",
  PAYMENT_INSTRUCTIONS_TITLE: "How to pay",
  PAY: "Pay",
  PAY_LATER: "Pay later",
  UPGRADE_CREDIT_HINT:
    "The unused days of your current plan are credited, and the new plan starts today.",
  UPGRADE_CREDIT_NOTE:
    "The unused days of your current plan will be taken off the price.",
  UPGRADE_CREDIT_LINE: "Credit for {days} unused days",
  UPGRADE_SUBTOTAL: "Subtotal",
  UPGRADE_APPLIED:
    "You're now on {plan}. Your unused credit covers it until {date}.",
  PAY_ONLINE_HINT:
    "Pay online -- your plan is activated as soon as the payment goes through.",
  PAY_OTHER_WAYS: "Or pay by bank transfer:",
  CONTACT_ADMIN:
    "Your company's plan needs to be renewed. Please ask your billing admin.",
  NOT_IN_SUBSCRIPTION: "Not included in your subscription. Contact support.",
  RENEW_NOW: "Renew now",
  RENEW_EARLY: "Renew early",
  RENEW_EARLY_TITLE: "Renew your plan early",
  RENEW_EARLY_INTRO:
    "Pay for your next {cycle} now. It starts when your current period ends on {from}, so no paid days are lost.",
  RENEW_EARLY_EXTENDS: "Your plan then runs until {to}.",
  RENEW_EARLY_CREDIT_COVERS:
    "Your account credit covers it, so nothing is charged.",
  USE_CREDIT: "Use credit",
  PAID_WITH_CREDIT: "Done. There was nothing to pay online.",
  ACCOUNT_CREDIT_LINE: "Account credit",
  ACCOUNT_CREDIT_TITLE: "Account credit: {amount}",
  ACCOUNT_CREDIT_HINT:
    "A payment for a period that was already paid is kept as credit. It comes off your next billing cycle automatically. For a refund instead, contact support.",
  ACCOUNT_CREDIT_ITEM: "{amount} paid on {date}",
  ACCOUNT_CREDIT_ON_HOLD: "{amount} paid on {date} (refund being processed)",
  RENEWAL_DAYS_LEFT:
    "Your {plan} plan ends on {date} ({days} days left). Renew now to keep it running.",
  RENEWAL_TOMORROW:
    "Your {plan} plan ends tomorrow, {date}. Renew now to keep it running.",
  RENEWAL_TODAY: "Your {plan} plan ends today. Renew now to keep it running.",
};

export const PAYMENT_DUE_TITLES: Record<PaymentDueReason, string> = {
  PlanChange: "Payment due for your new plan",
  Renewal: "Renew your plan",
  Reactivation: "Reactivate your plan",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  BankTransfer: "Bank transfer",
  Cash: "Cash",
  Check: "Check",
  GCash: "GCash",
  Maya: "Maya",
  Card: "Card",
  Other: "Other",
  QrPh: "QR Ph",
  GrabPay: "GrabPay",
  ShopeePay: "ShopeePay",
  OnlineBanking: "Online banking",
  BillEase: "BillEase",
  Credit: "Credit",
};

/** The return screen after the payment page (/billing/payment). */
export const PAYMENT_RESULT_LABEL = {
  CONFIRMING: "Confirming your payment...",
  CONFIRMING_HINT:
    "This usually takes a few seconds. Please keep this page open.",
  PAID: "Payment received",
  PAID_HINT: "Your plan is active. A receipt was sent to your email.",
  KEPT_AS_CREDIT: "Payment kept as credit",
  KEPT_AS_CREDIT_HINT:
    "This period was already paid, so your payment was kept as account credit. It comes off your next billing cycle.",
  CANCELED: "Payment canceled",
  CANCELED_HINT:
    "Nothing was charged. You can pay any time from the Billing page.",
  CLOSED: "This payment page has closed",
  CLOSED_HINT:
    "Nothing was charged on it. Start the payment again from the Billing page.",
  WAITING: "Still waiting for confirmation",
  WAITING_HINT:
    "If you completed the payment, it will show on the Billing page within a few minutes.",
  NOT_FOUND: "We couldn't find this payment",
  NOT_FOUND_HINT: "Check the Billing page for your latest payments.",
  CHECK_AGAIN: "Check again",
  GO_TO_BILLING: "Go to billing",
};

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  Trialing: "Free trial",
  Active: "Active",
  PastDue: "Payment overdue",
  Suspended: "Suspended",
  Expired: "Trial ended",
  Canceled: "Cancelled",
  None: "No plan",
  Unrestricted: "Active",
  Unowned: "Active",
  Unavailable: "Active",
  Provisioning: "Setting up",
  Invalid: "Closed",
};

export const STATUS_COLORS: Record<SubscriptionStatus, string> = {
  Trialing: "processing",
  Active: "success",
  PastDue: "warning",
  Suspended: "error",
  Expired: "error",
  Canceled: "default",
  None: "default",
  Unrestricted: "success",
  Unowned: "success",
  Unavailable: "success",
  Provisioning: "processing",
  Invalid: "error",
};

/** Plain-language names for each feature, shown on plan cards and lock tooltips. */
export const FEATURE_LABELS: Record<string, string> = {
  [FEATURE_KEYS.TIMEKEEPING_CORE]: "Attendance, schedules & DTR",
  [FEATURE_KEYS.TIMEKEEPING_BIOMETRIC]: "Biometric auto sync",
  [FEATURE_KEYS.APPLICATIONS_CORE]: "Leave, overtime & other applications",
  [FEATURE_KEYS.PORTAL_SELF_SERVICE]: "Employee self-service portal",
  [FEATURE_KEYS.PAYROLL_CORE]: "Payroll, payslips & 13th month",
  [FEATURE_KEYS.PAYROLL_LOANS_INCOME]: "Loans, deductions & other income",
  [FEATURE_KEYS.REPORTS_STATUTORY]: "SSS, PhilHealth, Pag-IBIG & BIR reports",
  [FEATURE_KEYS.APPROVALS_MULTILEVEL]: "Multi-level approvals",
  [FEATURE_KEYS.ANALYTICS]: "Analytics",
  [FEATURE_KEYS.ANNOUNCEMENTS]: "Company announcements",
  [FEATURE_KEYS.AUDIT_TRAIL]: "Audit trail",
  [FEATURE_KEYS.CLIENTS_AGENCY]: "Clients & cost reports",
  [FEATURE_KEYS.TIMEKEEPING_MOBILE]: "Mobile Attendance (Geofencing)",
  [FEATURE_KEYS.PATROL_APP]: "Patrol & Incident Report App",
  [FEATURE_KEYS.HRMS_CORE]: "HRMS",
  [FEATURE_KEYS.PROCUREMENT_CORE]: "Procurement",
  [FEATURE_KEYS.ACCOUNTING_CORE]: "Accounting",
  [FEATURE_KEYS.WATERWORKS_CORE]: "Water Works",
  [FEATURE_KEYS.CLIENT_PORTAL_CORE]: "Client Portal",
  [FEATURE_KEYS.DOLE_DEVIATION_LOG]: "DOLE Deviation Log",
  [FEATURE_KEYS.BACKUP_DATA]: "Show Data Backup",
  [FEATURE_KEYS.RECRUITMENT_CORE]: "Recruitment & Onboarding",
  [FEATURE_KEYS.OFFBOARDING_CORE]: "Offboarding",
  [FEATURE_KEYS.DISCIPLINE_CORE]: "Discipline",
  [FEATURE_KEYS.PERFORMANCE_CORE]: "Performance",
  [FEATURE_KEYS.TRAINING_CORE]: "Training",
};

/** The accordion sections of a plan card; only one is open at a time. */
export const PLAN_SECTION = {
  SYSTEMS: "systems",
  FEATURES: "features",
} as const;

/** The separate systems a plan can include, in the order plan cards list them. */
export const SYSTEM_FEATURE_KEYS: string[] = [
  FEATURE_KEYS.HRMS_CORE,
  FEATURE_KEYS.CLIENT_PORTAL_CORE,
];

/** Entitlement keys plan cards never list, in either section (e.g. a system not offered for now). */
export const UNLISTED_PLAN_FEATURE_KEYS: ReadonlySet<string> = new Set<string>([
  FEATURE_KEYS.PROCUREMENT_CORE,
  FEATURE_KEYS.ACCOUNTING_CORE,
  FEATURE_KEYS.WATERWORKS_CORE,
]);

export const LIMIT_LABELS: Record<string, string> = {
  [LIMIT_KEYS.COMPANIES_MAX]: "Companies",
  [LIMIT_KEYS.EMPLOYEES_MAX]: "Active employees (shared by all your companies)",
  [LIMIT_KEYS.ADMINS_MAX]: "Admin users per company",
  [LIMIT_KEYS.BIOMETRIC_DEVICES_MAX]: "Biometric devices per company",
  [LIMIT_KEYS.STORAGE_MAX_MB]: "File storage (shared by all your companies)",
};

/** Short names for the usage table's columns. */
export const LIMIT_SHORT_LABELS: Record<string, string> = {
  [LIMIT_KEYS.EMPLOYEES_MAX]: "Employees",
  [LIMIT_KEYS.ADMINS_MAX]: "Admin users",
  [LIMIT_KEYS.BIOMETRIC_DEVICES_MAX]: "Devices",
};

/** What each product is called, by the name the API gives it. */
export const PRODUCT_NAME: Record<string, string> = {
  hrms: "HRIS",
  accounting: "Accounting",
  waterworks: "Water Works",
  procurement: "Procurement",
  patrol: "Patrol",
  billing: "Billing",
};

/** What each app other than HRIS does, after its menu. Their plans include the whole app; an HRIS plan lists its own features. */
export const PRODUCT_FEATURES: Record<string, readonly string[]> = {
  accounting: [
    "General ledger & bank reconciliation",
    "Client bills, receipts & collections",
    "Supplier bills & payment vouchers",
    "Payroll posting & remittances",
    "Cash position, forecast & loans",
    "Fixed assets",
    "Tax & 2307 certificates",
    "Financial reports",
    "Approvals",
  ],
  procurement: [
    "Material & purchase requests",
    "Canvassing & purchase orders",
    "Budgets",
    "Stock on hand, forecast & reorder",
    "Receiving, issues & transfers",
    "Stock counts & adjustments",
    "Approvals",
    "Spending & supplier analytics",
  ],
  waterworks: [
    "Consumers, meters & new connections",
    "Meter reading & review",
    "Billing, adjustments & disputes",
    "Cashier counter & payments",
    "Collections & disconnections",
    "Approvals",
    "Reports & analytics",
  ],
  patrol: [
    "Patrol rounds",
    "Zone inspections & audits",
    "Incident reports",
    "Review of submitted reports",
    "Reports",
  ],
};

export const productName = (product: string): string =>
  PRODUCT_NAME[product] ?? product;

export const PRODUCT_LABEL = {
  TITLE: "Products",
  SUBTITLE:
    "Each product has one plan. Adding one, or moving to a higher plan, is charged only for the days left in your paid period and never changes your renewal date. Removing or downgrading takes effect when the paid period ends.",
  ADD: "Add a product",
  PRICE: "Price per period",
  NEXT_CHANGE: "Next change",
  ENDS: "Ends",
  MOVES_TO: "Moves to",
  REMOVE: "Remove at period end",
  DOWNGRADE: "Move to a cheaper plan",
  WITHDRAW: "Keep it",
  REMOVE_FIRST: "Remove at period end",
  CHOOSE_FIRST: "Remove, and make this the first product",
  REMOVE_FIRST_HINT:
    "Your subscription keeps the other product, at the price you pay for it. You keep this one until the end of the period you've paid for.",
  REMOVE_TITLE: "Remove this product?",
  REMOVE_HINT:
    "You keep it until the end of the period you've paid for. Its features lock after that; your data stays, under the usual retention rules.",
  REMOVE_AT_TRIAL_END: "Remove at trial end",
  REMOVE_TRIAL_HINT:
    "You keep it until your trial ends and aren't charged for it. Its features lock after that; your data stays, under the usual retention rules.",
  REMOVE_FIRST_TRIAL_HINT:
    "The other product becomes your first one now. You keep this one until your trial ends and aren't charged for it.",
  ADD_AFTER_PAID: "You can add a product once your plan is paid.",
  NONE_AVAILABLE: "There are no other products on sale for your account yet.",
  CHOOSE_PLAN: "Choose a plan",
  DUE_NOW: "Due now",
  NEXT_RENEWAL: "Next renewal",
  DAYS_LEFT: "days left in this period, which still ends on",
  PAY: "Pay",
  ADDED_FREE: "Added. There was nothing to pay for the days left.",
  UNAVAILABLE:
    "Online payment isn't available yet. Please contact support to add a product.",
} as const;

/** The plan screen's tabs, and trying a product. */
export const PLAN_SCREEN_LABEL = {
  SECTIONS: "Choose from",
  TAB_PLANS: "Plans",
  TAB_PRODUCTS: "Other products",
  TAB_BUNDLES: "Bundles",
  TRY: "Try free",
  TRIAL_STARTED: "Your trial has started.",
  TRIAL_UNTIL: "Trial until",
  TRIED: "Already tried",
  HELD: "Added",
  ENDS: "Ends",
  YOUR_PRODUCTS: "Your products",
  MORE_PRODUCTS: "More products",
  UNLIMITED_ADMINS: "Unlimited admin users",
  UNLIMITED_STORAGE: "Unlimited file storage",
  PAY_PLAN_TO_BUY: "You can buy or change products once your plan is paid.",
  ADDED_TO_TRIAL: "Added to your trial.",
  BUY_AFTER_PAID:
    "You can buy another product once your plan is paid. Trying one is free in the meantime.",
  NO_PRODUCTS: "There are no other products on sale for your account yet.",
  NO_BUNDLES: "There are no bundles on offer for your account yet.",
} as const;

export const GROUP_LABEL = {
  TITLE: "Bundles",
  SUBTITLE:
    "A bundle sells one plan of each of several products together, for one price. It replaces the plans you have for those products and is billed as one line from the next renewal.",
  INSTEAD_OF: "Instead of",
  SAVE: "Save",
  INCLUDES: "Includes",
  INCLUDES_HINT: "Click an app to see its features.",
  NO_FEATURES: "The features can't be shown right now.",
  UNLIMITED_EMPLOYEES: "Unlimited active employees",
  BUY_AFTER_PAID: "You can buy a bundle once your plan is paid.",
  ADD: "Add bundle",
  HELD: "You have this bundle",
  DUE_NOW: "Due now",
  NEXT_RENEWAL: "Next renewal",
  DAYS_LEFT: "days left in this period, which still ends on",
  PAY: "Pay",
  ADDED_FREE: "Added. There was nothing to pay for the days left.",
  UNAVAILABLE:
    "Online payment isn't available yet. Please contact support to add a bundle.",
  BILLED_NOTE:
    "Charged at your billing cycle. Only the days left of your paid period are charged now, and your renewal date doesn't change.",
  LOCKED_NOTE:
    "While you have a bundle, its products can't be changed or removed one by one.",
} as const;

export const ADDON_LABEL = {
  TITLE: "Add-ons",
  SUBTITLE:
    "Extra features on top of your plan, billed with it. Adding one is charged for the days left in your paid period and never changes your renewal date. Discounts on your plan don't apply to add-ons.",
  PRICE: "Price per period",
  AGREED: "Agreed price",
  FREE: "Free",
  INCLUDED: "In your plan",
  ADD: "Add an add-on",
  ENDS: "Ends",
  REMOVE: "Remove at period end",
  KEEP: "Keep it",
  REMOVE_TITLE: "Remove this add-on?",
  REMOVE_HINT: "You keep it until the end of the period you've paid for.",
  NONE_AVAILABLE: "No add-ons are available for your account right now.",
  PRICE_ENDS: "Your agreed price ends on",
  PRICE_ENDED: "Your agreed price has ended.",
  ACCEPT: "Keep it at the list price",
  ACCEPT_HINT: "Otherwise this add-on ends when the agreed price does.",
  LIST_PRICE: "List price",
  DUE_NOW: "Due now",
  NEXT_RENEWAL: "Next renewal",
  PAY: "Pay",
  QUANTITY: "How many",
  UNITS: "Units",
  PER_UNIT: "each",
  ONE_TIME: "One time",
  PAID_ONCE: "Paid once. It stays with your subscription.",
  ONE_TIME_HINT: "You pay this once. Nothing is added to your renewals.",
  HOLDING_MORE: "You have {n}. Added units cost what you already pay for each.",
  AT_MOST: "At most {n} in total.",
  CHANGE_QUANTITY: "Change how many",
  CHANGE_QUANTITY_HINT:
    "Fewer units apply from the end of the period you've paid for. You can't go below the companies you own.",
  SAVE: "Save",
  REDUCES_TO: "Goes to {n} on",
  KEEP_UNITS: "Keep them",
  COMPANIES_TITLE: "Company limit reached",
  BUY_COMPANIES: "Buy extra companies",
  CONTACT_US: "Contact us to add a company",
  COMPANIES_ASK_OWNER:
    "Ask your company's owner or billing admin to buy extra companies.",
} as const;

export const STORAGE_LABEL = {
  TITLE: "Storage",
  SUBTITLE:
    "File storage for your account, shared by all your companies: your plan's capacity plus any storage blocks you add.",
  BY_COMPANY: "Used by company",
  BASE_PLAN: "Plan storage",
  ADD_ONS: "Storage add-ons",
  TOTAL: "Total storage",
  NO_ADD_ONS: "No storage blocks yet.",
  UPGRADE: "Upgrade storage",
  FULL_TITLE: "Storage is full",
  BUY: "Add storage",
  REDUCE_TIP:
    "Keep fewer blocks. Nothing changes today: you keep the storage you paid for until this period ends.",
  UNKNOWN_USAGE: "Usage can't be shown right now.",
  FREE_GRANT: "Included at no charge",
  REDUCE: "Reduce",
  WITHDRAW_REDUCTION: "Keep these blocks",
  BILLING_SUMMARY: "Billing",
  PLAN_LINE: "Plan",
  ADD_ONS_LINE: "Storage add-ons",
  TOTAL_LINE: "Total",
  BUY_TITLE: "Add storage",
  BUY_BLOCK: "Storage block",
  BUY_QUANTITY: "Number of blocks",
  BUY_PRORATED: "Due today (prorated)",
  BUY_PRORATED_HINT:
    "You pay only for the days left in your current billing period. From your next renewal the blocks are billed with your plan, at the monthly or annual block price to match your billing cycle.",
  BUY_NEW_RECURRING: "Storage add-ons from your next renewal",
  UNIT_COST: "Unit cost",
  CYCLE_TOTAL_MONTHLY: "Monthly",
  CYCLE_TOTAL_ANNUAL: "Yearly",
  BUY_NEW_LIMIT: "Your storage after payment",
  BUY_CONFIRM: "Pay",
  BUY_UNAVAILABLE:
    "Storage can be added once your plan is paid and running. Choose or renew a plan first.",
  NO_OFFERINGS: "No storage blocks are available to your account right now.",
  REDUCE_TITLE: "Reduce storage blocks",
  REDUCE_HINT:
    "The change takes effect at the end of your current billing period. Until then you keep the storage you paid for.",
  REDUCE_OVER_LIMIT:
    "You're using more than your storage will be after the reduction. Free up space before your renewal date, or uploads will be blocked.",
  REDUCE_PENDING: "Reduces to {blocks} on {date}",
  BANNER_WARNING: "Your storage is {percent}% full.",
  BANNER_CRITICAL:
    "Your storage is almost full ({percent}% used). Uploads will be blocked when it runs out.",
  BANNER_ADMIN_HINT:
    "Ask your company's owner or billing admin to add storage.",
  PAID_HINT: "Your extra storage is active now.",
  FREE_UP: "Free up space",
};

export const AUTO_RENEW_LABEL = {
  PAY_BUTTON: "Pay and renew automatically",
  MODAL_TITLE: "Pay and turn on auto renew",
  INTRO:
    "Pay {amount} now. After that we'll charge the same card or Maya account automatically every {cycle} until you turn auto renew off. We'll email you before each charge and whenever a payment fails.",
  METHOD: "Pay with",
  METHOD_CARD: "Card",
  METHOD_MAYA: "Maya",
  CARD_NAME: "Name on card",
  CARD_NUMBER: "Card number",
  CARD_EXPIRY: "Expiry (MM/YY)",
  CARD_CVC: "CVC",
  CARD_SAFE:
    "Your card details go straight to PayMongo, our payment provider. We never see or store them -- only the card type and last 4 digits.",
  MAYA_HINT:
    "You'll be taken to Maya to approve the payment and allow future automatic payments.",
  CARD_UNAVAILABLE: "Card payment isn't available right now. Choose Maya.",
  INVALID_CARD: "Check your card number, expiry and CVC.",
  CONFIRM: "Pay {amount}",
  ON: "Auto renew is on: we charge your {method} automatically.",
  ON_WITH_DATE:
    "Auto renew is on: we'll charge your {method} automatically on {date}.",
  FAILED:
    "We couldn't charge your {method}. We'll try again over the next few days -- or retry now to avoid an interruption.",
  PENDING:
    "Auto renew is waiting for its first payment. Finish paying to turn it on.",
  SAVED_METHOD: "saved payment method",
  TURN_OFF: "Turn off auto renew",
  TURN_OFF_CONFIRM:
    "Nothing more will be charged automatically. Your paid period runs to its end; after that you pay by hand.",
  PAID_HINT: " Auto renew is on: the next periods are charged automatically.",
  RETRY: "Retry payment",
  RETRY_PAID: "Payment received. Your plan is renewed.",
  RETRY_PROCESSING: "Payment sent. It can take a minute to confirm.",
  CHANGE_METHOD: "Change card",
  CHANGE_TITLE: "Change your saved payment method",
  CHANGE_INTRO:
    "Your next automatic payments go to the new card or Maya account. You may be asked to approve it.",
  CHANGE_CONFIRM: "Save payment method",
};

/** The return screen after approving a new payment method (/billing/payment-method). */
export const PAYMENT_METHOD_RESULT_LABEL = {
  CHECKING: "Confirming your new payment method...",
  SUCCEEDED: "Payment method updated",
  SUCCEEDED_HINT: "Auto renew now charges your {method}.",
  PROCESSING: "Still confirming your new payment method",
  PROCESSING_HINT:
    "If you approved it, it will show on the Billing page within a few minutes.",
  FAILED: "We couldn't confirm the new payment method",
  FAILED_HINT:
    "Your previous payment method is still used. Try again from the Billing page.",
  CHECK_AGAIN: "Check again",
  GO_TO_BILLING: "Go to billing",
};

export const STORAGE_MANAGER_LABEL = {
  TITLE: "Manage storage",
  SUBTITLE:
    "See what fills this company's file storage and delete files you no longer need, so you use the storage you already have before adding more. Only the files are deleted: the records they belong to stay.",
  OTHER_COMPANIES:
    "Storage is shared by all your companies. To clean up another company, switch to it first.",
  THIS_COMPANY: "This company",
  CATEGORY: "Category",
  YEAR: "Year",
  FILES: "Files",
  SIZE: "Size",
  VIEW_FILES: "View files",
  DELETE_YEAR: "Delete",
  EMPTY: "This company has no stored files.",
  UNUSED_HINT:
    "Unused files belong to no record (for example an upload whose form was never saved). Deleting them changes nothing else.",
  FILE_NAME: "File",
  RECORD: "Belongs to",
  STORED: "Stored",
  LOCKED: "Decided record",
  LOCKED_TIP:
    "This file belongs to a record that is already decided, such as an approved application.",
  PROCESSING: "Saving",
  PROCESSING_TIP:
    "Uploaded moments ago and not yet saved to a record. It can be deleted after a day if it's never saved.",
  OPEN: "Open",
  DELETE_SELECTED: "Delete selected",
  SEARCH: "Search file name or record",
  VIEW: "View",
  DOWNLOAD: "Download",
  NOT_OPENABLE: "Still saving. It can be opened once its record is saved.",
  DELETE_TITLE: "Delete files",
  DELETE_SUMMARY: "{files} will be deleted, freeing {size}.",
  DELETE_PERMANENT:
    "Deleted files can't be recovered. The records they belong to stay, without these files.",
  DELETE_LOCKED:
    "{count} of these files belong to records that are already decided (for example approved applications). Type {word} to delete them too.",
  DELETE_CONFIRM: "Delete files",
  DELETED: "{files} deleted, {size} freed.",
  DELETE_FAILED_SOME:
    "{count} files couldn't be deleted. They'll show up under Unused files; try again later.",
  NOTHING_TO_DELETE: "There are no files to delete here.",
  NO_PERMISSION_HINT:
    "You can see what uses storage. Ask your company's owner or an admin to delete files.",
};

export const SUPPORT_TIER_LABELS: Record<string, string> = {
  email: "Email support",
  priority: "Priority support",
};
