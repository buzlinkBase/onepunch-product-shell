import { useState, type ReactNode } from "react";
import { Dropdown, notification } from "antd";
import { BankOutlined, LockOutlined, SwapOutlined } from "@ant-design/icons";
import {
  getProduct,
  hasProductAccess,
  productUrl,
  type Product,
  type ProductKey,
} from "@onepunch/core/products/products";
import { useMyProducts } from "@onepunch/core/products/use-my-products";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { isCompanyClosed } from "@onepunch/core/subscription/utils/company-lock";
import { withCompany } from "@onepunch/core/auth/adopt-company-from-url";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { authErrorMessage } from "@onepunch/core/auth/auth-error-message";
import { switchCompany } from "@onepunch/core/auth/switch-company";
import { Button } from "../button/button";
import { StatusScreen } from "../status-screen/status-screen";
import { PRODUCT_ICONS } from "../app-switcher/product-icons";

interface ProductGateProps {
  /** The app this page belongs to. */
  current: ProductKey;
  children: ReactNode;
}

/**
 * Keeps a person out of an app the company's plan or their role doesn't give them, e.g. after
 * switching to a company they were invited to: shows the apps they can use there, to pick from. A
 * closed company (lapsed, suspended, on hold) is left to the app's own lock screens.
 */
export function ProductGate({ current, children }: ProductGateProps) {
  const { snapshot, lockFor } = useSubscriptionState();
  const user = useAuthUser();
  const mine = useMyProducts();
  const product = getProduct(current);
  // While entitlements load (or can't be read) nothing is locked: the server still enforces.
  const notInPlan = !!product?.feature && !!lockFor([product.feature]);
  const notInRole =
    !!product &&
    !!user &&
    !hasProductAccess(product, {
      roles: user.roles ?? [],
      permissions: user.permissions ?? [],
    });

  if (
    !product ||
    !(notInPlan || notInRole) ||
    isCompanyClosed(snapshot) ||
    // An impersonation session lives only in this tab of this app.
    authStorage.isImpersonating()
  ) {
    return children;
  }
  return (
    <ProductChoice
      appName={product.name}
      notInPlan={notInPlan}
      choices={mine.filter((choice) => choice.key !== current)}
    />
  );
}

function openProduct(key: ProductKey) {
  const url = productUrl(key);
  // The other app opens in this tab's company.
  if (url) window.location.assign(withCompany(url, authStorage.getTenantId()));
}

function ProductChoice({
  appName,
  notInPlan,
  choices,
}: {
  appName: string;
  /** The company's plan lacks the app; otherwise the person's role does. */
  notInPlan: boolean;
  choices: Product[];
}) {
  const user = useAuthUser();
  const [switching, setSwitching] = useState(false);
  const company = user?.tenantName ?? "This company";
  const otherCompanies = (user?.tenants ?? []).filter(
    (t) => t.tenantId !== user?.tenantId,
  );

  const switchTo = async (tenantId: string) => {
    setSwitching(true);
    try {
      await switchCompany(tenantId);
    } catch (err) {
      notification.error({
        message: "Couldn't switch company",
        description: authErrorMessage(
          err,
          "Could not switch to the selected company. Please try again.",
        ),
      });
      setSwitching(false);
    }
  };

  return (
    <StatusScreen
      tone="warning"
      icon={<LockOutlined />}
      title={
        notInPlan
          ? `${company} doesn't include ${appName}`
          : `You don't have access to ${appName} in ${company}`
      }
      subtitle={
        choices.length > 0
          ? "Choose an app to open instead."
          : notInPlan
            ? "Switch to another company, or ask this company's owner to add it."
            : "Ask your company's admin for access, or switch to another company."
      }
      actions={
        otherCompanies.length > 0 ? (
          <Dropdown
            trigger={["click"]}
            menu={{
              className: "max-h-80 overflow-y-auto",
              items: otherCompanies.map((t) => ({
                key: t.tenantId,
                icon: <BankOutlined />,
                label: t.name,
                onClick: () => void switchTo(t.tenantId),
              })),
            }}
          >
            <Button icon={<SwapOutlined />} loading={switching}>
              Switch company
            </Button>
          </Dropdown>
        ) : undefined
      }
    >
      {choices.length > 0 && (
        <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-2 p-0">
          {choices.map((choice) => (
            <li key={choice.key}>
              <button
                type="button"
                className="app-switcher-tile"
                onClick={() => openProduct(choice.key)}
              >
                <span className="app-switcher-tile-icon">
                  {PRODUCT_ICONS[choice.key]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {choice.name}
                  </span>
                  <span className="block text-xs text-(--text-muted)">
                    {choice.description}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </StatusScreen>
  );
}
