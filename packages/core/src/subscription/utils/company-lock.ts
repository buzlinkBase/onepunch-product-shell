import type { EntitlementSnapshot } from "../models/api/response/subscription-response.model";

/**
 * Whether the current company is closed to this person. Two ways:
 * - an operator suspended the account or put it on legal hold: closed to everyone, the owner
 *   included (they only see why);
 * - the owner's plan lapsed (read-only) and they're not the owner, an admin or a billing admin, who keep
 *   read-only access to look, export and pay.
 * The server applies the same rule (SubscriptionAccessPolicy) to every request.
 */
export function isCompanyLocked(
  snapshot: EntitlementSnapshot | undefined,
  /** Owner, admin or billing admin: may still read while the plan is lapsed. */
  canViewBilling: boolean,
): boolean {
  if (snapshot?.restriction) return true;
  return snapshot?.accessMode === "ReadOnly" && !canViewBilling;
}

/**
 * Whether the owner or a billing admin may still reach the billing pages of a suspended company to
 * pay: a suspension for non-payment, or one the operator allowed the owner to pay away. Everything
 * else stays closed to them, and to everyone else.
 */
export function canPayWhileSuspended(
  snapshot: EntitlementSnapshot | undefined,
  canViewBilling: boolean,
): boolean {
  return canViewBilling && snapshot?.restriction?.allowsPayment === true;
}

/**
 * Whether this person may still reach Data Backup of a suspended company: the operator allowed it for this
 * suspension (per account, or for all by a platform setting) and they are the Owner or hold Data Backup access.
 * Nothing else opens. `mayBackup` is that person check.
 */
export function canBackupWhileSuspended(
  snapshot: EntitlementSnapshot | undefined,
  mayBackup: boolean,
): boolean {
  return mayBackup && snapshot?.restriction?.allowsBackup === true;
}

/** The one page a suspended company's owner may open to download a backup. */
export function isBackupPath(pathname: string): boolean {
  return pathname === "/security/data-backup";
}

/** The billing pages a suspended company's owner may open to pay (not Storage, which needs the app). */
export function isPaymentPath(pathname: string): boolean {
  return (
    pathname === "/billing" ||
    (pathname.startsWith("/billing/") &&
      !pathname.startsWith("/billing/storage"))
  );
}

export interface SuspendedAccessLink {
  key: "status" | "pay" | "backup";
  to: string;
}

/**
 * The links shown on the Billing and Data Backup pages of a suspended company, where the menu is
 * hidden: back to the account-status screen, plus whichever of Pay and Backup is allowed and isn't
 * the page already open.
 */
export function suspendedAccessLinks(
  pathname: string,
  canPay: boolean,
  canBackup: boolean,
): SuspendedAccessLink[] {
  const links: SuspendedAccessLink[] = [{ key: "status", to: "/" }];
  if (canPay && !isPaymentPath(pathname))
    links.push({ key: "pay", to: "/billing" });
  if (canBackup && !isBackupPath(pathname))
    links.push({ key: "backup", to: "/security/data-backup" });
  return links;
}

/**
 * Whether the company takes no changes at all, for anyone: its plan lapsed (read-only) or an
 * operator suspended it / put it on legal hold. The UI hides every write action then, and the
 * header keeps only the company switcher -- the server refuses the writes either way.
 */
export function isCompanyClosed(
  snapshot: EntitlementSnapshot | undefined,
): boolean {
  return !!snapshot?.restriction || snapshot?.accessMode === "ReadOnly";
}
