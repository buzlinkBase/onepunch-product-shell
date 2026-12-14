import { PLATFORM_API_PREFIX } from "./api-url.util";

type ServicePrefixes = Readonly<Record<string, string | undefined>>;

/** Key used when a failed request can't be matched to one of the known services. */
export const UNKNOWN_SERVICE = "server";

/** A backend a product calls besides the platform's own: its gateway prefix and how the connection banner names it. */
export interface ServiceDefinition {
  prefix: string | undefined;
  /** "Can't reach the {label} service." */
  label: string;
}

const prefixes: Record<string, string | undefined> = { ...PLATFORM_API_PREFIX };

// How each service reads in the connection banner ("Can't reach the company service").
const labels: Record<string, string> = {
  auth: "auth",
  tenants: "company",
  notifications: "notification",
};

/**
 * Adds a product's own services (HRIS: hrms, adms) to the platform's. Call once at startup, before
 * the first request, so failed requests to them are named in the connection banner.
 */
export function registerServices(
  services: Readonly<Record<string, ServiceDefinition>>,
): void {
  for (const [key, service] of Object.entries(services)) {
    prefixes[key] = service.prefix;
    labels[key] = service.label;
  }
}

const trimSlashes = (value: string) => value.replace(/^\/+|\/+$/g, "");

/**
 * Which service a request went to, from its URL: every service call is built as
 * `{prefix}/api/{version}/...` (see buildApiUrl), where the prefix is an absolute address in
 * development and a relative segment (`hrms`, `auth`, ...) behind the gateway in production.
 */
export function serviceKeyOf(
  url: string | undefined,
  known: ServicePrefixes = prefixes,
): string {
  const target = trimSlashes(url ?? "");
  if (!target) return UNKNOWN_SERVICE;
  for (const [key, prefix] of Object.entries(known)) {
    const p = trimSlashes(prefix ?? "");
    if (!p) continue;
    if (target === p || target.startsWith(`${p}/`)) return key;
  }
  return UNKNOWN_SERVICE;
}

export function serviceLabel(key: string): string {
  return labels[key] ?? key;
}

/** "Can't reach the client portal service." / "Can't reach the HR and client portal services." */
export function unreachableMessage(keys: readonly string[]): string {
  const named = keys.filter((k) => k !== UNKNOWN_SERVICE).map(serviceLabel);
  if (named.length === 0) return "Can't reach the server.";
  const list =
    named.length === 1
      ? named[0]
      : `${named.slice(0, -1).join(", ")} and ${named[named.length - 1]}`;
  return `Can't reach the ${list} ${named.length === 1 ? "service" : "services"}.`;
}
