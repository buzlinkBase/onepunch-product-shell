import httpClient from "@onepunch/core/http/http-client";
import {
  PLATFORM_API_PREFIX,
  buildApiUrl,
} from "@onepunch/core/http/api-url.util";
import type { SupportContactResponse } from "../types/support-contact.model";

const ENDPOINT = buildApiUrl(PLATFORM_API_PREFIX.tenants, "support/contact");

export const supportContactApi = {
  /** Anonymous: sign-in pages and suspended accounts read it too. */
  get(): Promise<SupportContactResponse> {
    return httpClient.getUnwrapped<SupportContactResponse>(ENDPOINT, {
      _skipErrorNotification: true,
      _anonymous: true,
    });
  },
};
