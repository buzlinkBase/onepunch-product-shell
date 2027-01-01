# onepunch-platform

Shared front-end packages for every One Punch product, and (to come) the One Punch Admin app.
See README.md for the packages and how products consume them.

## Rules

- **No product code.** Nothing here imports from or names a product's modules. A product extends
  the platform through the ports it offers, never by the platform knowing the product. Examples:
  `registerServices` for its API services, and `useTenantHub({ onAccessChanged, platformTopicKeys, reconnectKeys })`
  for its hub reactions.
- **Relative imports inside a package.** There is no `@/` alias, because it would resolve to the
  consuming app's `src`. Across packages, use `@onepunch/core/...`.
- **Layering:** `ui` may import `core`, and `core` imports neither.
- **Sessions are per tab** (`core/src/auth/auth-storage.ts`): a tab's token and company live in
  sessionStorage, and localStorage is only the seed new tabs start from. `save` is for a session the
  person chose (it writes the seed too); `saveForTab` is for silent refreshes. Never read or write
  the `auth_*` keys directly, and never let one tab's company change another's.
- **Source is the published artifact.** Packages ship TypeScript, and apps list them in
  `optimizeDeps.exclude`. Don't add a build step that inlines `import.meta.env`.
- Public paths are part of the API. Moving or renaming a file is a breaking change: add a changeset
  with a major bump, or leave a re-export behind.

## Conventions (same as the HRIS app)

Stack: React 19, TypeScript 6, antd v6, Tailwind v4, TanStack Router and Query, Zustand, React Hook
Form with Zod, Axios, SignalR and Vitest.

- Names are kebab-case, enforced by the pre-commit hook.
- No inline `style` props.
- Every navigation entry and group heading has an icon, in every product.
- User-facing text says "company", never "tenant".
- Sections of a setup, settings or record page use `SectionNav` / `SectionTabs`, never a row of antd
  `Tabs`. Plain tabs are only for switching views over one list or report (Pending / Processed).
- Date ranges use `MobileRangePicker`.
- antd's `Button` is replaced by `components/button/button`.
- Write code that passes `pnpm typecheck`, `pnpm lint` and `pnpm format:check`. Tests sit next to
  the code as `*.test.ts`.
