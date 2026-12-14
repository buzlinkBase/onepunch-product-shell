import { useMutation } from "@tanstack/react-query";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import type { ForgotPasswordRequest } from "@onepunch/core/auth/models/request/forgot-password-request.model";

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authApi.forgotPassword(data),
  });
}
