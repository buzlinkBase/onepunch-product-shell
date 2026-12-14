import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type { CompanyDetails } from "../models/api/company-details.model";

const ENDPOINT = buildApiUrl(API_PREFIX.tenants, "company-details/current");

export const companyDetailsApi = {
  get(): Promise<CompanyDetails> {
    return httpClient.getUnwrapped<CompanyDetails>(ENDPOINT);
  },

  update(data: CompanyDetails): Promise<CompanyDetails> {
    // The page shows the server's reason itself (e.g. an invalid time zone).
    return httpClient.putUnwrapped<CompanyDetails>(ENDPOINT, data, {
      _skipErrorNotification: true,
    });
  },
};
