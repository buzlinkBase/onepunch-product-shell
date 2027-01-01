import { useQuery } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";

/**
 * Whether anyone may sign up, or only people we invite (set in the provider's console). Undefined until
 * known; treat that, and a failed read, as closed. The server refuses a closed sign-up either way.
 */
export function useSignUpPolicy() {
  return useQuery({
    queryKey: ["sign-up-policy"],
    queryFn: () => authApi.getSignUpPolicy(),
    retry: 1,
  });
}
