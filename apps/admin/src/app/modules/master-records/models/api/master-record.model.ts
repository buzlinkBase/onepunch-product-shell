/** The basic fields of a record Tenant Service keeps for every product. What a kind lacks is null. */
export interface MasterRecordInput {
  code: string | null;
  name: string;
  contactPerson: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  tin: string | null;
  description: string | null;
  /** The category an item or a category sits under. */
  parentId: string | null;
  /** The unit an item is counted in. */
  unitId: string | null;
  barcode: string | null;
  brand: string | null;
  model: string | null;
  isActive: boolean;
}

export interface MasterRecord extends MasterRecordInput {
  id: string;
}

export interface MasterRecordPage {
  items: MasterRecord[];
  total: number;
}

/** A record as a choice in a form. */
export interface MasterRecordChoice {
  id: string;
  code: string | null;
  name: string;
}

export interface MasterRecordQuery {
  search: string;
  includeInactive: boolean;
  page: number;
  pageSize: number;
}
