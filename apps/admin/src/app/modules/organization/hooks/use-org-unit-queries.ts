import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orgUnitApi } from "../services/org-unit.api";
import type { OrgUnitInput } from "../models/api/org-unit.model";
import type { OrgUnitSlug } from "../constants/org-unit-kinds.const";

export const ORG_UNITS_QUERY_KEY = ["org-units"] as const;

export function useOrgUnits(slug: OrgUnitSlug | undefined) {
  return useQuery({
    queryKey: [...ORG_UNITS_QUERY_KEY, slug],
    queryFn: () => orgUnitApi.list(slug!),
    enabled: Boolean(slug),
  });
}

export function useSaveOrgUnit(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: OrgUnitInput }) =>
      id ? orgUnitApi.update(slug, id, data) : orgUnitApi.create(slug, data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ORG_UNITS_QUERY_KEY }),
  });
}

export function useDeleteOrgUnit(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orgUnitApi.remove(slug, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ORG_UNITS_QUERY_KEY }),
  });
}
