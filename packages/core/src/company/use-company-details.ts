import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "../auth/use-auth-user";
import { companyDetailsApi } from "./company-details.api";
import type { CompanyDetails } from "./company-details.model";

/** Refetched by an app when its company's details change (e.g. a hub push), and after a save. */
export const COMPANY_DETAILS_QUERY_KEY = ["company-details"] as const;

/** The current company's shared details: name, address, TIN, brand color... */
export function useCompanyDetails() {
  const tenantId = useAuthUser()?.tenantId;
  return useQuery({
    queryKey: [...COMPANY_DETAILS_QUERY_KEY, tenantId],
    queryFn: () => companyDetailsApi.get(),
    enabled: Boolean(tenantId),
  });
}

export function useUpdateCompanyDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompanyDetails) => companyDetailsApi.update(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: COMPANY_DETAILS_QUERY_KEY }),
  });
}
