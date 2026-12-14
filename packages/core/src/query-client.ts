import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

/**
 * Retries a failed query once, but only when the server never answered (dropped connection,
 * timeout). A 4xx/5xx answer won't change on an immediate retry, and the error interceptor
 * toasts every answered failure -- retrying those just showed the same toast twice.
 */
export function shouldRetryQuery(failureCount: number, error: unknown) {
  return failureCount < 1 && isAxiosError(error) && !error.response;
}

/**
 * For heavy summary screens (the Dashboard and the Analytics pages): they load when opened or when
 * their filters change, and otherwise only on the screen's own Refresh button -- not even when the
 * browser comes back online -- to keep server load down. Every other screen keeps the defaults
 * below.
 */
export const MANUAL_REFRESH = {
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
      retry: shouldRetryQuery,
      // Returning to the tab doesn't re-ask anything: with many users that alone is a steady stream
      // of repeat reads. Screens reload when opened with data older than staleTime, through their
      // Refresh buttons, and through pushes (the SignalR hubs) for what changes while they're open.
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
