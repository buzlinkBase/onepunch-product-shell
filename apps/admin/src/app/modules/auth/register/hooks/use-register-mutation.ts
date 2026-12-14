import { useMutation } from "@tanstack/react-query";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import type { RegisterRequest } from "@onepunch/core/auth/models/request/register-request.model";

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
  });
}
