import { describe, expect, it } from "vitest";
import { ADMIN_NAV } from "../navigation";
import {
  browsePalettePages,
  collectPalettePages,
  searchPalettePages,
} from "./palette-search";

const pages = collectPalettePages(ADMIN_NAV);
const paths = (query: string) =>
  searchPalettePages(pages, query).map((page) => page.path);

describe("searchPalettePages", () => {
  it("lists every menu page for an empty query", () => {
    expect(paths("  ")).toEqual(
      ADMIN_NAV.flatMap((group) => group.items.map((item) => item.path)),
    );
  });

  it("puts label matches before group matches", () => {
    expect(paths("users")[0]).toBe("/security/users");
    expect(paths("users")).toContain("/security/roles");
  });

  it("needs every word to match, in any order or case", () => {
    expect(paths("USERS invite")).toEqual(["/security/users/invite"]);
    expect(paths("users zzzz")).toEqual([]);
  });
});

describe("browsePalettePages", () => {
  it("puts pinned then recent pages above the whole menu", () => {
    const result = browsePalettePages(pages, {
      pinned: ["/billing"],
      recent: ["/security/users", "/billing", "/employees"],
      currentPath: "/security/users",
    });
    expect(result.slice(0, 2).map((p) => [p.group, p.path])).toEqual([
      ["Pinned", "/billing"],
      ["Recent", "/employees"],
    ]);
    expect(result.slice(2)).toEqual(pages);
  });

  it("drops pages the person can no longer open", () => {
    expect(
      browsePalettePages(pages, { pinned: ["/gone"], recent: ["/gone-too"] }),
    ).toEqual(pages);
  });
});
