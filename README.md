# One Punch platform

Shared front-end code for every One Punch product (HRIS, Accounting, Procurement, …) and, in
`apps/admin`, the One Punch Admin app: sign-in, company, users and roles, subscription.

| Package          | What's in it                                                                                                                                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@onepunch/core` | Session and sign-in (`auth/`), HTTP client and interceptors (`http/`), company hub (`signalr/`), subscription state (`subscription/`), stores, theme                                                                                                        |
| `@onepunch/ui`   | Product-neutral components (`components/`), the plan, lock and subscription banners (`subscription/components/`), the Terms (`legal/`), the Help Center engine (`help/`: each app passes its own guides) and the shared stylesheet (`styles/one-punch.css`) |

`@onepunch/ui` depends on `@onepunch/core`, and neither depends on a product.

## Running the Admin app

```bash
pnpm install
pnpm dev                   # Admin app on http://localhost:5174
```

It needs AuthApi, TenantApi and NotificationApi running locally, same as for HRIS. Their CORS
origins must include `http://localhost:5174`. Copy `apps/admin/.env.example` to `apps/admin/.env`
if it's missing. If you're already signed in to HRIS on localhost, the Admin app picks up the
same session.

## Using the packages in a product

Imports mirror the paths the code had in the HRIS app:

```ts
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { Button } from "@onepunch/ui/components/button/button";
```

The packages ship TypeScript source and read `import.meta.env.VITE_*`, so the app's Vite build
must transform them like its own code:

```ts
// vite.config.ts
optimizeDeps: {
  exclude: ["@onepunch/core", "@onepunch/ui"],
  // Their own dependencies still need pre-bundling, or a CommonJS one reached only through them
  // (react-markdown -> style-to-js) fails in the browser. Copy the list from apps/admin/vite.config.ts.
  include: ["antd", "react-markdown", "dayjs/plugin/utc", /* ... */],
},
```

The app provides the platform env vars (`VITE_API_URL`, `VITE_API_VERSION`, `VITE_PREFIX_AUTH`,
`VITE_PREFIX_TENANTS`, `VITE_PREFIX_NOTIFICATIONS`). It adds its own services and names them for
the connection banner once at startup:

```ts
registerServices({
  hrms: { prefix: import.meta.env.VITE_PREFIX_HRMS, label: "HR" },
});
```

### Installing from GitHub Packages

Put a GitHub token with `read:packages` in your user-level `~/.npmrc` (pnpm ignores tokens in a
repo's `.npmrc`):

```
//npm.pkg.github.com/:_authToken=<token>
```

The product's `.npmrc` maps the scope: `@onepunch:registry=https://npm.pkg.github.com`.

### Working on a package and a product together

In the product, point the dependency at your checkout until the change is published:

```bash
pnpm add @onepunch/core@link:../../platform/packages/core
```

Revert to the published version before committing the product.

## Commands

```bash
pnpm install
pnpm typecheck      # tsc for every package
pnpm lint
pnpm format         # format:check to verify
pnpm test:run       # every package's tests (pnpm test = watch)
pnpm changeset      # describe a change for the next release
pnpm release        # typecheck + tests + publish changed packages (needs write:packages)
```
