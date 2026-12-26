import { z } from "zod";
import type { RecordKindConfig } from "../../constants/record-kinds.const";
import type {
  MasterRecord,
  MasterRecordInput,
} from "../api/master-record.model";

const text = (max: number) =>
  z.string().trim().max(max, `Use at most ${max} characters`);

const required = (max: number, message: string) => text(max).min(1, message);

/** The form's rules for one kind; the lengths are what every product can hold. */
export function recordFormSchema(config: RecordKindConfig, isNew: boolean) {
  const needsUnit = isNew && config.fields.includes("unitId");
  return z.object({
    code:
      config.codeOptional || config.keptBy
        ? text(config.codeMax)
        : required(config.codeMax, "Code is required"),
    name: required(config.nameMax, "Name is required"),
    contactPerson: text(150),
    email: z
      .string()
      .trim()
      .max(200)
      .email("Enter a valid email address")
      .or(z.literal("")),
    phone: text(50),
    address: text(config.addressMax ?? 500),
    tin: text(32),
    description: text(1000),
    parentId: z.string(),
    unitId: needsUnit
      ? z.string().min(1, "Choose the unit the item is counted in")
      : z.string(),
    barcode: text(64),
    brand: text(100),
    model: text(100),
    isActive: z.boolean(),
  });
}

export type RecordFormValues = z.infer<ReturnType<typeof recordFormSchema>>;

export const toFormValues = (record?: MasterRecord): RecordFormValues => ({
  code: record?.code ?? "",
  name: record?.name ?? "",
  contactPerson: record?.contactPerson ?? "",
  email: record?.email ?? "",
  phone: record?.phone ?? "",
  address: record?.address ?? "",
  tin: record?.tin ?? "",
  description: record?.description ?? "",
  parentId: record?.parentId ?? "",
  unitId: record?.unitId ?? "",
  barcode: record?.barcode ?? "",
  brand: record?.brand ?? "",
  model: record?.model ?? "",
  isActive: record?.isActive ?? true,
});

// Blank text is sent as null so the server clears it.
const blankToNull = (value: string) => value.trim() || null;

export const toInput = (values: RecordFormValues): MasterRecordInput => ({
  code: blankToNull(values.code),
  name: values.name.trim(),
  contactPerson: blankToNull(values.contactPerson),
  email: blankToNull(values.email),
  phone: blankToNull(values.phone),
  address: blankToNull(values.address),
  tin: blankToNull(values.tin),
  description: blankToNull(values.description),
  parentId: blankToNull(values.parentId),
  unitId: blankToNull(values.unitId),
  barcode: blankToNull(values.barcode),
  brand: blankToNull(values.brand),
  model: blankToNull(values.model),
  isActive: values.isActive,
});
