import type { AxiosInstance } from "axios";
import { authStorage } from "../../auth/auth-storage";
import { refreshAccessToken } from "../../auth/auth-refresh";
import {
  CompanyChangedError,
  restartInCurrentCompany,
} from "../../auth/company-notice";

declare module "axios" {
  interface AxiosRequestConfig {
    /**
     * A public endpoint asked as nobody: no token is sent and the sign-in this browser holds is
     * neither renewed nor ended. For pages that must open whoever is, or was, signed in here.
     */
    _anonymous?: boolean;
  }
}

/**
 * Whether a token is for the company this tab says it is working in. The two are always saved
 * together, so a mismatch means something went wrong: the request is refused rather than sent for a
 * company the page isn't showing. A side without a company (still choosing one) can't mismatch.
 */
export function tokenMatchesTabCompany(
  token: string,
  tabTenantId: string | null | undefined,
): boolean {
  const claim = authStorage.getTenantClaims(token).tenantId;
  return !claim || !tabTenantId || claim === tabTenantId;
}

export function applyAuthInterceptor(instance: AxiosInstance): void {
  instance.interceptors.request.use(async (config) => {
    if (config._anonymous) return config;

    let token = authStorage.getToken();

    if (token && authStorage.isAccessTokenExpired()) {
      token = await refreshAccessToken();
    }

    if (token) {
      if (!tokenMatchesTabCompany(token, authStorage.getTenantId())) {
        restartInCurrentCompany(
          "This tab's company changed, so it was reloaded. Nothing was sent for the other company.",
        );
        throw new CompanyChangedError();
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });
}
