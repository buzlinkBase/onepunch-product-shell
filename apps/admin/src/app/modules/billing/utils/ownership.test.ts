import { describe, expect, it } from "vitest";
import {
  candidateLabel,
  candidateSearchText,
  isOwnEmail,
  joinCompanies,
} from "./ownership";

const candidate = {
  userId: "u1",
  name: "Ana Cruz",
  email: "ana@acme.ph",
  companies: ["Acme Main", "Acme North"],
};

describe("candidateLabel", () => {
  it("shows the name and email", () => {
    expect(candidateLabel(candidate)).toBe("Ana Cruz (ana@acme.ph)");
  });

  it("falls back to the email when no name is on file", () => {
    expect(candidateLabel({ ...candidate, name: "  " })).toBe("ana@acme.ph");
    expect(candidateLabel({ ...candidate, name: null })).toBe("ana@acme.ph");
  });
});

describe("candidateSearchText", () => {
  it("matches the name, email and companies", () => {
    const text = candidateSearchText(candidate);
    expect(text).toContain("ana cruz");
    expect(text).toContain("ana@acme.ph");
    expect(text).toContain("acme north");
  });
});

describe("isOwnEmail", () => {
  it("ignores case and spaces", () => {
    expect(isOwnEmail(" Owner@Acme.ph ", "owner@acme.ph")).toBe(true);
  });

  it("refuses another email, or when the session has none", () => {
    expect(isOwnEmail("ana@acme.ph", "owner@acme.ph")).toBe(false);
    expect(isOwnEmail("", undefined)).toBe(false);
  });
});

describe("joinCompanies", () => {
  it("reads naturally for one, two and more", () => {
    expect(joinCompanies([])).toBe("");
    expect(joinCompanies(["A"])).toBe("A");
    expect(joinCompanies(["A", "B"])).toBe("A and B");
    expect(joinCompanies(["A", "B", "C"])).toBe("A, B and C");
  });
});
