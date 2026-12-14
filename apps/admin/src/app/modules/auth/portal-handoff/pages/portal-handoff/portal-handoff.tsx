import { useEffect, useState } from "react";
import { Card, Spin, Typography } from "antd";
import { CloseCircleOutlined } from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { resolveTenantDestination } from "@onepunch/core/auth/tenant-routing";

const { Title, Text } = Typography;

// The one-time code can be redeemed once, and is taken out of the address bar as soon as it is read.
// React runs effects twice in development, so the code and the exchange are kept at module level and
// both runs share them: the second run would otherwise find no code, and must not redeem it again.
const code = new URLSearchParams(window.location.search).get("code");
let exchange: Promise<void> | null = null;

/** The code itself was refused (400/401/403/404): retrying can't help. Anything else (no connection, a 5xx) can be tried again. */
function isRetryable(error: unknown): boolean {
  const status = (error as { response?: { status?: number } })?.response
    ?.status;
  return status === undefined || status >= 500 || status === 429;
}

function signInWithCode(code: string): Promise<void> {
  exchange ??= authApi
    .portalHandoff(code)
    .then((result) => {
      const claims = authStorage.getTenantClaims(result.accessToken);
      authStorage.save(result.accessToken, {
        email: result.email,
        name: result.name,
        roles: result.roles,
        permissions: result.permissions,
        tenants: result.tenants,
        tenantId: claims.tenantId || undefined,
        tenantName: claims.tenantName || undefined,
      });
    })
    .catch((error: unknown) => {
      // Let "Try again" redeem the same code once more, but only when the failure wasn't the code's fault.
      if (isRetryable(error)) exchange = null;
      throw error;
    });
  return exchange;
}

/**
 * Where the Client Portal's "Try One Punch HRIS" button sends a signed-in client user: redeems the
 * one-time code from the link, signs them in as a normal HRIS session and opens the app, so they
 * never type the password again. A link that fails falls back to the regular sign-in page.
 */
export default function PortalHandoff() {
  const [failed, setFailed] = useState(!code);
  const [attempt, setAttempt] = useState(0);
  // After a failure the exchange is cleared only when the code is still good, so that is exactly when "Try again" makes sense.
  const canRetry = failed && !!code && exchange === null;

  useEffect(() => {
    if (!code) return;

    // The code is single use: take it out of the address bar and history straight away.
    window.history.replaceState(null, "", window.location.pathname);

    signInWithCode(code)
      .then(async () => {
        const destination = await resolveTenantDestination();
        window.location.replace(destination ?? "/dashboard");
      })
      .catch(() => setFailed(true));
  }, [attempt]);

  if (!failed) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin size="large" tip="Signing in…" />
      </div>
    );
  }

  return (
    <Card className="auth-card login-card border-0">
      <div className="login-header">
        <div className="login-icon-placeholder" aria-label="Sign-in failed">
          <CloseCircleOutlined />
        </div>
        <Text className="login-kicker">One Punch HRIS</Text>
        <Title level={3} className="login-title">
          {canRetry
            ? "We couldn't sign you in"
            : "This sign-in link is no longer valid"}
        </Title>
        <Text className="login-subtitle">
          {canRetry
            ? "Something went wrong on our side. Try again, or sign in with your email and password."
            : "The link works once and only for a minute. Sign in with your email and password instead."}
        </Text>
      </div>
      <div className="flex justify-center gap-2">
        {canRetry && (
          <Button
            type="primary"
            size="large"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        )}
        <Button
          type={canRetry ? "default" : "primary"}
          size="large"
          onClick={() => window.location.replace("/login")}
        >
          Go to sign in
        </Button>
      </div>
    </Card>
  );
}
