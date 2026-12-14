import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useEntitlements } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import { termsApi } from "../services/terms.api";
import { termsLiveSource } from "../utils/terms-live.util";

export const TERMS_QUERY_KEY = ["legal", "terms"] as const;

/**
 * The published Terms: the current version, or `version` when given. Null when none is published
 * (or they aren't live). Asked once: they change only when the console's switch moves or a version
 * is published, and a PlatformChanged push (useTenantHub) refreshes them then -- never on a timer.
 */
export function usePublishedTerms(version?: number, enabled = true) {
  return useQuery({
    queryKey: [...TERMS_QUERY_KEY, "published", version ?? "current"],
    queryFn: async () => {
      try {
        return await (version
          ? termsApi.getVersion(version)
          : termsApi.getCurrent());
      } catch {
        return null;
      }
    },
    enabled,
    staleTime: Infinity,
  });
}

/**
 * Whether the Terms of Service are in effect (the Platform Console's "Terms of Service live"
 * switch). Inside a company it comes with the entitlements the app already loads, so no Terms
 * request is made while they're off. Without a company session (sign-in, sign-up) the public
 * Terms are asked instead: they answer 404 while not live.
 */
export function useTermsLive(): boolean {
  const entitlements = useEntitlements();
  const flag = entitlements.data?.termsLive;
  const source = termsLiveSource({
    inCompany: !!authStorage.getTenantId() && !!authStorage.getToken(),
    entitlementsPending: entitlements.isPending,
    flag,
  });
  const { data } = usePublishedTerms(undefined, source === "public");
  if (source === "entitlements") return flag === true;
  return source === "public" && data != null;
}

/**
 * Whether the current company must accept a newer version. Asked once while the Terms are live;
 * a PlatformChanged push (a version published, the switch moved) refreshes it -- never on a timer.
 */
export function useTermsStatus(enabled = true) {
  useAuthUser(); // re-key when the session switches company
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...TERMS_QUERY_KEY, "status", tenantId],
    queryFn: () => termsApi.getStatus(),
    enabled: enabled && !!tenantId && !!authStorage.getToken(),
    staleTime: Infinity,
    retry: false,
  });
}

export function useAcceptTerms() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (version: number) => termsApi.accept(version),
    onSuccess: (status) => {
      queryClient.setQueryData(
        [...TERMS_QUERY_KEY, "status", authStorage.getTenantId()],
        status,
      );
    },
  });
}
