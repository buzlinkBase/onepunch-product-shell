import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import { saveInvitationSession } from "@onepunch/core/auth/invitation-session";
import type { LoginResponse } from "@onepunch/core/auth/models/response/login-response.model";

// A full reload, so nothing cached for whoever was signed in here before is kept.
function startCompanySetup(result: LoginResponse) {
  saveInvitationSession(result);
  window.location.assign("/create-tenant");
}

export function useOwnerInvitationPreviewQuery(token: string) {
  return useQuery({
    queryKey: ["owner-invitation-preview", token],
    queryFn: () => authApi.getOwnerInvitationPreview(token),
    enabled: !!token,
    retry: false,
    // Once per visit: after accepting, a refetch would say "no longer valid" while the page is leaving.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

/** Creates the account with a password and signs in. */
export function useAcceptOwnerInvitationMutation() {
  return useMutation({
    mutationFn: authApi.acceptOwnerInvitation,
    onSuccess: startCompanySetup,
  });
}

/** Creates the account with Google. The invitation is accepted in the same call. */
export function useGoogleOwnerSignUpMutation() {
  return useMutation({
    mutationFn: (args: {
      code: string;
      token: string;
      termsVersion?: number;
    }) => authApi.signUpWithGoogle(args.code, args.termsVersion, args.token),
    onSuccess: startCompanySetup,
  });
}

/** Adds the invitation's companies to the account the person already has. */
export function useClaimOwnerInvitationMutation() {
  return useMutation({ mutationFn: authApi.claimOwnerInvitation });
}
