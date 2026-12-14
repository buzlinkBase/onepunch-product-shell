export type PortalModuleKey =
  | "TimeLogs"
  | "IncidentReports"
  | "Training"
  | "Quotations"
  | "DocumentVault"
  | "Manpower"
  | "Ratings"
  | "NoticeBoard";

export interface PortalClient {
  id: string;
  code: string;
  name: string;
  externalId: string | null;
  isActive: boolean;
}

export interface PortalSite {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

export interface PortalClientUser {
  id: string;
  email: string;
  fullName: string;
  /** Can use the client right now: false for someone revoked on their own, and for everyone while the client is off. */
  isActive: boolean;
  isClientAdmin: boolean;
  invitePending: boolean;
  /** Switched off on their own, so they stay off when the client comes back; false when only the client is off. */
  revokedIndividually: boolean;
  lastLoginAt: string | null;
}

export type PortalModuleSwitches = Record<string, boolean>;

export type GuardDocumentKind =
  "License" | "Clearance" | "MedicalCertificate" | "SafetyCredential" | "Other";

export interface GuardVaultRow {
  guardId: string;
  code: string;
  name: string;
  clientId: string;
  documents: number;
  nextExpiry: string | null;
  expired: number;
  expiringSoon: number;
}

export interface GuardDocument {
  id: string;
  guardId: string;
  guardName: string;
  clientId: string;
  kind: GuardDocumentKind;
  title: string;
  number: string | null;
  issuedOn: string | null;
  expiresOn: string | null;
  status: "NoExpiry" | "Valid" | "ExpiringSoon" | "Expired";
  daysToExpiry: number | null;
  fileName: string;
  uploadedBy: string;
}

export interface PortalNotice {
  id: string;
  clientId: string | null;
  title: string;
  body: string;
  pinned: boolean;
  publishAt: string;
  expiresAt: string | null;
  createdBy: string;
  state: "Scheduled" | "Live" | "Expired";
}

export interface ScoreMonth {
  period: string;
  average: number;
  count: number;
}

export interface ScorecardRow {
  kind: "Site" | "Guard";
  targetId: string;
  name: string;
  clientName: string;
  average: number;
  count: number;
  months: ScoreMonth[];
}

export interface Scorecard {
  rows: ScorecardRow[];
  comments: {
    kind: string;
    target: string;
    clientName: string;
    stars: number;
    comment: string;
    by: string;
    period: string;
  }[];
}

export type ManpowerStatus = "Pending" | "Approved" | "Declined" | "Cancelled";

export interface ManpowerRequestRow {
  id: string;
  clientId: string;
  clientName: string;
  siteId: string;
  siteName: string;
  kind: "ExtraGuards" | "ScheduleChange";
  fromDate: string;
  toDate: string;
  startTime: string | null;
  endTime: string | null;
  guardsNeeded: number;
  permanent: boolean;
  reason: string;
  details: string | null;
  status: ManpowerStatus;
  raisedBy: string;
  createdAt: string;
  decisionNote: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  dispatchedAt: string | null;
}

export interface ClientFlag {
  id: string;
  recordId: string;
  workDate: string;
  guardName: string;
  siteName: string;
  userName: string;
  comment: string;
  at: string;
  resolved: boolean;
}

/** One entry of a client's portal activity log (portal/audit). */
export interface PortalActivityEntry {
  id: string;
  /** CREATE, UPDATE, DELETE, LOGIN, LOGOUT, VIEW, EXPORT, ... */
  action: string;
  area: string;
  entityType: string | null;
  resourceId: string | null;
  userId: string | null;
  userName: string | null;
  description: string;
  timestamp: string;
  status: "SUCCESS" | "FAILED";
  ipAddress: string | null;
  clientId: string | null;
  clientName: string | null;
  kind: PortalActivityKind;
  changes: PortalActivityChange[];
}

export type PortalActivityKind = "changes" | "access" | "views";

export interface PortalActivityChange {
  property: string;
  oldValue: string | null;
  newValue: string | null;
}

export interface PortalActivityPage {
  items: PortalActivityEntry[];
  total: number;
  page: number;
  pageSize: number;
}
