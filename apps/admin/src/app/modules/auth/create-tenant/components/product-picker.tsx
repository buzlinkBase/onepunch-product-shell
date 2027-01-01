import { Checkbox, Form } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { productCode, type Product } from "@onepunch/core/products/products";
import { PRODUCT_ICONS } from "@onepunch/ui/components/app-switcher/product-icons";

interface ProductPickerProps {
  choices: Product[];
  /** API codes of the selected apps. */
  value: string[];
  onChange: (next: string[]) => void;
  /** One Punch picked the apps: they show as selected and nothing can be changed. */
  locked?: boolean;
  disabled?: boolean;
  error?: string;
}

/** The apps the first company starts with, as selectable cards. */
export function ProductPicker({
  choices,
  value,
  onChange,
  locked,
  disabled,
  error,
}: ProductPickerProps) {
  return (
    <Form.Item
      label="Apps"
      required={!locked}
      validateStatus={error ? "error" : ""}
      help={
        error ??
        (locked ? (
          <>
            <LockOutlined /> These apps were chosen for your account. Contact us
            to change them.
          </>
        ) : (
          "Choose one or more. You can add or remove apps later in Billing."
        ))
      }
    >
      <Checkbox.Group
        value={value}
        onChange={onChange}
        disabled={locked || disabled}
        className="mb-1! grid! w-full grid-cols-1 gap-2! sm:grid-cols-2"
      >
        {choices.map((product) => {
          const selected = value.includes(productCode(product));
          return (
            <Checkbox
              key={product.key}
              value={productCode(product)}
              className={`product-option ${selected ? "is-selected" : ""} ${
                locked && !selected ? "is-unavailable" : ""
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="app-switcher-tile-icon" aria-hidden>
                  {PRODUCT_ICONS[product.key]}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-(--text-base)">
                    {product.name}
                  </span>
                  <span className="block text-xs text-(--text-muted)">
                    {product.description}
                  </span>
                </span>
              </span>
            </Checkbox>
          );
        })}
      </Checkbox.Group>
    </Form.Item>
  );
}
