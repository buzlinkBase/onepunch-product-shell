/**
 * Every feature and limit a subscription plan can grant. Mirrors the backend's
 * Onepunch.Common.Lib.Subscriptions.EntitlementKeys -- keep the two in sync. The UI checks
 * these keys, never a plan's name.
 */
export const FEATURE_KEYS = {
  HRMS_CORE: "hrms.core",
  TIMEKEEPING_CORE: "timekeeping.core",
  TIMEKEEPING_BIOMETRIC: "timekeeping.biometric",
  APPLICATIONS_CORE: "applications.core",
  PORTAL_SELF_SERVICE: "portal.self_service",
  PAYROLL_CORE: "payroll.core",
  PAYROLL_LOANS_INCOME: "payroll.loans_income",
  REPORTS_STATUTORY: "reports.statutory",
  APPROVALS_MULTILEVEL: "approvals.multilevel",
  ANALYTICS: "analytics",
  ANNOUNCEMENTS: "announcements",
  AUDIT_TRAIL: "audit.trail",
  CLIENTS_AGENCY: "clients.agency",
  TIMEKEEPING_MOBILE: "timekeeping.mobile",
  PATROL_APP: "patrol.app",
  PROCUREMENT_CORE: "procurement.core",
  ACCOUNTING_CORE: "accounting.core",
  WATERWORKS_CORE: "waterworks.core",
  CLIENT_PORTAL_CORE: "clientportal.core",
  /** Administration > DOLE Deviation Log. Opt-in: see OPT_IN_FEATURE_KEYS. */
  DOLE_DEVIATION_LOG: "compliance.dole_deviation_log",
  /** Administration > Data Backup as a whole (menu, page, big exports). Opt-in: see OPT_IN_FEATURE_KEYS. */
  BACKUP_DATA: "backup.data",
  /** Recruitment & Onboarding: manpower requests, job openings, applicants, offers, onboarding. Opt-in: see OPT_IN_FEATURE_KEYS. */
  RECRUITMENT_CORE: "recruitment.core",
  /** Offboarding: separation cases, clearance checklists and exit interviews. Opt-in: see OPT_IN_FEATURE_KEYS. */
  OFFBOARDING_CORE: "offboarding.core",
  /** Discipline: incident reports, notices to explain, disciplinary cases, suspension and dismissal notices. Opt-in: see OPT_IN_FEATURE_KEYS. */
  DISCIPLINE_CORE: "discipline.core",
  /** Performance: evaluation templates, cycles and scored evaluations. Opt-in: see OPT_IN_FEATURE_KEYS. */
  PERFORMANCE_CORE: "performance.core",
  /** Training: courses, sessions with enrollment and attendance, each employee's training record and the matrix. Opt-in: see OPT_IN_FEATURE_KEYS. */
  TRAINING_CORE: "training.core",
} as const;

export type FeatureKey = (typeof FEATURE_KEYS)[keyof typeof FEATURE_KEYS];

/**
 * Features in no plan, switched on per account from the platform console. While off they are
 * hidden -- menu, search, Help Center and plan cards -- rather than shown locked with an upgrade
 * offer, since no plan would unlock them. Mirrors tenantstore's EntitlementKeys.OptInFeatures.
 */
export const OPT_IN_FEATURE_KEYS: ReadonlySet<string> = new Set<string>([
  FEATURE_KEYS.DOLE_DEVIATION_LOG,
  FEATURE_KEYS.BACKUP_DATA,
  FEATURE_KEYS.RECRUITMENT_CORE,
  FEATURE_KEYS.OFFBOARDING_CORE,
  FEATURE_KEYS.DISCIPLINE_CORE,
  FEATURE_KEYS.PERFORMANCE_CORE,
  FEATURE_KEYS.TRAINING_CORE,
]);

export const LIMIT_KEYS = {
  COMPANIES_MAX: "companies.max",
  EMPLOYEES_MAX: "employees.max",
  ADMINS_MAX: "admins.max",
  BIOMETRIC_DEVICES_MAX: "biometric_devices.max",
  /** File storage per company, in MB: the plan's capacity plus purchased storage blocks. */
  STORAGE_MAX_MB: "storage.max_mb",
} as const;

export type LimitKey = (typeof LIMIT_KEYS)[keyof typeof LIMIT_KEYS];

/** A limit with no maximum. */
export const UNLIMITED = -1;

/** Marks a page every plan includes -- see navigation.const.ts. */
export const BASE_FEATURE = "base";

export type NavFeature = FeatureKey | typeof BASE_FEATURE;

/** ProblemDetails.type values the backend returns (403) when a subscription refuses a request. */
export const SUBSCRIPTION_PROBLEM_TYPES = {
  PLAN_REQUIRED: "plan-required",
  PLAN_LIMIT_REACHED: "plan-limit-reached",
  READ_ONLY: "subscription-read-only",
  /** The owner's plan lapsed and this member isn't the owner or a billing admin. */
  LOCKED: "subscription-locked",
} as const;

export type SubscriptionProblemType =
  (typeof SUBSCRIPTION_PROBLEM_TYPES)[keyof typeof SUBSCRIPTION_PROBLEM_TYPES];

/** Where an entitlement's value came from -- an override is an exception, not an upsell. */
export const ENTITLEMENT_SOURCES = {
  PLAN: "plan",
  ACCOUNT_OVERRIDE: "account-override",
  COMPANY_OVERRIDE: "company-override",
  /** The plan's value plus purchased storage blocks. */
  STORAGE_ADD_ON: "plan+storage-addon",
} as const;
