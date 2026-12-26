import { describe, expect, it } from "vitest";
import {
  ADMIN_NAV,
  canSeeNavItem,
  findNavItem,
} from "@/app/layouts/main-layout/navigation";
import {
  RECORD_KINDS,
  RECORDS_ROUTE,
  recordKind,
  recordKindByRoute,
} from "./record-kinds.const";
import {
  recordFormSchema,
  toFormValues,
  toInput,
} from "../models/forms/record-form.schema";

describe("RECORD_KINDS", () => {
  it("gives every kind its own route and API path", () => {
    expect(new Set(RECORD_KINDS.map((k) => k.route)).size).toBe(6);
    expect(new Set(RECORD_KINDS.map((k) => k.slug)).size).toBe(6);
    expect(recordKindByRoute("item-categories")?.slug).toBe("item-category");
    expect(recordKindByRoute("nope")).toBeUndefined();
  });

  it("puts every kind in the menu with an icon, its permissions and its products", () => {
    for (const kind of RECORD_KINDS) {
      const item = findNavItem(`${RECORDS_ROUTE}/${kind.route}`);
      expect(item).toMatchObject({
        label: kind.title,
        permission: kind.permissions.view,
        anyFeature: kind.features,
      });
      expect(item?.icon).toBeTruthy();
    }
    expect(ADMIN_NAV.every((group) => group.flat || group.icon)).toBe(true);
  });

  it("shows a page while any one of its products is in the plan", () => {
    const page = { label: "", path: "/x", icon: null };
    const suppliers = {
      ...page,
      anyFeature: recordKind("supplier").features,
    };
    expect(canSeeNavItem(suppliers, () => true)).toBe(false);
    expect(canSeeNavItem(suppliers, (f) => f !== "accounting.core")).toBe(true);
    expect(canSeeNavItem(page, () => true)).toBe(true);
  });
});

describe("recordFormSchema", () => {
  const check = (slug: Parameters<typeof recordKind>[0], isNew: boolean) => {
    const result = recordFormSchema(recordKind(slug), isNew).safeParse({
      ...toFormValues(),
      name: "Name",
    });
    return result.success
      ? []
      : result.error.issues.map((issue) => String(issue.path[0]));
  };

  it("asks for a code where the kind needs one, and a unit for a new item", () => {
    expect(check("client", true)).toEqual([]);
    expect(check("consumer", false)).toEqual([]);
    expect(check("supplier", true)).toEqual(["code"]);
    expect(check("item", true)).toEqual(["code", "unitId"]);
    expect(check("item", false)).toEqual(["code"]);
  });

  it("sends blank text as null and keeps what it was given", () => {
    const input = toInput({ ...toFormValues(), name: " Acme ", tin: " " });
    expect(input).toMatchObject({ name: "Acme", tin: null, isActive: true });
  });
});
