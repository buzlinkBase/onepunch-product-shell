import httpClient from "../http/http-client";
import { PLATFORM_API_PREFIX, buildApiUrl } from "../http/api-url.util";
import type { CompanyDetails } from "./company-details.model";

const ENDPOINT = buildApiUrl(
  PLATFORM_API_PREFIX.tenants,
  "company-details/current",
);

/** The current company's shared details, owned by Tenant Service. */
export const companyDetailsApi = {
  get(): Promise<CompanyDetails> {
    return httpClient.getUnwrapped<CompanyDetails>(ENDPOINT);
  },

  /** Admin app only. The page shows the server's reason itself (e.g. an invalid time zone). */
  update(data: CompanyDetails): Promise<CompanyDetails> {
    return httpClient.putUnwrapped<CompanyDetails>(ENDPOINT, data, {
      _skipErrorNotification: true,
    });
  },
};
