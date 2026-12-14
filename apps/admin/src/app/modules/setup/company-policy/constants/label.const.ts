import type { LetterheadStyle } from "../models/api/letterhead.model";

export const COMPANY_POLICY_LABEL = {
  TITLE: "Company Settings",
  SUBTITLE:
    "Manage your company profile and configure attendance and payroll computation rules for your organization.",

  SECTION_COMPANY_INFO: "Company Profile",
  COMPANY_NAME: "Company Name",
  LOGO: "Logo / icon",
  LOGO_HINT:
    "The small mark printed beside your company details. Saves as soon as you upload it.",
  SECTION_LETTERHEAD: "Logo & Letterhead",
  SECTION_LETTERHEAD_HELP:
    "Upload your images, then choose what each kind of printout uses. Images save as soon as you upload them; the choices save with Save Settings.",
  PAGE_HEADER: "Full page header",
  PAGE_HEADER_HINT:
    "A wide image across the top of the page, e.g. logo, company name and certification seals. PNG, JPG or WebP up to 4 MB.",
  PAGE_FOOTER: "Full page footer",
  PAGE_FOOTER_HINT:
    "A wide image across the bottom of the page, e.g. the address and contact strip. PNG, JPG or WebP up to 4 MB.",
  SHORT_NAME: "Short name",
  SHORT_NAME_HELP:
    "Up to 4 letters or numbers shown in the badge beside your company name in the side menu. Leave blank to use the initials.",
  ADDRESS: "Address",
  CONTACT: "Contact Number",
  EMAIL: "Email",
  TIN: "TIN",
  RDO_CODE: "RDO Code",
  SSS_NUMBER: "SSS Employer No.",
  PHILHEALTH_NUMBER: "PhilHealth Employer No.",
  PAGIBIG_NUMBER: "Pag-IBIG Employer No.",
  AUTHORIZED_SIGNATORY_NAME: "Authorized Signatory Name",
  AUTHORIZED_SIGNATORY_TITLE: "Authorized Signatory Title",
  SECTION_AGENCY_REGISTRATION: "Government Agency Registration",
  REGISTERED_NAME: "Registered Business Name",
  WEBSITE: "Website",
  ADDRESS_LINE: "Street / Address Line",
  SECTION_ADDRESS: "Address",
  BARANGAY: "Barangay",
  CITY: "City / Municipality",
  PROVINCE: "Province",
  ZIP_CODE: "ZIP Code",
  COUNTRY: "Country",
  SECTION_CONTACTS: "Contacts",
  SECONDARY_PHONE: "Secondary Phone",
  HR_CONTACT_NAME: "HR Contact Name",
  HR_CONTACT_EMAIL: "HR Contact Email",
  HR_CONTACT_PHONE: "HR Contact Phone",
  PAYROLL_CONTACT_NAME: "Payroll Contact Name",
  PAYROLL_CONTACT_EMAIL: "Payroll Contact Email",
  PAYROLL_CONTACT_PHONE: "Payroll Contact Phone",
  SECTION_EMPLOYEE_ID: "Employee ID Numbering",
  EMPLOYEE_ID_MODE: "Employee numbers",
  EMPLOYEE_ID_MODE_HELP:
    "Off keeps the Employee No. a free-text field. Auto fills in the next number when a new employee is added; you can still type your own.",
  EMPLOYEE_ID_PREFIX: "Prefix (optional)",
  EMPLOYEE_ID_PADDING: "Number length",
  EMPLOYEE_ID_INCLUDE_YEAR: "Include the year (e.g. 2026-0001)",
  EMPLOYEE_ID_NEXT: "Next number",
  INFO_TAB_PROFILE: "Profile",
  INFO_TAB_LETTERHEAD: "Logo & Letterhead",
  INFO_TAB_GOVERNMENT: "Government & BIR",
  INFO_TAB_BUSINESS: "Business",
  INFO_TAB_BRANDING: "Branding & Payslip",
  SETUP_PROGRESS: "Company setup",
  SETUP_MISSING_HELP:
    "These appear on government forms, payslips and reports. Click one to fill it in.",
  SETUP_COMPLETE: "All the key company details are filled in.",
  UNSAVED_CHANGES: "Unsaved changes",
  SECTION_BIR_TAX: "BIR Tax Details",
  SECTION_BIR_TAX_HELP: "Printed on the 1601-C, 2316 and Alphalist.",
  SECTION_AGENCY_HELP:
    "Printed on SSS, PhilHealth and Pag-IBIG reports and remittance files.",
  SECTION_SIGNATORY: "Authorized Signatory",
  SECTION_REGISTRATION: "Business Registration & Tax Agent (optional)",
  SECTION_HR_CONTACT: "HR Contact",
  SECTION_PAYROLL_CONTACT: "Payroll Contact",
  EMPLOYER_TYPE: "Employer Type",
  IS_WITHHOLDING_AGENT: "Registered as a withholding agent",
  ATC_CODE: "ATC Code",
  TIN_BRANCH_CODE: "TIN Branch Code",
  SIGNATORY_TIN: "Authorized Signatory TIN",
  TAX_RELIEF: "Tax Relief Law or Treaty (1601-C item 13)",
  ACCREDITATION_NO: "Tax Agent Accreditation No. / Attorney's Roll No.",
  ACCREDITATION_ISSUED: "Accreditation Date of Issue",
  ACCREDITATION_EXPIRY: "Accreditation Date of Expiry",
  SSS_BRANCH_CODE: "SSS Branch Code",
  PHILHEALTH_BRANCH_CODE: "PhilHealth Branch Code",
  PAGIBIG_BRANCH_CODE: "Pag-IBIG Branch Code",
  SEC_DTI_NUMBER: "SEC / DTI Registration No.",
  REGISTRATION_DATE: "Registration Date",
  BUSINESS_PERMIT_NO: "Business Permit No.",
  BUSINESS_PERMIT_EXPIRY: "Business Permit Expiry",
  SECTION_PAYSLIP: "Payslip",
  SECTION_BRANDING: "Branding",
  PRIMARY_COLOR: "Primary color",
  PRIMARY_COLOR_HELP:
    "Buttons, menus, tabs and highlights across the site use this color for everyone in your company. Light and dark mode both follow it.",
  PAYSLIP_FOOTER: "Payslip Footer Note",
  PAYSLIP_FOOTER_HELP:
    "Printed at the bottom of every payslip, e.g. “This is a system-generated payslip and requires no signature.”",
  SECTION_REGIONAL: "Regional Defaults",
  TIME_ZONE: "Time Zone",
  TIME_ZONE_HELP:
    "Fixed: the whole system, including scheduled jobs, runs on Philippine time.",
  CURRENCY: "Currency",
  REST_DAYS: "Weekly Rest Days",

  SECTION_OVERTIME: "Overtime",
  SECTION_LATE: "Late Policy",
  SECTION_NIGHT_DIFF: "Night Differential",
  SECTION_ATT_FILL: "Attendance Entry",
  SECTION_HOLIDAY: "Holiday",
  SECTION_ATTENDANCE_RULES: "Attendance Rules",
  SECTION_STATUTORY: "Cross-Month Cutoff Credit Policies",
  SECTION_MINIMUM_TAKEHOME: "Minimum Take-Home Pay",
  SECTION_OT_ND_CALCULATION: "OT/ND Calculation Method",
  SECTION_HOURLY_RATE: "Hourly Rate",
  SECTION_DEDUCTION_CARRIER: "Employees Paid by Several Clients",

  OT_INCLUSION: "OT Inclusion",
  OT_ELIGIBILITY: "OT Eligibility",
  IS_HALF_DAY_LATE: "Enable Half-Day Late",
  HALF_DAY_THRESHOLD: "Half-Day Late Threshold (minutes)",
  IS_WHOLE_DAY_LATE: "Enable Whole-Day Late",
  WHOLE_DAY_THRESHOLD: "Whole-Day Late Threshold (minutes)",
  NIGHT_DIFF_THRESHOLD: "Night Diff Threshold (minutes)",
  ATT_FILL_LIMIT: "Manual Attendance Fill Limit",
  HOLIDAY_TIME_BASIS: "Holiday Hours Basis",
  IS_HOL_PLUS_REG: "Include Regular Hours in Holiday Column",
  TIME_IN_ALLOWANCE: "Earliest Allowed Clock-In (minutes before shift start)",
  DOUBLE_PUNCH_GAP: "Double Punch Gap (minutes)",
  CHECK_AFTER_HOLIDAY:
    "Require attendance after holiday to be eligible for holiday pay",
  WAIVE_PRIOR_DAY_REQUIREMENT:
    "Waive prior-day attendance requirement for holiday eligibility",
  SECTION_HOLIDAY_LEAVE: "Holiday Leave Rules",
  SECTION_HOLIDAY_LEAVE_HELP:
    "What an approved paid leave filed on a holiday does. On a regular holiday the employee qualifies for, holiday pay applies and no leave credit is used, whatever is chosen here. Leave on a rest day is never paid or charged. Hours actually worked on a holiday are always paid at its holiday rate.",
  SPECIAL_HOLIDAY_LEAVE: "Paid leave on a special non-working day",
  SPECIAL_HOLIDAY_LEAVE_HELP:
    "For an employee on approved paid leave who doesn't work the special non-working day.",
  INELIGIBLE_LEGAL_HOLIDAY_LEAVE:
    "Paid leave on a regular holiday the employee doesn't qualify for",
  INELIGIBLE_LEGAL_HOLIDAY_LEAVE_HELP:
    "Applies only when the employee misses the holiday pay rule, e.g. absent without pay the workday before. If they qualify, holiday pay applies and no credit is used.",
  CROSS_MONTH_STATUTORY_CREDIT_POLICY: "Credit SSS/PhilHealth/Pag-IBIG To",
  WTAX_CROSS_MONTH_CREDIT_POLICY: "Credit Withholding Tax To",
  REQUIRED_TAKEHOME_PERCENTAGE: "Minimum Take-Home (% of Gross Income)",
  OT_ND_CALCULATION_METHOD: "OT/ND Calculation Method",
  HOURLY_RATE_DIVISOR: "Hourly Rate Divisor",
  DEDUCTION_CARRIER_MODE: "Which Payroll Run Takes the Deductions",
  DEDUCTION_CARRIER_MODE_HELP:
    "When payroll is run per client, an employee who worked for several clients in one cutoff is paid by several runs. Government contributions, tax, loans and other income are taken in only one of them, and the other runs pay earnings only. Applies to payroll generated after saving.",

  SECTION_COWORKERS: "Portal Coworkers Page",
  COWORKER_SHOW_NEW_HIRES: "Show new hires",
  COWORKER_SHOW_NEW_HIRES_HELP:
    "Employees hired in the last 7 days (name, photo, position, department).",
  COWORKER_SHOW_ANNIVERSARIES: "Show work anniversaries",
  COWORKER_SHOW_ANNIVERSARIES_HELP:
    "Milestone years of service only (1, 3, 5, 10... years); the hire date is not shown.",
  COWORKER_SHOW_WHOS_OUT: "Show who's out today",
  COWORKER_SHOW_WHOS_OUT_HELP:
    "Employees on approved leave or travel today. Only 'Out', 'Half day' or 'Away' is shown, never the reason.",
  COWORKER_SHOW_DIRECTORY: "Show directory and org chart",
  COWORKER_SHOW_DIRECTORY_HELP:
    "Name, photo, position, department and branch. Email and contact are shown only for employees who opt in.",

  SECTION_LICENSES: "Employee licenses",
  LICENSE_REMINDER_MONTHS: "Remind before a license expires",
  LICENSE_REMINDER_MONTHS_HELP:
    "The employee, their manager and HR are notified at each lead time you pick. A license can set its own lead times instead.",
  LICENSE_NOTIFY_EMPLOYEES: "Also notify (HR)",
  LICENSE_NOTIFY_EMPLOYEES_HELP:
    "These people are told about every employee license that is about to expire or has expired. The employee and their manager are always told.",
  SECTION_RECRUITMENT: "Recruitment",
  SHARE_APPLICANT_HISTORY:
    "Share applicant history with the account's other companies",
  SHARE_APPLICANT_HISTORY_HELP:
    "When on, someone you encode as an applicant is checked against earlier applications in your account's other companies that also have this on, and your applicants are visible to them in the same limited way. Only the company name, position, date applied and outcome (including Not eligible) are shared: not your notes, reasons, contact details or interviews (see the next switch). Every search that reaches another company is logged. Off by default.",
  SHARE_APPLICANT_DETAILS: "Also share confidential applicant details",
  SHARE_APPLICANT_DETAILS_HELP:
    "Needs Share applicant history. When on, and the other company has this on too, a match from them also shows their remarks, the Not eligible reason, contact details and interview notes, and yours show to them. Sensitive: turn it on only for companies under the same ownership and make sure applicants know. Every read is logged. Off by default.",
  SECTION_APPROVALS: "Approvals",
  ALLOW_OWNER_ADMIN_APPROVAL_OVERRIDE:
    "Let Owners and Admins decide any approval step",
  AUTO_APPROVE_SCHEDULES:
    "Auto-approve supervisor schedules when no workflow is set",
  AUTO_APPROVE_SCHEDULES_HELP:
    "When on, schedule changes from supervisors who can only schedule their own personnel take effect at once if no approval workflow applies to them. When off, an Owner, Admin or anyone with Work Rotation Approve must approve them first.",
  ALLOW_OWNER_ADMIN_APPROVAL_OVERRIDE_HELP:
    "When on, an Owner or Admin can approve or decline a request even if they aren't an approver on its current step, and the decision completes the whole step. When off, they must be on the step like everyone else, and can only reassign a stuck step to another person.",

  TAB_COMPANY_INFO: "Company Info",
  TAB_GENERAL: "Attendance & Payroll Policy",
  TAB_RATE_MULTIPLIERS: "Rate Multipliers",
  ADDITIVE_WARNING:
    "Additive pays each hour bucket at one rate: regular hours at the day rate, overtime at the OT rate (no day-type multiplier), and night hours at the night-differential premium only. Night-shift overtime (NDOT) is split into OT plus the night premium. This pays less than the DOLE-standard Compounded formula on rest days and holidays, so use it only if your company or client agreement allows it.",
  TAB_ATTACHMENTS: "Attachments",
  TAB_PORTAL: "Portal Settings",
  PORTAL_HELP:
    "Turn a page on to make it available in My Portal. Turn it off to hide it from every employee, including its menu item and page. My Dashboard and My Profile are always available.",
  PUNCH_COOLDOWN: "Minutes between portal punches",
  DTR_LIVE: "Show DTR before it is posted",
  DTR_LIVE_HELP:
    "Off: employees see only posted DTR. On: DTR up to today is calculated live from attendance logs, so it may differ from the payslip.",
  PUNCH_COOLDOWN_HELP:
    "An employee can't punch again from My Portal until this many minutes after their last punch (from any source).",
  TAB_PAYROLL_SETTINGS: "Payroll Settings",
};

// The product is for the Philippines, so these each offer the one regional value for now; the
// fields stay editable-looking so more can be added without touching the page.
export const DEFAULT_COUNTRY = "Philippines";
export const DEFAULT_TIME_ZONE = "Asia/Manila";
export const DEFAULT_CURRENCY = "PHP";
export const DEFAULT_REST_DAYS = ["Sunday"];

export const COUNTRY_OPTIONS = [
  { value: DEFAULT_COUNTRY, label: "Philippines" },
];
export const TIME_ZONE_OPTIONS = [
  { value: DEFAULT_TIME_ZONE, label: "Philippine Time (Asia/Manila, UTC+8)" },
];
export const CURRENCY_OPTIONS = [
  { value: DEFAULT_CURRENCY, label: "Philippine Peso (PHP)" },
];

export const EMPLOYEE_ID_MODE_OPTIONS = [
  { value: "Off", label: "Off (free text)" },
  { value: "Auto", label: "Auto-generate" },
];

export const DEFAULT_EMPLOYEE_ID_PADDING = 4;

// Mirrors hrms-api EmployeeIdSettings.Format, for the live example only.
export const formatEmployeeId = (
  prefix: string,
  padding: number,
  includeYear: boolean,
  number: number,
  year = new Date().getFullYear(),
) => {
  const digits = String(number).padStart(padding, "0");
  // The prefix is optional: no prefix gives plain 0001 (or 2026-0001 with the year).
  return [prefix.trim(), includeYear ? String(year) : "", digits]
    .filter(Boolean)
    .join("-");
};

export const EMPLOYER_TYPE_OPTIONS = [
  { value: "private", label: "Private company" },
  { value: "government", label: "Government agency" },
  { value: "household", label: "Household employer (Kasambahay)" },
];

export const WEEKDAY_OPTIONS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
].map((day) => ({ value: day, label: day }));

export const OT_INCLUSION_OPTIONS = [
  {
    value: "UseEarlyClockIn",
    label: "OT earned by clocking in before shift starts",
  },
  {
    value: "UsePostShiftWork",
    label: "OT earned by working after shift ends",
  },
  {
    value: "UseAllExcessOver8Hours",
    label: "Any hours beyond 8 per day count as OT",
  },
];

export const OT_ELIGIBILITY_OPTIONS = [
  {
    value: "RequireFullRegularHours",
    label: "Must complete regular hours before earning OT",
  },
  {
    value: "OffsetAgainstUndertimeOrLateness",
    label: "OT offsets late or undertime first",
  },
  {
    value: "IndependentOfAttendanceIssues",
    label: "OT counted regardless of late or undertime",
  },
];

export const ATT_FILL_LIMIT_OPTIONS = [
  { value: "NOLIMIT", label: "No limit" },
  { value: "DONTALLOW", label: "Do not allow" },
  { value: "ONE", label: "1 entry per day" },
  { value: "TWO", label: "2 entries per day" },
  { value: "THREE", label: "3 entries per day" },
  { value: "FOUR", label: "4 entries per day" },
];

export const HOLIDAY_TIME_BASIS_OPTIONS = [
  {
    value: "BasedOnTimeInDayType",
    label: "Full shift treated as holiday based on shift start day",
  },
  {
    value: "BasedOnActualWorkHours",
    label: "Count only hours that actually fall within the holiday",
  },
];

// Paid leave on holidays (hrms-api SpecialHolidayLeaveTreatment / IneligibleLegalHolidayLeaveTreatment,
// applied by dtr-api's LeaveDayTreatmentResolver). The DOLE default comes first.
export type DescribedOption = {
  value: string;
  label: string;
  description: string;
};

export const DEFAULT_SPECIAL_HOLIDAY_LEAVE = "NoWorkNoPay" as const;

export const SPECIAL_HOLIDAY_LEAVE_OPTIONS: DescribedOption[] = [
  {
    value: DEFAULT_SPECIAL_HOLIDAY_LEAVE,
    label: "No work, no pay (DOLE default)",
    description: "The day isn't paid and no leave credit is used.",
  },
  {
    value: "ChargeAsPaidLeave",
    label: "Charge as paid leave",
    description:
      "The leave is paid at 100% as regular hours and uses leave credits.",
  },
  {
    value: "PaidNotCharged",
    label: "Pay at regular rate, no credit used",
    description:
      "The day is paid at 100% as regular hours without using leave credits.",
  },
];

export const DEFAULT_INELIGIBLE_LEGAL_HOLIDAY_LEAVE = "NoPayNoCharge" as const;

export const INELIGIBLE_LEGAL_HOLIDAY_LEAVE_OPTIONS: DescribedOption[] = [
  {
    value: DEFAULT_INELIGIBLE_LEGAL_HOLIDAY_LEAVE,
    label: "No pay, no credit used (DOLE default)",
    description: "The day isn't paid and no leave credit is used.",
  },
  {
    value: "ChargeAsPaidLeave",
    label: "Charge as paid leave",
    description:
      "The leave is paid at 100% as regular hours and uses leave credits.",
  },
];

// How OT / night-differential hours are priced -- each is its own pay calculator on the backend
// (hrms-api Hrms.Core/Calculators/DtrPay). Compounded (the default) is the DOLE-standard formula
// (day x OT x ND); Additive prices the DTR's display hours one rate each (Hrs x day rate, OT x OT
// rate, ND x ND premium). Additive pays LESS than Compounded for such hours, so the field's label
// carries an info tooltip with the compliance warning. Payslips print the hours breakdown for both.
export const DEFAULT_OT_ND_CALCULATION_METHOD = "Compounded";
export const ADDITIVE_OT_ND_CALCULATION_METHOD = "Additive";

export const OT_ND_CALCULATION_METHOD_OPTIONS = [
  {
    value: "Compounded",
    label: "Compounded (DOLE-standard)",
  },
  {
    value: ADDITIVE_OT_ND_CALCULATION_METHOD,
    label: "Additive",
  },
];

// What the daily rate is divided by to get the hourly rate every payroll hour bucket is priced
// from (hrms-api RateHelper.GetHourlyRate). Fixed 8 hours is the default.
export const DEFAULT_HOURLY_RATE_DIVISOR = "Fixed8Hours";

export const HOURLY_RATE_DIVISOR_OPTIONS = [
  {
    value: "Fixed8Hours",
    label: "Fixed 8 hours (Daily Rate ÷ 8)",
  },
  {
    value: "ShiftMaxWorkingHours",
    label: "Shift's max working hours (Daily Rate ÷ shift hours)",
  },
];

// Which of an employee's payroll runs in one deduction period (a cutoff of their own payroll group)
// takes the deductions and general other income (hrms-api DeductionCarrierMode). EveryRun keeps the
// original behaviour: every run deducts.
export const DEFAULT_DEDUCTION_CARRIER_MODE = "EveryRun";

export const DEDUCTION_CARRIER_MODE_OPTIONS = [
  {
    value: "EveryRun",
    label: "Every run takes deductions (default)",
  },
  {
    value: "PrimaryClient",
    label: "The run of the employee's own client",
  },
  {
    value: "MostDays",
    label: "The run of the client worked the most days",
  },
  {
    value: "FirstRunGenerated",
    label: "Whichever run is generated first",
  },
  {
    value: "Manual",
    label: "Only runs where I choose the employee",
  },
];

export const CROSS_MONTH_STATUTORY_CREDIT_POLICY_OPTIONS = [
  {
    value: "CutoffStartMonth",
    label: "Month the cutoff starts (standard practice)",
  },
  {
    value: "CutoffEndMonth",
    label: "Month the cutoff ends (payout month)",
  },
  {
    value: "PayDate",
    label: "Explicit Pay/Release Date (entered per payroll run)",
  },
];

export const LETTERHEAD_STYLE_OPTIONS: {
  value: LetterheadStyle;
  label: string;
}[] = [
  { value: "Logo", label: "Logo only" },
  { value: "Full", label: "Full header & footer" },
  { value: "Text", label: "Text only" },
];

/** The kinds of printouts that pick their own letterhead. */
export const LETTERHEAD_DOCUMENTS = [
  { name: "payslipLetterhead", label: "Payslips" },
  { name: "billLetterhead", label: "Client bills & statements" },
  { name: "costingLetterhead", label: "Costings" },
  { name: "hrLetterhead", label: "201 file, evaluations & discipline letters" },
  { name: "reportLetterhead", label: "Payroll summary & 13th month list" },
] as const;
