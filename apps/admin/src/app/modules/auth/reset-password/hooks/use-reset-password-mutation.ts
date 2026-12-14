import { useMutation } from "@tanstack/react-query";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import type { ResetPasswordRequest } from "@onepunch/core/auth/models/request/reset-password-request.model";

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authApi.resetPassword(data),
  });
}
