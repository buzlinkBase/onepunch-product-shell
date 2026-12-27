import type { AxiosInstance, AxiosError } from "axios";
import { getNotify } from "../../utils/notify";
import type {
  ErrorResponse,
  ProblemDetails,
} from "../../types/api-response.model";
import { useConnectionStore } from "../../stores/connection.store";
import { serviceKeyOf } from "../service-registry";
import { usePlanRestrictionStore } from "../../stores/plan-restriction.store";
import { queryClient } from "../../query-client";
import { SUBSCRIPTION_PROBLEM_TYPES } from "../../constants/entitlement-keys.const";
import { toPlanRestriction } from "./plan-restriction";
import { isCompanyChangedError } from "../../auth/company-notice";

declare module "axios" {
  interface AxiosRequestConfig {
    _skipErrorNotification?: boolean;
  }
}

// A request that got no response at all (server unreachable, DNS/CORS failure, dropped
// connection, timeout) vs. one the server actually answered with a 4xx/5xx — the former is
// what the connection banner is for; the latter is a normal API error, handled by the toast
// below as before. ERR_CANCELED (React Query's own abort-on-unmount/refetch) is excluded —
// that's not a connectivity problem.
function isConnectivityFailure(error: AxiosError): boolean {
  return !error.response && error.code !== "ERR_CANCELED";
}

// A replayed request (see unauthorized.interceptor.ts) runs this interceptor in its own chain,
// then its rejection passes through the original chain's copy too -- without this, every
// replayed failure would toast twice.
const handled = new WeakSet<object>();

// A file request (responseType "blob") receives its error body as a Blob too. Read it back into
// the JSON the server sent, so the toast, the plan prompt and apiErrorMessage can all see it.
async function decodeBlobBody(error: AxiosError<ErrorResponse>): Promise<void> {
  const body: unknown = error.response?.data;
  if (!error.response || !(body instanceof Blob)) return;
  try {
    error.response.data = JSON.parse(await body.text()) as ErrorResponse;
  } catch {
    // Not JSON (an HTML gateway page, an empty body): the status-based message stands.
  }
}

export function applyErrorInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response) => {
      useConnectionStore
        .getState()
        .markReachable(serviceKeyOf(response.config.url));
      return response;
    },
    async (error: AxiosError<ErrorResponse>) => {
      if (handled.has(error)) return Promise.reject(error);
      handled.add(error);
      // An aborted request (unmount, superseded refetch) is not an error to show anyone.
      if (error.code === "ERR_CANCELED") return Promise.reject(error);
      // A request this tab refused to send for the wrong company: the tab is already reloading
      // with its own notice; it's not a connection problem or an API error.
      if (isCompanyChangedError(error)) return Promise.reject(error);

      const service = serviceKeyOf(error.config?.url);
      if (isConnectivityFailure(error)) {
        useConnectionStore.getState().markUnreachable(service);
        return Promise.reject(error);
      }
      // Any answer at all, even a 4xx/5xx, means that service is reachable again.
      if (error.response) useConnectionStore.getState().markReachable(service);

      // A subscription refusal (feature not in the plan, limit reached, read-only, locked): the
      // cached entitlements are evidently stale, and the user needs an upgrade prompt rather
      // than a generic error toast. A locked-out member gets the lock screen instead, once the
      // entitlements refetch -- no prompt per request.
      await decodeBlobBody(error);

      const restriction = toPlanRestriction(error.response?.data);
      if (restriction) {
        void queryClient.invalidateQueries({ queryKey: ["subscription"] });
        const locked = restriction.type === SUBSCRIPTION_PROBLEM_TYPES.LOCKED;
        if (!locked && !error.config?._skipErrorNotification) {
          usePlanRestrictionStore.getState().show(restriction);
        }
        return Promise.reject(error);
      }

      if (error.config?._skipErrorNotification) {
        return Promise.reject(error);
      }

      const problemDetails = error.response?.data?.data as
        ProblemDetails | string | undefined;
      const description =
        typeof problemDetails === "string"
          ? problemDetails
          : (problemDetails?.innerException ??
            problemDetails?.detail ??
            error.response?.data?.message ??
            error.message ??
            "An unexpected error occurred.");
      const message =
        typeof problemDetails === "string"
          ? getStatusTitle(error.response?.status)
          : (problemDetails?.title ?? getStatusTitle(error.response?.status));

      try {
        getNotify().error({ message, description });
      } catch {
        // NotificationProvider not yet mounted (e.g. network error on initial load)
      }

      return Promise.reject(error);
    },
  );
}

function getStatusTitle(status?: number): string {
  switch (status) {
    case 400:
      return "Bad Request";
    case 401:
      return "Unauthorized";
    case 403:
      return "Forbidden";
    case 404:
      return "Not Found";
    case 422:
      return "Validation Error";
    case 429:
      return "Too Many Requests";
    case 500:
      return "Server Error";
    default:
      return "Request Failed";
  }
}
