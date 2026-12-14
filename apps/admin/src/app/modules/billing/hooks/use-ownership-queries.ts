import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { ownershipApi } from "../services/ownership.api";
import type { OwnershipTransferRequest } from "../models/api/request/ownership-request.model";
import { SUBSCRIPTION_QUERY_KEY } from "@onepunch/core/subscription/hooks/use-subscription-queries";

const ownershipKey = (tenantId: string | null | undefined) =>
  [...SUBSCRIPTION_QUERY_KEY, "ownership", tenantId] as const;

/** The handover in progress and who the account could go to. Only the account's owner may ask. */
export function useOwnershipTransfer(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: ownershipKey(tenantId),
    queryFn: () => ownershipApi.getOverview(),
    enabled: enabled && !!tenantId,
  });
}

export function useRequestOwnershipTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OwnershipTransferRequest) =>
      ownershipApi.request(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY }),
  });
}

export function useCancelOwnershipTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => ownershipApi.cancel(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY }),
  });
}

/** What the emailed link offers; read once (signed out is fine). */
export function useOwnershipTransferPreview(token: string) {
  return useQuery({
    queryKey: ["ownership-transfer-link", token],
    queryFn: () => ownershipApi.previewByLink(token),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });
}

/** Accept or decline from the emailed link. */
export function useOwnershipTransferLinkAction(action: "accept" | "decline") {
  return useMutation({
    mutationFn: (token: string) =>
      action === "accept"
        ? ownershipApi.acceptByLink(token)
        : ownershipApi.declineByLink(token),
  });
}
