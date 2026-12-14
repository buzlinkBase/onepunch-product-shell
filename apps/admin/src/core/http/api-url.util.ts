import { PLATFORM_API_PREFIX } from "@onepunch/core/http/api-url.util";

export { buildApiUrl, buildHubUrl } from "@onepunch/core/http/api-url.util";

/**
 * The services the Admin app calls: the platform's (auth, tenants, notifications), plus HRIS's,
 * which it asks about its own records (which users are employees, its clients) only for a company
 * whose plan includes HRIS. See app/products/hris.
 */
export const API_PREFIX = {
  ...PLATFORM_API_PREFIX,
  hrms: import.meta.env.VITE_PREFIX_HRMS,
} as const;
