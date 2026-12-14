import { describe, expect, it } from "vitest";
import { PROFILE_FIELDS, profileCompleteness } from "./profile-completeness";

describe("profileCompleteness", () => {
  it("counts only filled fields", () => {
    const result = profileCompleteness({
      name: "Acme",
      email: "  ",
      phone: null,
      tin: "123-456-789",
    });
    expect(result.percent).toBe(Math.round((2 / PROFILE_FIELDS.length) * 100));
    expect(result.missing).toContain("Email");
    expect(result.missing).toContain("Phone");
    expect(result.missing).not.toContain("Company name");
    expect(result.missing).not.toContain("TIN");
  });

  it("is complete when every field has a value", () => {
    const details = Object.fromEntries(
      PROFILE_FIELDS.map((field) => [field.key, "x"]),
    ) as unknown as Parameters<typeof profileCompleteness>[0];
    expect(profileCompleteness(details)).toEqual({ percent: 100, missing: [] });
  });
});
