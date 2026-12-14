import type { ReactNode } from "react";
import { Card, Skeleton } from "antd";
import { useNavigate } from "@tanstack/react-router";

interface StatTileProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** Opens this page when the tile is clicked. */
  to?: string;
  loading?: boolean;
}

/** One figure on Home: an icon, a big number and a line under it. */
export function StatTile({
  icon,
  label,
  value,
  hint,
  to,
  loading,
}: StatTileProps) {
  const navigate = useNavigate();
  return (
    <Card
      size="small"
      hoverable={Boolean(to)}
      className="h-full"
      onClick={to ? () => navigate({ to }) : undefined}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--primary-soft) text-lg text-(--primary)">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium uppercase tracking-wider text-(--text-muted)">
            {label}
          </div>
          {loading ? (
            <Skeleton active paragraph={false} title={{ width: "60%" }} />
          ) : (
            <>
              <div className="text-2xl font-semibold leading-tight text-(--text-heading)">
                {value}
              </div>
              {hint && (
                <div className="mt-1 truncate text-xs text-(--text-secondary)">
                  {hint}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
