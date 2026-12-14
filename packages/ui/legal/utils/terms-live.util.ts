/**
 * Where the app learns whether the Terms of Service are live (the Platform Console's switch):
 *
 * - `entitlements`: inside a company, the entitlements every page already loads carry it -- no
 *   Terms request at all.
 * - `public`: no company session (sign-in, sign-up, create-company), or an older server whose
 *   entitlements don't carry it, or they failed to load -- ask the public Terms (404 = not live).
 * - `waiting`: the entitlements are still loading; asking the Terms now would be a wasted request.
 */
export type TermsLiveSource = "entitlements" | "public" | "waiting";

export interface TermsLiveInputs {
  inCompany: boolean;
  entitlementsPending: boolean;
  /** `termsLive` from the entitlements; undefined when not loaded or not sent. */
  flag: boolean | undefined;
}

export function termsLiveSource({
  inCompany,
  entitlementsPending,
  flag,
}: TermsLiveInputs): TermsLiveSource {
  if (!inCompany) return "public";
  if (flag !== undefined) return "entitlements";
  return entitlementsPending ? "waiting" : "public";
}
