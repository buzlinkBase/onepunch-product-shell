import { describe, expect, it } from "vitest";
import {
  buildBrandPalette,
  contrastRatio,
  getReadableOnColor,
  isValidHexColor,
} from "./brand-palette";

describe("buildBrandPalette", () => {
  it("returns the original teal palette when no color is set", () => {
    const light = buildBrandPalette(null, "light");
    const dark = buildBrandPalette(undefined, "dark");
    expect(light.primary).toBe("#22B593");
    expect(light.cssVars).toEqual({});
    expect(dark.primary).toBe("#1DA081");
    expect(dark.accentFill).toBe("#115e4e");
  });

  it("ignores invalid colors", () => {
    expect(buildBrandPalette("teal", "light").primary).toBe("#22B593");
    expect(buildBrandPalette("#12345", "dark").primary).toBe("#1DA081");
  });

  it("derives the palette from a custom color in light mode", () => {
    const p = buildBrandPalette("#7c3aed", "light");
    expect(p.primary).toBe("#7c3aed");
    expect(p.cssVars["--primary"]).toBe("#7c3aed");
    expect(p.cssVars["--primary-rgb"]).toBe("124, 58, 237");
    expect(p.bgSelected).not.toBe("#e6f8f2");
  });

  it("darkens colors that are too light for white text", () => {
    const p = buildBrandPalette("#ffeb3b", "light");
    expect(contrastRatio(p.primary, "#ffffff")).toBeGreaterThanOrEqual(3);
  });

  it("keeps a dark-mode accent readable on dark surfaces", () => {
    const p = buildBrandPalette("#0a0a3c", "dark");
    expect(contrastRatio(p.primary, "#1c1c1e")).toBeGreaterThan(2);
    expect(p.cssVars["--accent-fill"]).toBe(p.accentFill);
  });
});

describe("helpers", () => {
  it("validates hex colors", () => {
    expect(isValidHexColor("#AbCdEf")).toBe(true);
    expect(isValidHexColor("#abc")).toBe(false);
    expect(isValidHexColor(null)).toBe(false);
  });

  it("picks readable text", () => {
    expect(getReadableOnColor("#000000")).toBe("#ffffff");
    expect(getReadableOnColor("#ffffff")).toBe("#111113");
  });
});
