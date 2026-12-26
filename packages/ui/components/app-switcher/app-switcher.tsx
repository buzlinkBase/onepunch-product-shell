import { useState } from "react";
import { Popover, Tooltip } from "antd";
import { AppstoreOutlined, CheckOutlined } from "@ant-design/icons";
import { productUrl, type ProductKey } from "@onepunch/core/products/products";
import { useMyProducts } from "@onepunch/core/products/use-my-products";
import { withCompany } from "@onepunch/core/auth/adopt-company-from-url";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { PRODUCT_ICONS } from "./product-icons";

interface AppSwitcherProps {
  /** The app this header belongs to, marked as current. */
  current: ProductKey;
}

/**
 * Moves between the One Punch apps in the company's plan and the person's role (Admin is always there): a header
 * button that opens a panel of app tiles. Hidden when there is nowhere else to go.
 */
export function AppSwitcher({ current }: AppSwitcherProps) {
  const [open, setOpen] = useState(false);
  const products = useMyProducts();
  // An impersonation session lives only in this tab of this app: another app would find no session
  // (or, worse, the operator's own refresh cookie), so there is nowhere to switch to.
  if (products.length < 2 || authStorage.isImpersonating()) return null;

  const panel = (
    <div className="w-72">
      <p className="m-0 mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
        One Punch apps
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {products.map((product) => {
          const isCurrent = product.key === current;
          return (
            <li key={product.key}>
              <button
                type="button"
                className="app-switcher-tile"
                aria-current={isCurrent}
                onClick={() => {
                  setOpen(false);
                  const url = isCurrent ? undefined : productUrl(product.key);
                  // The other app opens in this tab's company, not whichever its own tabs last used.
                  if (url) {
                    window.location.href = withCompany(
                      url,
                      authStorage.getTenantId(),
                    );
                  }
                }}
              >
                <span className="app-switcher-tile-icon">
                  {PRODUCT_ICONS[product.key]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {product.name}
                  </span>
                  <span className="block truncate text-xs text-(--text-muted)">
                    {product.description}
                  </span>
                </span>
                {isCurrent && (
                  <CheckOutlined className="mt-1 text-(--primary)" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      arrow={false}
      open={open}
      onOpenChange={setOpen}
      content={panel}
    >
      {/* The tooltip steps aside while the panel is open. */}
      <Tooltip title={open ? "" : "Switch app"}>
        <button
          type="button"
          className="header-collapse-trigger"
          aria-label="Switch app"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <AppstoreOutlined />
        </button>
      </Tooltip>
    </Popover>
  );
}
