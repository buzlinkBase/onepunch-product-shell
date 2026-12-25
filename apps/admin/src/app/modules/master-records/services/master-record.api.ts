import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type { RecordSlug } from "../constants/record-kinds.const";
import type {
  MasterRecord,
  MasterRecordChoice,
  MasterRecordInput,
  MasterRecordPage,
  MasterRecordQuery,
} from "../models/api/master-record.model";

const endpoint = (slug: RecordSlug) =>
  buildApiUrl(API_PREFIX.tenants, `master-records/${slug}`);

// The page shows the server's reason itself (e.g. a code already in use).
const quiet = { _skipErrorNotification: true };

export const masterRecordApi = {
  list(
    slug: RecordSlug,
    { search, ...query }: MasterRecordQuery,
  ): Promise<MasterRecordPage> {
    const params = new URLSearchParams({
      includeInactive: String(query.includeInactive),
      page: String(query.page),
      pageSize: String(query.pageSize),
    });
    if (search) params.set("search", search);
    return httpClient.getUnwrapped<MasterRecordPage>(
      `${endpoint(slug)}?${params}`,
      quiet,
    );
  },

  /** Active records matching a search, or the one with this id. */
  lookup(
    slug: RecordSlug,
    query: { search?: string; id?: string },
  ): Promise<MasterRecordChoice[]> {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.id) params.set("id", query.id);
    return httpClient.getUnwrapped<MasterRecordChoice[]>(
      `${endpoint(slug)}/lookup?${params}`,
      quiet,
    );
  },

  create(slug: RecordSlug, data: MasterRecordInput): Promise<MasterRecord> {
    return httpClient.postUnwrapped<MasterRecord>(endpoint(slug), data, quiet);
  },

  update(
    slug: RecordSlug,
    id: string,
    data: MasterRecordInput,
  ): Promise<MasterRecord> {
    return httpClient.putUnwrapped<MasterRecord>(
      `${endpoint(slug)}/${id}`,
      data,
      quiet,
    );
  },
};
