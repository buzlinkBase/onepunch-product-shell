import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@onepunch/core/query-client";
import { supportContactApi } from "../services/support-contact.api";

export const SUPPORT_CONTACT_QUERY_KEY = ["support-contact"] as const;

/**
 * The provider's support contact. Read once: an operator's change in the console reaches signed-in
 * apps as a PlatformChanged push (useTenantHub), and the sign-in pages read it again on their next
 * load -- never on every mount or tab focus. No retry: a failing server isn't called over and over.
 * The app's client is passed in explicitly so it also works on the crash screen, which renders
 * outside the provider.
 */
export function useSupportContact() {
  return useQuery(
    {
      queryKey: SUPPORT_CONTACT_QUERY_KEY,
      queryFn: () => supportContactApi.get(),
      staleTime: Infinity,
      retry: false,
    },
    queryClient,
  );
}
