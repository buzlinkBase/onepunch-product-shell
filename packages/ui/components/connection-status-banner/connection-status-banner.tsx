import { useEffect, useState } from "react";
import { Alert, Space } from "antd";
import { Button } from "../button/button";
import {
  DisconnectOutlined,
  ReloadOutlined,
  CloudSyncOutlined,
} from "@ant-design/icons";
import type { Query } from "@tanstack/react-query";
import { queryClient } from "@onepunch/core/query-client";
import { useConnectionStore } from "@onepunch/core/stores/connection.store";
import { unreachableMessage } from "@onepunch/core/http/service-registry";
import { outageRetryDelayMs } from "./outage-retry.util";

const failed = (query: Query) => query.state.status === "error";

// While a server looks unreachable, quietly retries what failed on screen (or, when nothing on
// screen failed, what is on screen), so the banner clears itself the moment the server comes back
// without the user having to do anything. Backing off, so a long outage isn't hammered.
function retryFailedQueries(): Promise<void> {
  const anyFailed = queryClient
    .getQueryCache()
    .findAll({ type: "active" })
    .some(failed);
  return queryClient.refetchQueries({
    type: "active",
    ...(anyFailed ? { predicate: failed } : {}),
  });
}

export function ConnectionStatusBanner() {
  const isOffline = useConnectionStore((s) => s.isOffline);
  const unreachableServices = useConnectionStore((s) => s.unreachableServices);
  const isServerUnreachable = unreachableServices.length > 0;
  const setOffline = useConnectionStore((s) => s.setOffline);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [setOffline]);

  const retry = async () => {
    setIsRetrying(true);
    try {
      await queryClient.refetchQueries({ type: "active" });
    } finally {
      setIsRetrying(false);
    }
  };

  // Only auto-retry the "server unreachable" case — if the browser itself is offline there's
  // no point hammering the API until the `online` event fires above.
  useEffect(() => {
    if (!isServerUnreachable || isOffline) return;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      timer = setTimeout(() => {
        retryFailedQueries().catch(() => {});
        attempt += 1;
        schedule();
      }, outageRetryDelayMs(attempt));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [isServerUnreachable, isOffline]);

  if (!isOffline && !isServerUnreachable) return null;

  return (
    <div>
      <Alert
        banner
        type={isOffline ? "error" : "warning"}
        icon={isOffline ? <DisconnectOutlined /> : <CloudSyncOutlined spin />}
        showIcon
        message={
          <Space size="middle" wrap className="w-full">
            <span>
              {isOffline
                ? "You're offline — check your internet connection."
                : `${unreachableMessage(unreachableServices)} We'll keep retrying automatically.`}
            </span>
            {!isOffline && (
              <Button
                size="small"
                icon={<ReloadOutlined />}
                onClick={retry}
                loading={isRetrying}
              >
                Retry now
              </Button>
            )}
          </Space>
        }
      />
    </div>
  );
}
