/// <reference types="vite/client" />

// The env vars this package reads. The consuming app's Vite build replaces them, which is why
// @onepunch/* ships TypeScript source and each app lists it in optimizeDeps.exclude.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_VERSION: string;
  readonly VITE_PREFIX_AUTH: string;
  readonly VITE_PREFIX_TENANTS: string;
  readonly VITE_PREFIX_NOTIFICATIONS: string;
}
