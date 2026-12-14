import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type { OwnershipTransferRequest } from "../models/api/request/ownership-request.model";
import type {
  OwnershipTransferOverviewResponse,
  OwnershipTransferPreviewResponse,
  OwnershipTransferResponse,
} from "../models/api/response/ownership-response.model";

const ENDPOINT = buildApiUrl(API_PREFIX.tenants, "subscriptions/ownership");
const LINKS = buildApiUrl(API_PREFIX.tenants, "ownership-transfer");

export const ownershipApi = {
  /** The handover in progress (if any) and who the account could go to. Owner only. */
  getOverview(): Promise<OwnershipTransferOverviewResponse> {
    return httpClient.getUnwrapped<OwnershipTransferOverviewResponse>(ENDPOINT);
  },

  /** Offers the account to another user; nothing changes until they accept from the email. */
  request(
    payload: OwnershipTransferRequest,
  ): Promise<OwnershipTransferResponse> {
    return httpClient.postUnwrapped<OwnershipTransferResponse>(
      ENDPOINT,
      payload,
    );
  },

  cancel(): Promise<void> {
    return httpClient.post<void>(`${ENDPOINT}/cancel`);
  },

  /** The emailed link (works signed out). The answer is the same whatever is wrong with a link. */
  previewByLink(token: string): Promise<OwnershipTransferPreviewResponse> {
    return httpClient.postUnwrapped<OwnershipTransferPreviewResponse>(
      `${LINKS}/preview`,
      { token },
      { _skipErrorNotification: true },
    );
  },

  /** The page shows the server's reason in place, so the usual error toast is skipped. */
  acceptByLink(token: string): Promise<void> {
    return httpClient.post<void>(
      `${LINKS}/accept`,
      { token },
      { _skipErrorNotification: true },
    );
  },

  declineByLink(token: string): Promise<void> {
    return httpClient.post<void>(
      `${LINKS}/decline`,
      { token },
      { _skipErrorNotification: true },
    );
  },
};
