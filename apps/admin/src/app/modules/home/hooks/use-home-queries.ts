import { useQueries, useQuery } from "@tanstack/react-query";
import { ORG_UNIT_KINDS } from "@/app/modules/organization/constants/org-unit-kinds.const";
import { ORG_UNITS_QUERY_KEY } from "@/app/modules/organization/hooks/use-org-unit-queries";
import { orgUnitApi } from "@/app/modules/organization/services/org-unit.api";
import { auditApi } from "@/app/modules/security/audit/services/audit.api";

/** How many entries Home's recent activity lists. */
const RECENT_ACTIVITY_SIZE = 6;

/**
 * How many of each organization unit the company has. Shares the Organization pages' cache
 * keys, so opening one of them afterwards shows its list at once.
 */
export function useOrgUnitCounts(enabled: boolean) {
  return useQueries({
    queries: ORG_UNIT_KINDS.map((kind) => ({
      queryKey: [...ORG_UNITS_QUERY_KEY, kind.slug],
      queryFn: () => orgUnitApi.list(kind.slug),
      enabled,
    })),
    combine: (results) => ({
      counts: ORG_UNIT_KINDS.map((kind, i) => ({
        kind,
        count: results[i].data?.length ?? 0,
      })),
      isLoading: results.some((r) => r.isLoading),
    }),
  });
}

/** The company's latest audit entries, every app's. */
export function useRecentActivity(enabled: boolean) {
  const params = { page: 1, pageSize: RECENT_ACTIVITY_SIZE };
  return useQuery({
    queryKey: ["audit-logs", "page", params],
    queryFn: () => auditApi.getPage(params),
    enabled,
  });
}
