import { describe, expect, it } from "vitest";
import { ADMIN_NAV } from "@/app/layouts/main-layout/navigation";
import { HELP_ARTICLES } from ".";
import { HELP_AUDIENCES } from "../constants/help-audiences.const";

// The Admin app's screens: its menu plus the pages opened from them or from emails.
const KNOWN_ROUTES = new Set([
  ...ADMIN_NAV.flatMap((group) => group.items.map((item) => item.path)),
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/accept-invite",
  "/select-tenant",
  "/create-tenant",
  "/terms",
  "/billing/plans",
  "/billing/close",
  "/billing/transfer-ownership",
  "/help",
]);
const covers = (path: string) =>
  [...KNOWN_ROUTES].some(
    (route) => route === path || route.startsWith(`${path}/`),
  );

describe("Admin help content", () => {
  it("has unique ids", () => {
    const ids = HELP_ARTICLES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only relates to guides that exist", () => {
    const ids = new Set(HELP_ARTICLES.map((a) => a.id));
    const missing = HELP_ARTICLES.flatMap((a) =>
      (a.related ?? [])
        .filter((id) => !ids.has(id))
        .map((id) => `${a.id} → ${id}`),
    );
    expect(missing).toEqual([]);
  });

  it("only links to the Admin app's own screens", () => {
    const broken = HELP_ARTICLES.flatMap((a) =>
      a.sections.flatMap((s) =>
        (s.steps ?? [])
          .map((step) => step.link?.to)
          .filter((to): to is string => !!to && !KNOWN_ROUTES.has(to))
          .map((to) => `${a.id}: ${to}`),
      ),
    );
    expect(broken).toEqual([]);
  });

  it("only matches screens that exist here", () => {
    const stale = HELP_ARTICLES.flatMap((a) =>
      (a.paths ?? [])
        .filter((path) => !covers(path))
        .map((path) => `${a.id}: ${path}`),
    );
    expect(stale).toEqual([]);
  });

  it("puts every guide in a known tab", () => {
    const tabs = new Set(HELP_AUDIENCES.map((a) => a.key));
    expect(HELP_ARTICLES.every((a) => tabs.has(a.audience))).toBe(true);
  });
});
