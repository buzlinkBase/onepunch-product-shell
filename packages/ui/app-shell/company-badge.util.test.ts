import { describe, expect, it } from "vitest";
import {
  companyBadgeText,
  companyBadgeTextClass,
  getInitials,
} from "./company-badge.util";

const COMPANY = "JDA SECURITY SERVICES INC";

describe("getInitials", () => {
  it("takes the first letter of the first two words", () => {
    expect(getInitials(COMPANY)).toBe("JS");
    expect(getInitials("  acme   corp ")).toBe("AC");
    expect(getInitials("Acme")).toBe("A");
  });

  it("falls back to OP for a blank name", () => {
    expect(getInitials("   ")).toBe("OP");
  });
});

describe("companyBadgeText", () => {
  it("uses the company's short name when set", () => {
    expect(companyBadgeText(" JDA ", COMPANY)).toBe("JDA");
  });

  it("falls back to the initials when the short name is blank", () => {
    expect(companyBadgeText("", COMPANY)).toBe("JS");
    expect(companyBadgeText("  ", COMPANY)).toBe("JS");
    expect(companyBadgeText(null, COMPANY)).toBe("JS");
    expect(companyBadgeText(undefined, COMPANY)).toBe("JS");
  });
});

describe("companyBadgeTextClass", () => {
  it("shrinks the font as the text gets longer", () => {
    expect(companyBadgeTextClass("JS")).toBe("text-base");
    expect(companyBadgeTextClass("JDA")).toBe("text-sm");
    expect(companyBadgeTextClass("JDSS")).toBe("text-xs");
  });
});
