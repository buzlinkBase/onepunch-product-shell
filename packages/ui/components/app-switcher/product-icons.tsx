import type { ReactNode } from "react";
import {
  CloudOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import type { ProductKey } from "@onepunch/core/products/products";

/** Each One Punch app's icon: the app switcher and the Admin app's Home show them. */
export const PRODUCT_ICONS: Record<ProductKey, ReactNode> = {
  admin: <SettingOutlined />,
  hris: <TeamOutlined />,
  accounting: <WalletOutlined />,
  procurement: <ShoppingCartOutlined />,
  waterworks: <CloudOutlined />,
};
