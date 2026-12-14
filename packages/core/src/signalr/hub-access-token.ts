import { authStorage } from "../auth/auth-storage";
import { refreshAccessToken } from "../auth/auth-refresh";

/**
 * The access token for a hub connection. SignalR calls this fresh before every negotiate attempt
 * (initial connect AND each automatic reconnect), so unlike a plain authStorage.getToken() read,
 * this self-heals an access token that's already expired by the time the hub tries to connect --
 * a real gap that surfaced as negotiate returning 401 ("Token is missing or invalid.") for any
 * session whose 5-minute access token had already lapsed. The axios interceptor already does the
 * equivalent check on every HTTP request.
 */
export async function getHubAccessToken(): Promise<string> {
  if (authStorage.isAccessTokenExpired()) {
    try {
      return await refreshAccessToken();
    } catch {
      return authStorage.getToken() ?? "";
    }
  }
  return authStorage.getToken() ?? "";
}
