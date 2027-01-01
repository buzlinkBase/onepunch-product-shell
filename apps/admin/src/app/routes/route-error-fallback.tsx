import { useEffect, useState } from "react";
import { Spin } from "antd";
import {
  HomeOutlined,
  ReloadOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { StatusScreen } from "@onepunch/ui/components/status-screen/status-screen";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { isServerUnavailable } from "@onepunch/core/auth/auth-refresh";
import {
  isChunkLoadError,
  reloadForNewVersion,
} from "@onepunch/core/app-update/chunk-load-recovery";

/**
 * The router's error screen. A page that failed to load because a new version was deployed
 * reloads itself once; anything else gets a friendly message with a way out, not raw error text.
 */
export function RouteErrorFallback({ error }: ErrorComponentProps) {
  const [reloading] = useState(
    () => isChunkLoadError(error) && reloadForNewVersion(),
  );

  const unavailable = isServerUnavailable(error);

  useEffect(() => {
    if (!reloading) console.error(error);
  }, [error, reloading]);

  if (reloading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3">
        <Spin size="large" />
        <p className="text-(--ant-color-text-secondary)">
          Updating to the latest version…
        </p>
      </div>
    );
  }

  return (
    <StatusScreen
      tone="warning"
      icon={<WarningOutlined />}
      title={
        unavailable ? "One Punch isn't responding" : "Something went wrong"
      }
      subtitle={
        unavailable
          ? "The server is taking too long to answer, or you're offline. You haven't been signed out. Wait a moment, then try again."
          : isChunkLoadError(error)
            ? "This page couldn't be loaded. Reload to get the latest version of the app."
            : "This page ran into a problem. Reload the page, or go back to Home."
      }
      actions={
        <>
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={() => window.location.reload()}
          >
            {unavailable ? "Try again" : "Reload page"}
          </Button>
          <Button
            icon={<HomeOutlined />}
            onClick={() => window.location.assign("/")}
          >
            Go to Home
          </Button>
        </>
      }
    >
      <SupportContact variant="inline" title="Still stuck? Contact support:" />
      {/* Local development only: the cause, so it can be fixed without opening the console. */}
      {import.meta.env.DEV && (
        <pre className="mx-auto mt-4 max-w-3xl overflow-auto whitespace-pre-wrap rounded-lg border border-(--border-subtle) p-3 text-left text-xs">
          {error instanceof Error
            ? `${error.message}\n\n${error.stack ?? ""}`
            : String(error)}
        </pre>
      )}
    </StatusScreen>
  );
}
