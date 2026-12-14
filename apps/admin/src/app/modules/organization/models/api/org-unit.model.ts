/** Tenant Service's OrgUnitKind (sent as its name). */
export type OrgUnitKind =
  "Branch" | "Department" | "Section" | "Position" | "ProjectSite";

/** One organization unit, as Tenant Service's OrgUnitData. */
export interface OrgUnit {
  id: string;
  kind: OrgUnitKind;
  code: string;
  name: string;
  shortName?: string | null;
  address?: string | null;
  contact?: string | null;
  email?: string | null;
  parentId?: string | null;
  sectionType?: string | null;
}

export type OrgUnitInput = Omit<OrgUnit, "id" | "kind">;
