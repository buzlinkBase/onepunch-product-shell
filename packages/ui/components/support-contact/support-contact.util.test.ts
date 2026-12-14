import { describe, expect, it } from "vitest";
import {
  displayUrl,
  safeUrl,
  supportChannels,
  telHref,
} from "./support-contact.util";

describe("supportChannels", () => {
  it("lists what's set, in order, with links", () => {
    expect(
      supportChannels({
        email: "help@onepunch.site",
        phone: "+63 917 123 4567",
        hours: "Mon–Fri, 8 AM–5 PM",
        url: "https://m.me/onepunch/",
      }),
    ).toEqual([
      {
        kind: "email",
        label: "help@onepunch.site",
        href: "mailto:help@onepunch.site",
      },
      { kind: "phone", label: "+63 917 123 4567", href: "tel:+639171234567" },
      {
        kind: "url",
        label: "m.me/onepunch",
        href: "https://m.me/onepunch/",
      },
      { kind: "hours", label: "Mon–Fri, 8 AM–5 PM" },
    ]);
  });

  it("leaves out blanks, and everything before it has loaded", () => {
    expect(
      supportChannels({ email: "help@x.ph", phone: " ", hours: null, url: "" }),
    ).toHaveLength(1);
    expect(supportChannels(undefined)).toEqual([]);
  });
});

describe("links", () => {
  it("keeps only digits and a leading plus for tel:", () => {
    expect(telHref("(02) 8123-4567")).toBe("tel:0281234567");
  });

  it("opens only http(s) links", () => {
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("not a link")).toBeNull();
    expect(safeUrl("http://help.onepunch.site")).toBe(
      "http://help.onepunch.site/",
    );
  });

  it("shows a link without its scheme", () => {
    expect(displayUrl("https://help.onepunch.site/")).toBe(
      "help.onepunch.site",
    );
  });
});
