import type { TenantSummary } from "./tenant-summary.model";

/** An impersonated session as AuthApi hands it over after the one-time code is redeemed. */
export interface ImpersonationSessionResponse {
  accessToken: string;
  /** ISO time the session hard-ends; there is no refresh. */
  expiry: string;
  sessionId: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  tenants: TenantSummary[];
  operatorEmail: string;
  /** True when every change this session attempts is refused; false when it has the user's full access. */
  readOnly: boolean;
}
