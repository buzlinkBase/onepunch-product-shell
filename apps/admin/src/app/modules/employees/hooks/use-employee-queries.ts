import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { employeeApi } from "../services/employee.api";
import type {
  EmployeeInput,
  EmployeeQuery,
} from "../models/api/employee.model";

export const EMPLOYEES_QUERY_KEY = ["employees"] as const;

export function useEmployees(query: EmployeeQuery) {
  return useQuery({
    queryKey: [...EMPLOYEES_QUERY_KEY, query],
    queryFn: () => employeeApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useSaveEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: EmployeeInput }) =>
      id ? employeeApi.update(id, data) : employeeApi.create(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY }),
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employeeApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_QUERY_KEY }),
  });
}
