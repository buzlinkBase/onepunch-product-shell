import { describe, expect, it } from "vitest";
import { searchPermissions } from "./permission-search";
import type { Permission } from "../models/api/response/role-response.model";

const permission = (module: string, feature: string, action: string) =>
  ({
    id: `${feature}:${action}`,
    module,
    feature,
    action,
  }) as Permission;

const all = [
  permission("Setup", "Workforce Setup", "View"),
  permission("Setup", "Workforce Setup", "Edit"),
  permission("Applications", "Approval Overrides", "Reassign"),
];
const found = (search: string) => [
  ...new Set(searchPermissions(all, search).map((p) => p.feature)),
];

describe("searchPermissions", () => {
  it("returns everything without a search", () => {
    expect(searchPermissions(all, "  ")).toEqual(all);
  });

  it("finds a feature by what its hint says it covers, with all its actions", () => {
    expect(searchPermissions(all, "deployment")).toHaveLength(2);
  });

  it("matches every word, across the group, name and action", () => {
    expect(found("setup edit")).toEqual(["Workforce Setup"]);
    expect(found("reassign")).toEqual(["Approval Overrides"]);
    expect(found("setup reassign")).toEqual([]);
  });
});
