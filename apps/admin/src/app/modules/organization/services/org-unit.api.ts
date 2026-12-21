import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type { OrgUnit, OrgUnitInput } from "../models/api/org-unit.model";

const endpoint = (slug: string) =>
  buildApiUrl(API_PREFIX.tenants, `org-units/${slug}`);

// The pages show the server's reason themselves (e.g. a code already in use).
const quiet = { _skipErrorNotification: true };

export const orgUnitApi = {
  list(slug: string): Promise<OrgUnit[]> {
    return httpClient.getUnwrapped<OrgUnit[]>(endpoint(slug), quiet);
  },

  create(slug: string, data: OrgUnitInput): Promise<OrgUnit> {
    return httpClient.postUnwrapped<OrgUnit>(endpoint(slug), data, quiet);
  },

  update(slug: string, id: string, data: OrgUnitInput): Promise<OrgUnit> {
    return httpClient.putUnwrapped<OrgUnit>(
      `${endpoint(slug)}/${id}`,
      data,
      quiet,
    );
  },

  remove(slug: string, id: string): Promise<void> {
    return httpClient.delete<void>(`${endpoint(slug)}/${id}`, quiet);
  },
};
