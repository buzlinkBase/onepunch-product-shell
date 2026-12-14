import { describe, expect, it } from "vitest";
import {
  ORG_UNIT_KINDS,
  orgUnitKind,
  orgUnitKindByRoute,
} from "./org-unit-kinds.const";

describe("ORG_UNIT_KINDS", () => {
  it("gives every kind its own route and API path", () => {
    const routes = ORG_UNIT_KINDS.map((k) => k.route);
    const slugs = ORG_UNIT_KINDS.map((k) => k.slug);
    expect(new Set(routes).size).toBe(routes.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("only nests a kind under a kind that exists", () => {
    for (const config of ORG_UNIT_KINDS) {
      if (config.parent) expect(orgUnitKind(config.parent.kind)).toBeDefined();
    }
  });

  it("finds a kind from its route, and nothing for an unknown one", () => {
    expect(orgUnitKindByRoute("project-sites")?.kind).toBe("ProjectSite");
    expect(orgUnitKindByRoute("nope")).toBeUndefined();
  });
});
