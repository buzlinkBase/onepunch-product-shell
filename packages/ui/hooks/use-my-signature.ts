import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { signatureApi, type MySignature } from "../services/signature.api";

const MY_SIGNATURE_KEY = ["my-signature"] as const;

export const useMySignature = () =>
  useQuery({ queryKey: MY_SIGNATURE_KEY, queryFn: signatureApi.get });

export function useSaveMySignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signatureApi.save,
    onSuccess: (saved) => queryClient.setQueryData(MY_SIGNATURE_KEY, saved),
  });
}

export function useRemoveMySignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signatureApi.remove,
    onSuccess: () =>
      queryClient.setQueryData<MySignature>(MY_SIGNATURE_KEY, { image: null }),
  });
}
