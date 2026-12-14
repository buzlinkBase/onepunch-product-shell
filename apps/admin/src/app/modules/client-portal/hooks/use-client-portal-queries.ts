import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { problemDetail } from "@onepunch/core/auth/guard-error";
import type { BatchInvitationResult } from "@/app/modules/security/users/models/api/response/batch-invitation-response.model";
import { clientPortalApi } from "../services/client-portal.api";
import type { PortalActivityQuery } from "../models/api/request/client-portal-request.model";
import type {
  HrisClientRef,
  InviteClientAdminRequest,
} from "../models/api/request/client-portal-request.model";
import type { PortalModuleSwitches } from "../models/api/response/client-portal-response.model";

const KEY = ["client-portal"] as const;

// ---- operations: vault, notices, scorecard, manpower ----

export const useVaultGuards = (clientId?: string) =>
  useQuery({
    queryKey: [...KEY, "vault-guards", clientId],
    queryFn: () => clientPortalApi.vaultGuards(clientId),
  });

export const useVaultDocuments = (clientId?: string, guardId?: string) =>
  useQuery({
    queryKey: [...KEY, "vault-documents", clientId, guardId],
    queryFn: () => clientPortalApi.vaultDocuments(clientId, guardId),
  });

export const useVaultExpiring = (withinDays: number, clientId?: string) =>
  useQuery({
    queryKey: [...KEY, "vault-expiring", withinDays, clientId],
    queryFn: () => clientPortalApi.vaultExpiring(withinDays, clientId),
  });

function useVaultAction<TArgs>(run: (args: TArgs) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async () => {
      for (const part of ["vault-guards", "vault-documents", "vault-expiring"])
        await queryClient.invalidateQueries({ queryKey: [...KEY, part] });
    },
  });
}

export const useUploadVaultDocument = () =>
  useVaultAction((form: FormData) => clientPortalApi.uploadVaultDocument(form));

export const useDeleteVaultDocument = () =>
  useVaultAction((id: string) => clientPortalApi.deleteVaultDocument(id));

export const usePortalNotices = () =>
  useQuery({
    queryKey: [...KEY, "notices"],
    queryFn: () => clientPortalApi.listNotices(),
  });

export const useSaveNotice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      id: string | null;
      body: {
        clientId: string | null;
        title: string;
        body: string;
        pinned: boolean;
        publishAt: string | null;
        expiresAt: string | null;
      };
    }) => clientPortalApi.saveNotice(v.id, v.body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "notices"] }),
  });
};

export const useDeleteNotice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientPortalApi.deleteNotice(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "notices"] }),
  });
};

export const usePortalActivity = (query: PortalActivityQuery) =>
  useQuery({
    queryKey: [...KEY, "activity", query],
    queryFn: () => clientPortalApi.activity(query),
    placeholderData: (previous) => previous,
  });

export const useScorecard = (clientId?: string, from?: string, to?: string) =>
  useQuery({
    queryKey: [...KEY, "scorecard", clientId, from, to],
    queryFn: () => clientPortalApi.scorecard(clientId, from, to),
  });

export const useManpowerRequests = (clientId?: string, status?: string) =>
  useQuery({
    queryKey: [...KEY, "manpower", clientId, status],
    queryFn: () => clientPortalApi.listManpower(clientId, status),
  });

export const useDispatchManpower = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientPortalApi.dispatchManpower(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "manpower"] }),
  });
};

export const useVaultAlertSettings = () =>
  useQuery({
    queryKey: [...KEY, "vault-alerts"],
    queryFn: () => clientPortalApi.vaultAlertSettings(),
  });

export const useSaveVaultAlertSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (emails: string) =>
      clientPortalApi.saveVaultAlertSettings(emails),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "vault-alerts"] }),
  });
};

export const useDecideManpower = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; approve: boolean; note: string | null }) =>
      clientPortalApi.decideManpower(v.id, {
        approve: v.approve,
        note: v.note,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "manpower"] }),
  });
};

export function usePortalClients() {
  return useQuery({
    queryKey: [...KEY, "clients"],
    queryFn: () => clientPortalApi.listClients(),
  });
}

export function usePortalSites(clientId: string | undefined) {
  return useQuery({
    queryKey: [...KEY, "sites", clientId],
    queryFn: () => clientPortalApi.listSites(clientId!),
    enabled: !!clientId,
  });
}

export function usePortalModules(clientId: string | undefined) {
  return useQuery({
    queryKey: [...KEY, "modules", clientId],
    queryFn: () => clientPortalApi.getModules(clientId!),
    enabled: !!clientId,
  });
}

export function usePortalUsers(clientId: string | undefined) {
  return useQuery({
    queryKey: [...KEY, "users", clientId],
    queryFn: () => clientPortalApi.listUsers(clientId!),
    enabled: !!clientId,
  });
}

export function usePortalFlags(
  clientId: string | undefined,
  includeResolved: boolean,
) {
  return useQuery({
    queryKey: [...KEY, "flags", clientId, includeResolved],
    queryFn: () => clientPortalApi.listFlags(clientId!, includeResolved),
    enabled: !!clientId,
  });
}

export function useSetPortalClientActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; active: boolean }) =>
      clientPortalApi.setClientActive(v.id, v.active),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "clients"] }),
  });
}

export function useSetPortalModules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; modules: PortalModuleSwitches }) =>
      clientPortalApi.setModules(v.id, v.modules),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "modules"] }),
  });
}

export function useInvitePortalUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { clientId: string; request: InviteClientAdminRequest }) =>
      clientPortalApi.inviteUser(v.clientId, v.request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "users"] }),
  });
}

/**
 * Invites several people to one HRIS client as Client Admins, one request each so a refusal
 * (already a member, a pending invite, ...) only fails that email and is reported with its reason.
 * The portal creates its copy of the client (same id) on the first invite, so nothing has to be
 * set up in the portal beforehand.
 */
export function useInvitePortalUsers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (v: {
      hrisClient: HrisClientRef;
      recipients: { email: string; fullName: string }[];
    }): Promise<BatchInvitationResult> => {
      const result: BatchInvitationResult = { sent: 0, failed: [] };
      for (const { email, fullName } of v.recipients) {
        try {
          await clientPortalApi.inviteUser(null, {
            email,
            fullName,
            roleIds: [],
            siteIds: [],
            makeClientAdmin: true,
            hrisClient: v.hrisClient,
          });
          result.sent += 1;
        } catch (err) {
          result.failed.push({
            email,
            reason: problemDetail(err, "The invitation could not be sent."),
          });
        }
      }
      return result;
    },
    // The first invite may have created the portal's client, so its list is stale too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function usePortalUserAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      v:
        | { kind: "resend"; userId: string }
        | { kind: "reset"; userId: string }
        | { kind: "remove"; userId: string }
        | { kind: "active"; userId: string; active: boolean },
    ): Promise<void> => {
      if (v.kind === "resend") return clientPortalApi.resendInvite(v.userId);
      if (v.kind === "reset") return clientPortalApi.resetAccess(v.userId);
      if (v.kind === "remove") return clientPortalApi.removeUser(v.userId);
      await clientPortalApi.setUserActive(v.userId, v.active);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "users"] }),
  });
}

export function useResolvePortalFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientPortalApi.resolveFlag(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...KEY, "flags"] }),
  });
}
