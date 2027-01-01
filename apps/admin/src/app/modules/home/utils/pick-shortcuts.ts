/** The pages people open most, in the order Home shows them. */
export const SHORTCUT_PATHS: readonly string[] = [
  "/employees",
  "/security/users",
  "/security/roles",
  "/organization/branches",
  "/organization/departments",
  "/billing",
];

export const MAX_SHORTCUTS = 6;

/**
 * The few pages Home offers: the preferred ones this person can open, topped up with their other
 * menu pages in menu order. Everything else is a Ctrl+K away.
 */
export function pickShortcuts<T extends { path: string }>(
  pages: readonly T[],
  preferred = SHORTCUT_PATHS,
  max = MAX_SHORTCUTS,
): T[] {
  const first = preferred.flatMap(
    (path) => pages.find((page) => page.path === path) ?? [],
  );
  const rest = pages.filter(
    (page) => page.path !== "/" && !preferred.includes(page.path),
  );
  return [...first, ...rest].slice(0, max);
}
