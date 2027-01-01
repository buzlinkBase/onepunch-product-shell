import { describe, expect, it } from "vitest";
import { ADMIN_NAV } from "@/app/layouts/main-layout/navigation";
import { MAX_SHORTCUTS, SHORTCUT_PATHS, pickShortcuts } from "./pick-shortcuts";

const pages = ADMIN_NAV.flatMap((group) => group.items);

describe("pickShortcuts", () => {
  it("shows the preferred pages to someone who can open everything", () => {
    expect(pickShortcuts(pages).map((page) => page.path)).toEqual(
      SHORTCUT_PATHS.slice(0, MAX_SHORTCUTS),
    );
  });

  it("tops up with other pages, never Home, when some are hidden", () => {
    const few = ["/", "/company", "/billing", "/profile"].map((path) => ({
      path,
    }));
    expect(pickShortcuts(few).map((page) => page.path)).toEqual([
      "/billing",
      "/company",
      "/profile",
    ]);
  });
});
