import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type {
  InviteClientAdminRequest,
  PortalActivityQuery,
} from "../models/api/request/client-portal-request.model";
import type {
  ClientFlag,
  GuardDocument,
  GuardVaultRow,
  ManpowerRequestRow,
  PortalActivityPage,
  PortalNotice,
  Scorecard,
  PortalClient,
  PortalClientUser,
  PortalModuleSwitches,
  PortalSite,
} from "../models/api/response/client-portal-response.model";

const base = (resource: string) =>
  buildApiUrl(API_PREFIX.hrms, `portal/${resource}`);

/** The API camel-cases dictionary keys (timeLogs); the UI and the save request use the enum names (TimeLogs). */
const toPascalKeys = (m: PortalModuleSwitches): PortalModuleSwitches =>
  Object.fromEntries(
    Object.entries(m ?? {}).map(([k, v]) => [
      k.charAt(0).toUpperCase() + k.slice(1),
      v,
    ]),
  );

export const clientPortalApi = {
  listClients(): Promise<PortalClient[]> {
    return httpClient.getUnwrapped(base("clients"));
  },

  setClientActive(id: string, active: boolean): Promise<PortalClient> {
    return httpClient.putUnwrapped(base(`clients/${id}/active`), { active });
  },

  async getModules(id: string): Promise<PortalModuleSwitches> {
    return toPascalKeys(
      await httpClient.getUnwrapped<PortalModuleSwitches>(
        base(`clients/${id}/modules`),
      ),
    );
  },

  async setModules(
    id: string,
    modules: PortalModuleSwitches,
  ): Promise<PortalModuleSwitches> {
    return toPascalKeys(
      await httpClient.putUnwrapped<PortalModuleSwitches>(
        base(`clients/${id}/modules`),
        { modules },
      ),
    );
  },

  listSites(clientId: string): Promise<PortalSite[]> {
    return httpClient.getUnwrapped(base("sites"), { params: { clientId } });
  },

  listUsers(clientId: string): Promise<PortalClientUser[]> {
    return httpClient.getUnwrapped(base("users"), { params: { clientId } });
  },

  /** `clientId` is a portal client; leave it null when `request.hrisClient` names the client instead. */
  inviteUser(
    clientId: string | null,
    request: InviteClientAdminRequest,
  ): Promise<PortalClientUser> {
    return httpClient.postUnwrapped(base("users/invite"), request, {
      params: clientId ? { clientId } : undefined,
    });
  },

  resendInvite(userId: string): Promise<void> {
    return httpClient.postUnwrapped(base(`users/${userId}/resend-invite`));
  },

  /** Takes someone who has accepted out of the client altogether. */
  removeUser(userId: string): Promise<void> {
    return httpClient.delete(base(`users/${userId}`));
  },

  resetAccess(userId: string): Promise<void> {
    return httpClient.postUnwrapped(base(`users/${userId}/reset-access`));
  },

  setUserActive(userId: string, active: boolean): Promise<PortalClientUser> {
    return httpClient.putUnwrapped(base(`users/${userId}/active`), { active });
  },

  // ---- operations: vault, notices, scorecard, manpower ----
  vaultGuards(clientId?: string): Promise<GuardVaultRow[]> {
    return httpClient.getUnwrapped(base("vault/guards"), {
      params: { clientId },
    });
  },

  vaultDocuments(
    clientId?: string,
    guardId?: string,
  ): Promise<GuardDocument[]> {
    return httpClient.getUnwrapped(base("vault/documents"), {
      params: { clientId, guardId },
    });
  },

  vaultExpiring(
    withinDays: number,
    clientId?: string,
  ): Promise<GuardDocument[]> {
    return httpClient.getUnwrapped(base("vault/expiring"), {
      params: { withinDays, clientId },
    });
  },

  uploadVaultDocument(form: FormData): Promise<GuardDocument> {
    return httpClient.postUnwrapped(base("vault/documents"), form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  deleteVaultDocument(id: string): Promise<void> {
    return httpClient
      .delete<unknown>(base(`vault/documents/${id}`))
      .then(() => undefined);
  },

  listNotices(): Promise<PortalNotice[]> {
    return httpClient.getUnwrapped(base("notices"));
  },

  saveNotice(
    id: string | null,
    body: {
      clientId: string | null;
      title: string;
      body: string;
      pinned: boolean;
      publishAt: string | null;
      expiresAt: string | null;
    },
  ): Promise<PortalNotice> {
    return id
      ? httpClient.putUnwrapped(base(`notices/${id}`), body)
      : httpClient.postUnwrapped(base("notices"), body);
  },

  deleteNotice(id: string): Promise<void> {
    return httpClient
      .delete<unknown>(base(`notices/${id}`))
      .then(() => undefined);
  },

  /** Who did what in clients' portals: one client's, or every client's without clientId. */
  activity(query: PortalActivityQuery): Promise<PortalActivityPage> {
    return httpClient.getUnwrapped(base("audit"), { params: query });
  },

  scorecard(clientId?: string, from?: string, to?: string): Promise<Scorecard> {
    return httpClient.getUnwrapped(base("ratings/scorecard"), {
      params: { clientId, from, to },
    });
  },

  listManpower(
    clientId?: string,
    status?: string,
  ): Promise<ManpowerRequestRow[]> {
    return httpClient.getUnwrapped(base("manpower"), {
      params: { clientId, status },
    });
  },

  dispatchManpower(id: string): Promise<ManpowerRequestRow> {
    return httpClient.postUnwrapped(base(`manpower/${id}/dispatch`));
  },

  vaultAlertSettings(): Promise<{ emails: string }> {
    return httpClient.getUnwrapped(base("vault/alert-settings"));
  },

  saveVaultAlertSettings(emails: string): Promise<{ emails: string }> {
    return httpClient.putUnwrapped(base("vault/alert-settings"), { emails });
  },

  decideManpower(
    id: string,
    body: { approve: boolean; note: string | null },
  ): Promise<ManpowerRequestRow> {
    return httpClient.postUnwrapped(base(`manpower/${id}/decide`), body);
  },

  /** A protected file as a blob; the token travels in the request header, so it cannot be a plain link. */
  fetchBlob(path: string): Promise<Blob> {
    return httpClient.get<Blob>(base(path), { responseType: "blob" });
  },

  listFlags(clientId: string, includeResolved: boolean): Promise<ClientFlag[]> {
    return httpClient.getUnwrapped(base("dtr/flags"), {
      params: { clientId, includeResolved },
    });
  },

  resolveFlag(id: string): Promise<void> {
    return httpClient
      .put<unknown>(base(`dtr/flags/${id}/resolve`))
      .then(() => undefined);
  },
};
