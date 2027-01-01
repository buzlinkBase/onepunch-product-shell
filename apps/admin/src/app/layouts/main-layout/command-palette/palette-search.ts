import type { ReactNode } from "react";
import type { AdminNavGroup } from "../navigation";

export interface PalettePage {
  path: string;
  label: string;
  icon: ReactNode;
  /** The menu group the page sits under, e.g. "Organization". */
  group: string;
}

/** Every page in the (already permission-filtered) menu, with its group. */
export function collectPalettePages(groups: AdminNavGroup[]): PalettePage[] {
  return groups.flatMap((group) =>
    group.items.map(({ path, label, icon }) => ({
      path,
      label,
      icon,
      group: group.label,
    })),
  );
}

/**
 * Pages matching every word of the query, label matches before group matches. An empty query
 * returns every page in menu order, so the search doubles as a list of all pages.
 */
export function searchPalettePages(
  pages: PalettePage[],
  query: string,
): PalettePage[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return pages;

  const score = (page: PalettePage) => {
    const label = page.label.toLowerCase();
    const hits = words.filter((word) => label.includes(word)).length;
    return hits * 2 + (label.startsWith(words[0]) ? 1 : 0);
  };
  return pages
    .filter((page) => {
      const text = `${page.label} ${page.group}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => score(b) - score(a));
}

export const PINNED_GROUP = "Pinned";
export const RECENT_GROUP = "Recent";

/**
 * What the search shows before anything is typed: pinned pages, recent ones, then the whole menu.
 * Recent leaves out pinned pages and the page already open. Paths not in `pages` (a permission or
 * the plan changed) are dropped.
 */
export function browsePalettePages(
  pages: PalettePage[],
  shortcuts: {
    pinned: readonly string[];
    recent: readonly string[];
    currentPath?: string;
  },
): PalettePage[] {
  const { pinned, recent, currentPath } = shortcuts;
  const byPath = new Map(pages.map((page) => [page.path, page]));
  const section = (paths: readonly string[], group: string) =>
    paths.flatMap((path) => {
      const page = byPath.get(path);
      return page ? [{ ...page, group }] : [];
    });
  return [
    ...section(pinned, PINNED_GROUP),
    ...section(
      recent.filter((path) => path !== currentPath && !pinned.includes(path)),
      RECENT_GROUP,
    ),
    ...pages,
  ];
}
