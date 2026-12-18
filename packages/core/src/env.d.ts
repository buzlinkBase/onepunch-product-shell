/// <reference types="vite/client" />

// The env vars this package reads. The consuming app's Vite build replaces them, which is why
// @onepunch/* ships TypeScript source and each app lists it in optimizeDeps.exclude.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_VERSION: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_PREFIX_AUTH: string;
  readonly VITE_PREFIX_TENANTS: string;
  readonly VITE_PREFIX_NOTIFICATIONS: string;
}

// Where each One Punch app is served (see products/products.ts). Optional: unset = not deployed.
interface ImportMetaEnv {
  readonly VITE_PRODUCT_URL_ADMIN?: string;
  readonly VITE_PRODUCT_URL_HRIS?: string;
  readonly VITE_PRODUCT_URL_ACCOUNTING?: string;
  readonly VITE_PRODUCT_URL_PROCUREMENT?: string;
  readonly VITE_PRODUCT_URL_WATERWORKS?: string;
}
