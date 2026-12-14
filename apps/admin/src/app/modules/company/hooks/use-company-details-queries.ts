import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companyDetailsApi } from "../services/company-details.api";
import type { CompanyDetails } from "../models/api/company-details.model";

export const COMPANY_DETAILS_QUERY_KEY = ["company-details"] as const;

export function useCompanyDetails() {
  return useQuery({
    queryKey: COMPANY_DETAILS_QUERY_KEY,
    queryFn: () => companyDetailsApi.get(),
  });
}

export function useUpdateCompanyDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompanyDetails) => companyDetailsApi.update(data),
    onSuccess: (saved) => {
      queryClient.setQueryData(COMPANY_DETAILS_QUERY_KEY, saved);
    },
  });
}
