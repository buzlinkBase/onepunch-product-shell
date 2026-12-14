import { describe, expect, it } from "vitest";
import type {
  AutoRenewResponse,
  CheckoutResponse,
  EntitlementSnapshot,
  PaymentDueResponse,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  checkoutScreen,
  cycleLabel,
  describeCheckout,
  describeDue,
  hasDueBreakdown,
  onlinePayable,
  paymentDueAmounts,
  renewEarlyOffer,
} from "./payment";

const due: PaymentDueResponse = {
  planCode: "payroll",
  planName: "Payroll",
  billingCycle: "Monthly",
  amount: 4999,
  reason: "PlanChange",
  addOnsAmount: 0,
  creditAmount: 0,
  unusedDays: 0,
  accountCreditAmount: 0,
  extendsToUtc: null,
};

const renewal: PaymentDueResponse = {
  ...due,
  reason: "Renewal",
  extendsToUtc: "2026-12-31T16:00:00Z",
};

const autoRenewOn: AutoRenewResponse = {
  target: "Plan",
  status: "Active",
  billingCycle: "Monthly",
  paymentMethodLabel: "Visa •••• 4242",
  activatedAtUtc: null,
  nextChargeAtUtc: null,
  lastFailureAtUtc: null,
  lastFailureReason: null,
  canceledAtUtc: null,
  cancelReason: null,
};

function offerFor(
  overrides: Partial<Parameters<typeof renewEarlyOffer>[0]> = {},
) {
  return {
    earlyRenewal: renewal,
    autoRenew: [],
    entitlements: { cancelAtPeriodEnd: false } as EntitlementSnapshot,
    ...overrides,
  };
}

function checkout(overrides: Partial<CheckoutResponse> = {}): CheckoutResponse {
  return {
    id: "0199b6c2-0000-7000-8000-000000000001",
    status: "Open",
    kind: "Plan",
    planName: "Payroll",
    billingCycle: "Annual",
    amount: 49990,
    currency: "PHP",
    createdAtUtc: "2026-10-08T00:00:00Z",
    paidAtUtc: null,
    paymentMethod: null,
    autoRenew: false,
    ...overrides,
  };
}

describe("cycleLabel", () => {
  it("names the billing cycle", () => {
    expect(cycleLabel("Monthly")).toBe("Monthly");
    expect(cycleLabel("Annual")).toBe("Annual");
  });
});

describe("describeDue", () => {
  it("shows the plan, cycle and amount", () => {
    const text = describeDue(due, "PHP");
    expect(text).toContain("Payroll (Monthly)");
    expect(text).toContain("4,999.00");
  });

  it("says how much of a renewal is storage", () => {
    const text = describeDue(
      { ...due, amount: 5799, addOnsAmount: 800 },
      "PHP",
    );
    expect(text).toContain("5,799.00");
    expect(text).toContain("includes");
    expect(text).toContain("800.00 storage");
  });

  it("stays quiet about storage when there is none", () => {
    expect(describeDue(due, "PHP")).not.toContain("storage");
  });

  it("says how much an upgrade's credit took off", () => {
    const text = describeDue(
      { ...due, amount: 7418.87, creditAmount: 2580.13, unusedDays: 16 },
      "PHP",
    );
    expect(text).toContain("7,418.87");
    expect(text).toContain("after");
    expect(text).toContain("2,580.13 credit");
  });

  it("stays quiet about credit when there is none", () => {
    expect(describeDue(due, "PHP")).not.toContain("credit");
  });

  it("says how much account credit took off", () => {
    const text = describeDue(
      { ...renewal, amount: 3999, accountCreditAmount: 1000 },
      "PHP",
    );
    expect(text).toContain("3,999.00");
    expect(text).toContain("1,000.00 account credit");
  });
});

describe("paymentDueAmounts", () => {
  it("splits a plan renewal into plan, storage and total amounts", () => {
    expect(
      paymentDueAmounts({ ...due, amount: 5799, addOnsAmount: 800 }),
    ).toEqual({
      plan: 4999,
      addOns: 800,
      credit: 0,
      accountCredit: 0,
      total: 5799,
    });
  });

  it("shows an upgrade's plan at its full price, with the credit apart", () => {
    expect(
      paymentDueAmounts({
        ...due,
        amount: 8218.87,
        addOnsAmount: 800,
        creditAmount: 2580.13,
        unusedDays: 16,
      }),
    ).toEqual({
      plan: 9999,
      addOns: 800,
      credit: 2580.13,
      accountCredit: 0,
      total: 8218.87,
    });
  });

  it("keeps the full amount as the plan charge when there are no add-ons", () => {
    expect(paymentDueAmounts(due)).toEqual({
      plan: 4999,
      addOns: 0,
      credit: 0,
      accountCredit: 0,
      total: 4999,
    });
  });

  it("shows the plan at its full price, with the account credit apart", () => {
    expect(
      paymentDueAmounts({ ...renewal, amount: 0, accountCreditAmount: 4999 }),
    ).toEqual({
      plan: 4999,
      addOns: 0,
      credit: 0,
      accountCredit: 4999,
      total: 0,
    });
  });
});

describe("hasDueBreakdown", () => {
  it("itemizes a due with storage or a credit, not a plain one", () => {
    expect(hasDueBreakdown(due)).toBe(false);
    expect(hasDueBreakdown({ ...due, addOnsAmount: 800 })).toBe(true);
    expect(hasDueBreakdown({ ...due, accountCreditAmount: 100 })).toBe(true);
  });
});

describe("renewEarlyOffer", () => {
  it("offers the next period to someone who can manage billing", () => {
    expect(renewEarlyOffer(offerFor(), true)).toBe(renewal);
  });

  it("offers nothing to someone without billing rights", () => {
    expect(renewEarlyOffer(offerFor(), false)).toBeNull();
  });

  it("is only for plans without auto renew", () => {
    expect(
      renewEarlyOffer(offerFor({ autoRenew: [autoRenewOn] }), true),
    ).toBeNull();
    expect(
      renewEarlyOffer(
        offerFor({ autoRenew: [{ ...autoRenewOn, status: "Pending" }] }),
        true,
      ),
    ).toBeNull();
  });

  it("isn't offered when the plan is set to cancel, or nothing can be paid early", () => {
    expect(
      renewEarlyOffer(
        offerFor({
          entitlements: { cancelAtPeriodEnd: true } as EntitlementSnapshot,
        }),
        true,
      ),
    ).toBeNull();
    expect(renewEarlyOffer(offerFor({ earlyRenewal: null }), true)).toBeNull();
  });
});

describe("describeCheckout", () => {
  it("names how it was paid, once paid", () => {
    expect(
      describeCheckout(checkout({ status: "Paid", paymentMethod: "GCash" })),
    ).toMatch(/^Payroll \(Annual\): .*49,990\.00 via GCash$/);
  });

  it("leaves the method out while unpaid", () => {
    expect(describeCheckout(checkout())).not.toContain("via");
  });

  it("describes a storage purchase by what was bought, with no billing cycle", () => {
    const text = describeCheckout(
      checkout({
        kind: "StorageAddOn",
        planName: "2 x 50 GB storage block",
        amount: 400,
        paymentMethod: "GCash",
      }),
    );
    expect(text).toMatch(/^2 x 50 GB storage block: .*400\.00 via GCash$/);
  });

  it("uses readable names for online methods", () => {
    expect(
      describeCheckout(checkout({ paymentMethod: "OnlineBanking" })),
    ).toContain("via Online banking");
  });
});

describe("onlinePayable", () => {
  it("offers what's due to someone who can pay, when online payment is on", () => {
    expect(
      onlinePayable({ onlinePaymentEnabled: true, paymentDue: due }, true),
    ).toBe(due);
  });

  it("offers nothing when online payment is off", () => {
    expect(
      onlinePayable({ onlinePaymentEnabled: false, paymentDue: due }, true),
    ).toBeNull();
  });

  it("offers nothing to someone without billing rights", () => {
    expect(
      onlinePayable({ onlinePaymentEnabled: true, paymentDue: due }, false),
    ).toBeNull();
  });

  it("offers nothing when nothing is due", () => {
    expect(
      onlinePayable({ onlinePaymentEnabled: true, paymentDue: null }, true),
    ).toBeNull();
  });
});

describe("checkoutScreen", () => {
  const base = {
    checkoutId: "0199b6c2-0000-7000-8000-000000000001",
    isError: false,
    checkout: checkout(),
    canceled: false,
    timedOut: false,
  };

  it("can't show a payment it has no id for, or couldn't load", () => {
    expect(checkoutScreen({ ...base, checkoutId: undefined })).toBe(
      "not-found",
    );
    expect(checkoutScreen({ ...base, isError: true })).toBe("not-found");
  });

  it("confirms while loading and while the payment is still open", () => {
    expect(checkoutScreen({ ...base, checkout: undefined })).toBe("confirming");
    expect(checkoutScreen(base)).toBe("confirming");
  });

  it("says when a paid payment was kept as account credit", () => {
    const credited = checkout({ status: "Paid", keptAsCredit: true });
    expect(checkoutScreen({ ...base, checkout: credited })).toBe("credited");
  });

  it("shows a paid payment as paid, even if the payer came back by Cancel", () => {
    const paid = checkout({ status: "Paid" });
    expect(checkoutScreen({ ...base, checkout: paid })).toBe("paid");
    expect(checkoutScreen({ ...base, checkout: paid, canceled: true })).toBe(
      "paid",
    );
  });

  it("shows a page that can no longer be paid as closed", () => {
    expect(
      checkoutScreen({ ...base, checkout: checkout({ status: "Expired" }) }),
    ).toBe("closed");
    expect(
      checkoutScreen({ ...base, checkout: checkout({ status: "Failed" }) }),
    ).toBe("closed");
  });

  it("shows an unpaid page the payer backed out of as canceled", () => {
    expect(checkoutScreen({ ...base, canceled: true })).toBe("canceled");
  });

  it("says it's still waiting once it stops checking", () => {
    expect(checkoutScreen({ ...base, timedOut: true })).toBe("waiting");
  });
});
