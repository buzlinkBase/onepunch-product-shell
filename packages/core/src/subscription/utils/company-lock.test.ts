import { describe, expect, it } from "vitest";
import {
  canBackupWhileSuspended,
  canPayWhileSuspended,
  isBackupPath,
  isCompanyClosed,
  isCompanyLocked,
  isPaymentPath,
  suspendedAccessLinks,
} from "./company-lock";
import type { EntitlementSnapshot } from "../models/api/response/subscription-response.model";

const snapshot = (
  accessMode: EntitlementSnapshot["accessMode"],
): EntitlementSnapshot => ({
  tenantId: "t",
  ownerUserId: "o",
  planCode: "premium",
  planName: "Premium",
  status: accessMode === "ReadOnly" ? "Expired" : "Active",
  accessMode,
  features: {},
  limits: {},
  sources: {},
  supportTier: null,
  trialEndsAtUtc: null,
  currentPeriodEndUtc: null,
  graceEndsAtUtc: null,
  cancelAtPeriodEnd: false,
});

describe("isCompanyLocked", () => {
  it("locks members out when the owner's plan has lapsed", () => {
    expect(isCompanyLocked(snapshot("ReadOnly"), false)).toBe(true);
  });

  it("keeps the owner, admins and billing admins in, read-only (the caller passes true for each)", () => {
    expect(isCompanyLocked(snapshot("ReadOnly"), true)).toBe(false);
  });

  it("closes the company to everyone, the owner too, when an operator restricts the account", () => {
    const restricted: EntitlementSnapshot = {
      ...snapshot("Full"),
      restriction: { kind: "LegalHold", reason: null },
    };
    expect(isCompanyLocked(restricted, true)).toBe(true);
    expect(isCompanyLocked(restricted, false)).toBe(true);
  });

  it("locks no one while the plan is current, or before it loads", () => {
    expect(isCompanyLocked(snapshot("Full"), false)).toBe(false);
    expect(isCompanyLocked(undefined, false)).toBe(false);
  });
});

describe("a suspension for non-payment", () => {
  const unpaid: EntitlementSnapshot = {
    ...snapshot("ReadOnly"),
    restriction: { kind: "NonPayment", reason: null, allowsPayment: true },
  };

  it("locks everyone out, the owner included, so nothing can be exported", () => {
    expect(isCompanyLocked(unpaid, true)).toBe(true);
    expect(isCompanyLocked(unpaid, false)).toBe(true);
  });

  it("lets the owner or a billing admin reach the billing pages to pay", () => {
    expect(canPayWhileSuspended(unpaid, true)).toBe(true);
    expect(canPayWhileSuspended(unpaid, false)).toBe(false);
  });

  it("lets them pay an operator suspension only when the operator allowed it", () => {
    const payable: EntitlementSnapshot = {
      ...snapshot("Full"),
      restriction: {
        kind: "Suspended",
        reason: "Overdue",
        allowsPayment: true,
      },
    };
    const contactUs: EntitlementSnapshot = {
      ...snapshot("Full"),
      restriction: { kind: "Suspended", reason: "Abuse" },
    };
    const legalHold: EntitlementSnapshot = {
      ...snapshot("Full"),
      restriction: { kind: "LegalHold", reason: null },
    };
    expect(canPayWhileSuspended(payable, true)).toBe(true);
    expect(canPayWhileSuspended(contactUs, true)).toBe(false);
    expect(canPayWhileSuspended(legalHold, true)).toBe(false);
  });

  it("offers nothing to pay when the company is simply read-only", () => {
    expect(canPayWhileSuspended(snapshot("ReadOnly"), true)).toBe(false);
    expect(canPayWhileSuspended(undefined, true)).toBe(false);
  });
});

describe("Data Backup while suspended", () => {
  const withBackup = (allowsBackup?: boolean): EntitlementSnapshot => ({
    ...snapshot("ReadOnly"),
    restriction: { kind: "NonPayment", reason: null, allowsBackup },
  });

  it("opens only when the operator allowed it, and only for the Owner or someone given Data Backup access", () => {
    expect(canBackupWhileSuspended(withBackup(true), true)).toBe(true);
    expect(canBackupWhileSuspended(withBackup(true), false)).toBe(false);
    expect(canBackupWhileSuspended(withBackup(false), true)).toBe(false);
    expect(canBackupWhileSuspended(withBackup(undefined), true)).toBe(false);
  });

  it("offers nothing when the company is not suspended", () => {
    expect(canBackupWhileSuspended(snapshot("ReadOnly"), true)).toBe(false);
    expect(canBackupWhileSuspended(undefined, true)).toBe(false);
  });

  it("is still a locked company: only the one page opens", () => {
    expect(isCompanyLocked(withBackup(true), true)).toBe(true);
    expect(isBackupPath("/security/data-backup")).toBe(true);
    expect(isBackupPath("/security/users")).toBe(false);
    expect(isBackupPath("/security/data-backup/other")).toBe(false);
    expect(isBackupPath("/dashboard")).toBe(false);
  });
});

describe("isPaymentPath", () => {
  it("opens the billing pages but not Storage or the rest of the app", () => {
    expect(isPaymentPath("/billing")).toBe(true);
    expect(isPaymentPath("/billing/plans")).toBe(true);
    expect(isPaymentPath("/billing/payment")).toBe(true);
    expect(isPaymentPath("/billing/storage")).toBe(false);
    expect(isPaymentPath("/billing-reports")).toBe(false);
    expect(isPaymentPath("/security/data-backup")).toBe(false);
    expect(isPaymentPath("/dashboard")).toBe(false);
  });
});

describe("isCompanyClosed", () => {
  it("is closed while read-only, whoever is looking", () => {
    expect(isCompanyClosed(snapshot("ReadOnly"))).toBe(true);
  });

  it("is closed while an operator has suspended it or put it on legal hold", () => {
    for (const kind of ["Suspended", "LegalHold", "NonPayment"] as const) {
      expect(
        isCompanyClosed({
          ...snapshot("Full"),
          restriction: { kind, reason: null },
        }),
      ).toBe(true);
    }
  });

  it("is open while the plan is current, or before it loads", () => {
    expect(isCompanyClosed(snapshot("Full"))).toBe(false);
    expect(isCompanyClosed(undefined)).toBe(false);
  });
});

describe("suspendedAccessLinks", () => {
  const keys = (path: string, pay: boolean, backup: boolean) =>
    suspendedAccessLinks(path, pay, backup).map((l) => l.key);

  it("offers backup on the billing pages and pay on the backup page", () => {
    expect(keys("/billing", true, true)).toEqual(["status", "backup"]);
    expect(keys("/security/data-backup", true, true)).toEqual([
      "status",
      "pay",
    ]);
  });

  it("leaves out what isn't allowed", () => {
    expect(keys("/billing", true, false)).toEqual(["status"]);
    expect(keys("/security/data-backup", false, true)).toEqual(["status"]);
  });
});
