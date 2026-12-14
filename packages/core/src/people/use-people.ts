import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthUser } from "../auth/use-auth-user";
import { peopleApi } from "./people.api";
import type { PersonInput } from "./person.model";

export const PEOPLE_QUERY_KEY = ["people"] as const;

/** The current company's people, for lists and pickers in any app. */
export function usePeople() {
  const tenantId = useAuthUser()?.tenantId;
  return useQuery({
    queryKey: [...PEOPLE_QUERY_KEY, tenantId],
    queryFn: () => peopleApi.list(),
    enabled: Boolean(tenantId),
  });
}

export function useSavePerson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: PersonInput }) =>
      id ? peopleApi.update(id, data) : peopleApi.create(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: PEOPLE_QUERY_KEY }),
  });
}
