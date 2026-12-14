import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app";
import { startAuthSessionSync } from "@onepunch/core/auth/auth-session-sync";
import { applyPersistedTheme } from "@onepunch/core/theme/apply-persisted-theme";
import { registerServices } from "@onepunch/core/http/service-registry";
import { API_PREFIX } from "./core/http/api-url.util";

// HRIS's service, asked about its own records for companies with HRIS (see app/products).
registerServices({ hrms: { prefix: API_PREFIX.hrms, label: "HR" } });

// Saved mode + company color land on <html> before the first paint.
applyPersistedTheme();

// Follow the session another tab signs in/out/switches (the session is shared by all tabs).
startAuthSessionSync();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
