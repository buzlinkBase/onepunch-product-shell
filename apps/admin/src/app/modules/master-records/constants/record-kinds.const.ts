import {
  FEATURE_KEYS,
  type FeatureKey,
} from "@onepunch/core/constants/entitlement-keys.const";

/** The API path segments TenantApi accepts (singular, unlike the Admin routes). */
export type RecordSlug =
  "client" | "supplier" | "consumer" | "unit" | "item-category" | "item";

/** The basic fields a kind can have besides its code, name and status. */
export type RecordField =
  | "contactPerson"
  | "email"
  | "phone"
  | "address"
  | "tin"
  | "description"
  | "parentId"
  | "unitId"
  | "barcode"
  | "brand"
  | "model";

/** What each kind of shared record has; mirrors Tenant Service's MasterRecordKinds. */
export interface RecordKindConfig {
  /** The API path segment: master-records/{slug}. */
  slug: RecordSlug;
  /** The Admin route: /records/{route}. */
  route: string;
  title: string;
  singular: string;
  info: string;
  /** Shown when the plan has any of these products. */
  features: FeatureKey[];
  /** Any of these codes; the same ones the products' own screens use. */
  permissions: { view: string[]; create: string[]; edit: string[] };
  fields: RecordField[];
  codeMax: number;
  nameMax: number;
  addressMax?: number;
  codeOptional?: boolean;
  /** The product that adds, numbers and closes these records. */
  keptBy?: string;
}

const CONTACT: RecordField[] = ["phone", "email", "address"];

const procurement = (feature: string) => ({
  view: [`procurement:${feature}:View`],
  create: [`procurement:${feature}:Create`],
  edit: [`procurement:${feature}:Edit`],
});

export const RECORD_KINDS: readonly RecordKindConfig[] = [
  {
    slug: "client",
    route: "clients",
    title: "Clients",
    singular: "client",
    info: "The companies you serve. Shared by HRIS, Accounting and Procurement; contracts, rates and billing terms stay in each app.",
    features: [FEATURE_KEYS.HRMS_CORE, FEATURE_KEYS.ACCOUNTING_CORE],
    permissions: {
      view: ["Workforce Setup:View", "accounting:Customer:View"],
      create: ["Workforce Setup:Create", "accounting:Customer:Edit"],
      edit: ["Workforce Setup:Edit", "accounting:Customer:Edit"],
    },
    fields: ["contactPerson", ...CONTACT, "tin"],
    codeMax: 48,
    nameMax: 200,
    codeOptional: true,
  },
  {
    slug: "supplier",
    route: "suppliers",
    title: "Suppliers",
    singular: "supplier",
    info: "The companies you buy from. Shared by Procurement and Accounting; accreditation, payment terms and bank details stay in each app.",
    features: [FEATURE_KEYS.PROCUREMENT_CORE, FEATURE_KEYS.ACCOUNTING_CORE],
    permissions: {
      view: ["procurement:Supplier:View", "accounting:Vendor:View"],
      create: ["procurement:Supplier:Create", "accounting:Vendor:Edit"],
      edit: ["procurement:Supplier:Edit", "accounting:Vendor:Edit"],
    },
    fields: ["contactPerson", ...CONTACT, "tin"],
    codeMax: 32,
    nameMax: 200,
  },
  {
    slug: "consumer",
    route: "consumers",
    title: "Consumers",
    singular: "consumer",
    info: "Water Works account holders. Add, connect and disconnect them in Water Works, which keeps their meter, route and balance. Other apps don't receive them.",
    features: [FEATURE_KEYS.WATERWORKS_CORE],
    permissions: {
      view: ["waterworks:Consumer:View"],
      create: [],
      edit: ["waterworks:Consumer:Edit"],
    },
    fields: CONTACT,
    codeMax: 32,
    nameMax: 200,
    addressMax: 300,
    keptBy: "Water Works",
  },
  {
    slug: "item",
    route: "items",
    title: "Items",
    singular: "item",
    info: "What you buy, stock and issue. Prices, stock levels and tracking stay in Procurement.",
    features: [FEATURE_KEYS.PROCUREMENT_CORE],
    permissions: procurement("Item"),
    fields: ["parentId", "unitId", "barcode", "brand", "model", "description"],
    codeMax: 32,
    nameMax: 200,
  },
  {
    slug: "item-category",
    route: "item-categories",
    title: "Item Categories",
    singular: "item category",
    info: "The groups items belong to. Shared with Procurement.",
    features: [FEATURE_KEYS.PROCUREMENT_CORE],
    permissions: procurement("Item Category"),
    fields: ["parentId"],
    codeMax: 16,
    nameMax: 100,
  },
  {
    slug: "unit",
    route: "units",
    title: "Units",
    singular: "unit",
    info: "What items are counted in, such as piece, box or liter. Shared with Procurement.",
    features: [FEATURE_KEYS.PROCUREMENT_CORE],
    permissions: procurement("Unit"),
    fields: [],
    codeMax: 16,
    nameMax: 100,
  },
];

export const RECORDS_ROUTE = "/records";

export function recordKind(slug: RecordSlug): RecordKindConfig {
  return RECORD_KINDS.find((k) => k.slug === slug)!;
}

export function recordKindByRoute(route: string): RecordKindConfig | undefined {
  return RECORD_KINDS.find((k) => k.route === route);
}
