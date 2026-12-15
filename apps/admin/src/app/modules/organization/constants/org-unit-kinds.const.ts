import type { OrgUnitKind } from "../models/api/org-unit.model";

/** The API path segments TenantApi accepts (singular, unlike the Admin routes). */
export type OrgUnitSlug =
  "branch" | "department" | "section" | "position" | "project-site";

/** What each kind of organization unit has; mirrors Tenant Service's OrgUnitKinds. */
export interface OrgUnitKindConfig {
  kind: OrgUnitKind;
  /** The API path segment: org-units/{slug}. */
  slug: OrgUnitSlug;
  /** The Admin route: /organization/{route}. */
  route: string;
  title: string;
  singular: string;
  /** What the unit sits under, if anything. */
  parent?: { kind: OrgUnitKind; label: string };
  hasAddress?: boolean;
  hasBranchContacts?: boolean;
}

export const ORG_UNIT_KINDS: readonly OrgUnitKindConfig[] = [
  {
    kind: "Branch",
    slug: "branch",
    route: "branches",
    title: "Branches",
    singular: "branch",
    hasAddress: true,
    hasBranchContacts: true,
  },
  {
    kind: "Department",
    slug: "department",
    route: "departments",
    title: "Departments",
    singular: "department",
    parent: { kind: "Department", label: "Parent department" },
  },
  {
    kind: "Section",
    slug: "section",
    route: "sections",
    title: "Sections",
    singular: "section",
    parent: { kind: "Department", label: "Department" },
  },
  {
    kind: "Position",
    slug: "position",
    route: "positions",
    title: "Positions",
    singular: "position",
  },
  {
    kind: "ProjectSite",
    slug: "project-site",
    route: "project-sites",
    title: "Project sites",
    singular: "project site",
    parent: { kind: "Branch", label: "Branch" },
    hasAddress: true,
  },
];

export function orgUnitKind(kind: OrgUnitKind): OrgUnitKindConfig {
  return ORG_UNIT_KINDS.find((k) => k.kind === kind)!;
}

export function orgUnitKindByRoute(
  route: string,
): OrgUnitKindConfig | undefined {
  return ORG_UNIT_KINDS.find((k) => k.route === route);
}

export const ORG_UNIT_LABEL = {
  INFO: "Shared by every One Punch app. HRIS adds its own details (heads, geofences, rates) to each.",
  CODE: "Code",
  NAME: "Name",
  SHORT_NAME: "Short name",
  ADDRESS: "Address",
  CONTACT: "Contact number",
  EMAIL: "Email",
  NONE: "None",
  ADD: "Add",
  EDIT: "Edit",
  DELETE: "Delete",
  SAVE: "Save",
  CANCEL: "Cancel",
  SEARCH: "Search code or name",
  SAVED: "Saved",
  DELETED: "Deleted",
  SAVE_FAILED: "Couldn't save",
  DELETE_FAILED: "Couldn't delete",
  TRY_AGAIN: "Nothing was changed. Please try again.",
  LOAD_FAILED:
    "The organization can't be loaded right now. Please try again in a moment.",
};
