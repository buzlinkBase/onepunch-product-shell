import { Dropdown, Tooltip } from "antd";
import { AppstoreOutlined, CheckOutlined } from "@ant-design/icons";
import {
  availableProducts,
  type ProductKey,
} from "@onepunch/core/products/products";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { Button } from "../button/button";

interface AppSwitcherProps {
  /** The app this header belongs to, marked as current. */
  current: ProductKey;
}

/**
 * Moves between the One Punch apps the company's plan includes (Admin is always there). Hidden
 * when there is nowhere else to go.
 */
export function AppSwitcher({ current }: AppSwitcherProps) {
  const { lockFor } = useSubscriptionState();
  const products = availableProducts((feature) => !lockFor([feature]));
  if (products.length < 2) return null;

  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        items: products.map((product) => ({
          key: product.key,
          label: (
            <span className="flex items-center justify-between gap-6">
              {product.name}
              {product.key === current && (
                <CheckOutlined className="text-(--primary)" />
              )}
            </span>
          ),
        })),
        onClick: ({ key }) => {
          if (key === current) return;
          const target = products.find((product) => product.key === key);
          if (target?.url) window.location.href = target.url;
        },
      }}
    >
      <Tooltip title="Switch app">
        <Button type="text" icon={<AppstoreOutlined />} aria-label="Switch app">
          {/* The label goes on small screens, where the header has no room. */}
          <span className="max-sm:hidden">Apps</span>
        </Button>
      </Tooltip>
    </Dropdown>
  );
}
