import { describe, expect, it } from "vitest";
import { firstName, greetingFor } from "./greeting";

describe("greetingFor", () => {
  it("follows the time of day", () => {
    expect(greetingFor(0)).toBe("Good morning");
    expect(greetingFor(11)).toBe("Good morning");
    expect(greetingFor(12)).toBe("Good afternoon");
    expect(greetingFor(17)).toBe("Good afternoon");
    expect(greetingFor(18)).toBe("Good evening");
    expect(greetingFor(23)).toBe("Good evening");
  });
});

describe("firstName", () => {
  it("takes the first word", () => {
    expect(firstName("  Maria Clara Santos ")).toBe("Maria");
  });

  it("is empty without a name", () => {
    expect(firstName(undefined)).toBe("");
    expect(firstName(null)).toBe("");
    expect(firstName("   ")).toBe("");
  });
});
