import { useState, type ComponentProps } from "react";
import { Divider, Select } from "antd";
import type { DefaultOptionType } from "antd/es/select";
import { ExportOutlined, PlusOutlined } from "@ant-design/icons";
import { Button } from "../button/button";
import { useHasPermission } from "@onepunch/core/hooks/use-has-permission";

type AddNewSelectProps<V, O extends DefaultOptionType> = Omit<
  ComponentProps<typeof Select<V, O>>,
  "open" | "onOpenChange" | "popupRender"
> & {
  addLabel: string;
  /** Any of these shows the action. */
  permission: string | string[];
  /** Leave out where nothing can be added: it is then a plain Select. */
  onAddNew?: () => void;
  /** The action opens another app. */
  external?: boolean;
};

/** A Select with an "Add new" action pinned above its options. */
export function AddNewSelect<
  V,
  O extends DefaultOptionType = DefaultOptionType,
>({
  addLabel,
  permission,
  onAddNew,
  external,
  ...props
}: AddNewSelectProps<V, O>) {
  const mayAdd = useHasPermission(...[permission].flat());
  const [open, setOpen] = useState(false);
  const addNew = mayAdd ? onAddNew : undefined;

  return (
    <Select<V, O>
      {...props}
      open={open}
      onOpenChange={setOpen}
      popupRender={(menu) =>
        addNew ? (
          <>
            <Button
              type="text"
              block
              className="justify-start!"
              icon={external ? <ExportOutlined /> : <PlusOutlined />}
              // Keeps the search box focused, so the dropdown stays open until the click.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                addNew();
              }}
            >
              {addLabel}
            </Button>
            <Divider className="my-1!" />
            {menu}
          </>
        ) : (
          menu
        )
      }
    />
  );
}
