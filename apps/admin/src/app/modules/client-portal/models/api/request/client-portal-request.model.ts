/** A client as HRIS keeps it; the portal's copy carries this same id. */
export interface HrisClientRef {
  id: string;
  code: string;
  name: string;
}

export interface InviteClientAdminRequest {
  email: string;
  fullName: string;
  roleIds: string[];
  siteIds: string[];
  makeClientAdmin: boolean;
  /** Invite for an HRIS client the portal may not have yet: the portal creates it first. */
  hrisClient?: HrisClientRef;
}

/** Filters for the portal activity log; dates are YYYY-MM-DD, both included. */
export interface PortalActivityQuery {
  clientId?: string;
  from?: string;
  to?: string;
  kind?: "changes" | "access" | "views";
  search?: string;
  page: number;
  pageSize: number;
}
