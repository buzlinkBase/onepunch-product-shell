import {
  HttpTransportType,
  type IHttpConnectionOptions,
} from "@microsoft/signalr";

/**
 * Transport options every hub connection shares.
 *
 * Each API runs as several instances behind a load balancer that has no session affinity. SignalR's
 * negotiate request creates the connection on whichever instance answers it, and the WebSocket
 * request that follows must then reach that same instance -- which a plain round-robin balancer
 * does not guarantee. Connecting straight over a WebSocket skips the negotiate step, so any instance
 * can take the connection; the APIs share groups and per-user pushes between instances through
 * their Redis backplane.
 */
export const hubTransportOptions: IHttpConnectionOptions = {
  skipNegotiation: true,
  transport: HttpTransportType.WebSockets,
};
