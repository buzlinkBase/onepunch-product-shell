import httpClient from "@onepunch/core/http/http-client";
import {
  PLATFORM_API_PREFIX,
  buildApiUrl,
} from "@onepunch/core/http/api-url.util";

const ENDPOINT = buildApiUrl(PLATFORM_API_PREFIX.tenants, "me/signature");

/** The signed-in person's own signature: one for all apps and companies. */
export interface MySignature {
  /** A PNG as base64. Null when none is saved. */
  image: string | null;
}

export const signatureApi = {
  get: () => httpClient.getUnwrapped<MySignature>(ENDPOINT),
  save: (image: string) =>
    httpClient.putUnwrapped<MySignature>(ENDPOINT, { image }),
  remove: () => httpClient.delete(ENDPOINT),
};
