import { useState } from "react";
import { Dropdown, Spin, Tooltip, notification } from "antd";
import { BankOutlined, CheckOutlined, PlusOutlined } from "@ant-design/icons";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { authErrorMessage } from "@onepunch/core/auth/auth-error-message";
import { switchCompany } from "@onepunch/core/auth/switch-company";

interface CompanySwitcherProps {
  /** Adds "New company" at the foot of the list. */
  onNewCompany?: () => void;
}

/** The header's company switcher: the user's companies, the active one checked. */
export function CompanySwitcher({ onNewCompany }: CompanySwitcherProps) {
  const user = useAuthUser();
  const [switching, setSwitching] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const companies = user?.tenants ?? [];
  if (companies.length === 0) return null;

  const activeName =
    companies.find((c) => c.tenantId === user?.tenantId)?.name ??
    user?.tenantName ??
    "Company";

  const open = async (tenantId: string) => {
    setSwitching(tenantId);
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
      setSwitching(null);
    }
  };

  return (
    // The tooltip names the active company, but steps aside while the list is open: it would
    // otherwise sit on top of the first company.
    <Tooltip title={activeName} open={menuOpen ? false : undefined}>
      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        onOpenChange={setMenuOpen}
        menu={{
          className: "min-w-56",
          items: [
            ...companies.map((company) => {
              const active = company.tenantId === user?.tenantId;
              return {
                key: company.tenantId,
                disabled: switching !== null || active,
                onClick: active ? undefined : () => void open(company.tenantId),
                icon: active ? (
                  <CheckOutlined className="text-(--primary)" />
                ) : (
                  <BankOutlined className="opacity-40" />
                ),
                label: (
                  <span
                    className={`text-[13px] ${active ? "font-semibold text-(--primary)" : ""}`}
                  >
                    {company.name}
                  </span>
                ),
              };
            }),
            ...(onNewCompany
              ? [
                  { type: "divider" as const },
                  {
                    key: "__new-company",
                    icon: <PlusOutlined className="text-(--primary)" />,
                    label: (
                      <span className="text-[13px] font-medium text-(--primary)">
                        New company
                      </span>
                    ),
                    onClick: onNewCompany,
                  },
                ]
              : []),
          ],
        }}
      >
        <button
          type="button"
          className="header-collapse-trigger"
          aria-label="Switch company"
        >
          {switching ? <Spin size="small" /> : <BankOutlined />}
        </button>
      </Dropdown>
    </Tooltip>
  );
}
