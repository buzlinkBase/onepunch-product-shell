import { useState } from "react";
import { Button, Form } from "antd";
import { AddNewSelect } from "@onepunch/ui/components/add-new-select/add-new-select";
import { OrgUnitFormModal } from "@/app/modules/organization/components/org-unit-form-modal/org-unit-form-modal";
import {
  ORG_UNIT_LABEL,
  type OrgUnitKindConfig,
} from "@/app/modules/organization/constants/org-unit-kinds.const";
import type { useOrgUnits } from "@/app/modules/organization/hooks/use-org-unit-queries";
import { EMPLOYEE_LABEL, unitMessages } from "../../constants/label.const";

interface Props {
  label: string;
  /** The kind of unit, for adding one from here. */
  config: OrgUnitKindConfig;
  /** The list's query, so the field can say why a unit isn't there and ask again. */
  units: ReturnType<typeof useOrgUnits>;
  value?: string;
  onChange: (value: string) => void;
}

type UnitState = "ready" | "loading" | "failed" | "removed";

/** Picks one organization unit. The stored id is never shown: the field explains it instead. */
export function UnitSelect({ label, config, units, value, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  const { data, isFetching, refetch } = units;
  const messages = unitMessages(label);
  const state: UnitState = !data
    ? isFetching
      ? "loading"
      : "failed"
    : value && !data.some((u) => u.id === value)
      ? "removed"
      : "ready";

  const help = {
    ready: undefined,
    loading: undefined,
    failed: (
      <>
        {messages.failed}{" "}
        <Button type="link" size="small" onClick={() => void refetch()}>
          {EMPLOYEE_LABEL.RETRY}
        </Button>
      </>
    ),
    removed: messages.removed,
  }[state];

  return (
    <Form.Item label={label} help={help} validateStatus={help && "warning"}>
      <AddNewSelect<string>
        addLabel={`${ORG_UNIT_LABEL.ADD} new ${config.singular}`}
        permission="Organization Setup:Create"
        onAddNew={() => setAdding(true)}
        value={value || undefined}
        onChange={(next) => onChange(next ?? "")}
        options={data?.map((u) => ({
          label: `${u.code} — ${u.name}`,
          value: u.id,
        }))}
        loading={isFetching}
        // Only reached for an id that isn't in the list.
        labelRender={({ label: found }) =>
          found ??
          (state === "loading" ? EMPLOYEE_LABEL.LOADING : messages.unknown)
        }
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder={
          state === "loading" ? EMPLOYEE_LABEL.LOADING : EMPLOYEE_LABEL.NONE
        }
      />
      {adding && (
        <OrgUnitFormModal
          config={config}
          open
          onClose={() => setAdding(false)}
          onSaved={onChange}
        />
      )}
    </Form.Item>
  );
}
