/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_VERSION: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_PREFIX_AUTH: string;
  readonly VITE_PREFIX_TENANTS: string;
  readonly VITE_PREFIX_NOTIFICATIONS: string;
  readonly VITE_PREFIX_HRMS: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}
