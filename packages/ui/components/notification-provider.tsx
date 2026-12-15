import { useEffect } from "react";
import { notification } from "antd";
import type { NotificationPlacement } from "antd/es/notification/interface";
import { setNotify } from "@onepunch/core/utils/notify";

export function NotificationProvider({
  placement,
}: {
  /** Where pop-ups appear; antd's top right when left out. */
  placement?: NotificationPlacement;
}) {
  const [api, contextHolder] = notification.useNotification({ placement });

  useEffect(() => {
    setNotify(api);
  }, [api]);

  return <>{contextHolder}</>;
}
