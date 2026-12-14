import { Card } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { ADMIN_NAV, canSeeNavItem } from "@/app/layouts/main-layout/navigation";
import { HOME_LABEL } from "../../constants/label.const";

/** Every menu page this person may open (Home itself aside), as tiles. */
export function QuickLinks() {
  useAuthUser(); // re-check permissions when the session changes
  const navigate = useNavigate();
  const { lockFor } = useSubscriptionState();

  const links = ADMIN_NAV.flatMap((group) =>
    group.items
      .filter(
        (item) =>
          item.path !== "/" &&
          canSeeNavItem(item, (feature) => !!lockFor([feature])),
      )
      .map((item) => ({ ...item, group: group.label })),
  );

  return (
    <Card title={HOME_LABEL.SHORTCUTS} size="small">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((link) => (
          <button
            key={link.path}
            type="button"
            onClick={() => navigate({ to: link.path })}
            className="group flex cursor-pointer items-center gap-3 rounded-lg border border-(--border-subtle) bg-transparent p-3 text-left transition-colors hover:border-(--primary) hover:bg-(--bg-hover)"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--primary-soft) text-(--primary)">
              {link.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-(--text-heading)">
                {link.label}
              </span>
              <span className="block truncate text-xs text-(--text-muted)">
                {link.group}
              </span>
            </span>
            <RightOutlined className="text-xs text-(--text-muted) transition-transform group-hover:translate-x-0.5 group-hover:text-(--primary)" />
          </button>
        ))}
      </div>
    </Card>
  );
}
