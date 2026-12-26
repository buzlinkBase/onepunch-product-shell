import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { RecordSlug } from "../constants/record-kinds.const";
import { masterRecordApi } from "../services/master-record.api";
import type {
  MasterRecordInput,
  MasterRecordQuery,
} from "../models/api/master-record.model";

export const MASTER_RECORDS_QUERY_KEY = ["master-records"] as const;

export function useMasterRecords(slug: RecordSlug, query: MasterRecordQuery) {
  return useQuery({
    queryKey: [...MASTER_RECORDS_QUERY_KEY, slug, "list", query],
    queryFn: () => masterRecordApi.list(slug, query),
    placeholderData: keepPreviousData,
  });
}

/** The active records matching what was typed. */
export function useRecordChoices(slug: RecordSlug, search: string) {
  return useQuery({
    queryKey: [...MASTER_RECORDS_QUERY_KEY, slug, "choices", search],
    queryFn: () => masterRecordApi.lookup(slug, { search }),
    placeholderData: keepPreviousData,
  });
}

/** One record's name, also when it is inactive. */
export function useRecordChoice(slug: RecordSlug, id?: string | null) {
  return useQuery({
    queryKey: [...MASTER_RECORDS_QUERY_KEY, slug, "choice", id],
    queryFn: async () =>
      (await masterRecordApi.lookup(slug, { id: id! }))[0] ?? null,
    enabled: Boolean(id),
  });
}

export function useSaveMasterRecord(slug: RecordSlug) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: MasterRecordInput }) =>
      id
        ? masterRecordApi.update(slug, id, data)
        : masterRecordApi.create(slug, data),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [...MASTER_RECORDS_QUERY_KEY, slug],
      }),
  });
}
