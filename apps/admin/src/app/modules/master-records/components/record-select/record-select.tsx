import { useDeferredValue, useState } from "react";
import { Button } from "antd";
import { AddNewSelect } from "@onepunch/ui/components/add-new-select/add-new-select";
import {
  recordKind,
  type RecordSlug,
} from "../../constants/record-kinds.const";
import { RECORD_LABEL } from "../../constants/label.const";
import type { MasterRecordChoice } from "../../models/api/master-record.model";
import {
  useRecordChoice,
  useRecordChoices,
} from "../../hooks/use-master-record-queries";

interface Props {
  id?: string;
  slug: RecordSlug;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** A record that can't be chosen: the one being edited. */
  excludeId?: string;
  onAddNew?: () => void;
}

const toOption = (choice: MasterRecordChoice) => ({
  value: choice.id,
  label: choice.code ? `${choice.code} — ${choice.name}` : choice.name,
});

/** Picks one shared record. The server searches, so long lists stay quick. */
export function RecordSelect({
  id,
  slug,
  value,
  onChange,
  disabled,
  excludeId,
  onAddNew,
}: Props) {
  const kind = recordKind(slug);
  const [search, setSearch] = useState("");
  const choices = useRecordChoices(slug, useDeferredValue(search.trim()));
  const chosen = useRecordChoice(slug, value);

  const options = (choices.data ?? [])
    .filter((choice) => choice.id !== excludeId)
    .map(toOption);
  if (chosen.data && !options.some((o) => o.value === chosen.data!.id))
    options.unshift(toOption(chosen.data));

  return (
    <AddNewSelect<string>
      addLabel={`${RECORD_LABEL.ADD_NEW} ${kind.singular}`}
      permission={kind.permissions.create}
      onAddNew={disabled ? undefined : onAddNew}
      id={id}
      className="w-full"
      value={value || undefined}
      onChange={(next?: string) => onChange(next ?? "")}
      options={options}
      showSearch={{ filterOption: false, onSearch: setSearch }}
      loading={choices.isFetching || chosen.isFetching}
      disabled={disabled}
      allowClear
      placeholder={RECORD_LABEL.CHOOSE}
      // Only reached for an id whose name hasn't arrived: never show the id itself.
      labelRender={({ label }) => label ?? "…"}
      notFoundContent={
        choices.isError ? (
          <>
            {RECORD_LABEL.CHOICES_FAILED}{" "}
            <Button
              type="link"
              size="small"
              onClick={() => void choices.refetch()}
            >
              {RECORD_LABEL.RETRY}
            </Button>
          </>
        ) : undefined
      }
    />
  );
}
