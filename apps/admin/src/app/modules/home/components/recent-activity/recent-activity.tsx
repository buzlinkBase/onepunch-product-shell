import dayjs from "dayjs";
import { Button, Card, Empty, Skeleton, Tag } from "antd";
import { useNavigate } from "@tanstack/react-router";
import {
  AUDIT_ACTION_COLORS,
  AUDIT_SOURCE_LABELS,
} from "@/app/modules/security/audit/constants/label.const";
import { HOME_LABEL } from "../../constants/label.const";
import { useRecentActivity } from "../../hooks/use-home-queries";

/** The company's latest audit entries, for people who may open the Audit Trail. */
export function RecentActivity() {
  const navigate = useNavigate();
  const { data, isLoading } = useRecentActivity(true);
  const items = data?.items ?? [];

  return (
    <Card
      title={HOME_LABEL.ACTIVITY}
      size="small"
      extra={
        <Button type="link" onClick={() => navigate({ to: "/security/audit" })}>
          {HOME_LABEL.ACTIVITY_VIEW_ALL}
        </Button>
      }
    >
      {isLoading ? (
        <Skeleton active />
      ) : items.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={HOME_LABEL.ACTIVITY_EMPTY}
        />
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 border-b border-(--border-subtle) py-2 last:border-b-0"
            >
              <Tag
                color={AUDIT_ACTION_COLORS[item.action] ?? "default"}
                className="m-0 mt-0.5 w-20 text-center"
              >
                {item.action}
              </Tag>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-(--text-heading)">
                  {item.description || item.module}
                </div>
                <div className="truncate text-xs text-(--text-muted)">
                  {item.userName || HOME_LABEL.ACTIVITY_SOMEONE}
                  {item.source &&
                    ` · ${AUDIT_SOURCE_LABELS[item.source] ?? item.source}`}
                  {` · ${dayjs(item.timestamp).format("MMM D, h:mm A")}`}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
