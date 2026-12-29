import { permissionProduct, productLabel } from "../constants/label.const";
import { permissionHint } from "../constants/permission-hints.const";
import type { Permission } from "../models/api/response/role-response.model";

/**
 * The permissions of every feature that matches the search. A feature matches when each word is
 * found in its system, group, name, actions or hints, and comes back whole, so its checkbox still
 * ticks every action.
 */
export function searchPermissions(
  permissions: Permission[],
  search: string,
): Permission[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return permissions;

  const keyOf = (p: Permission) =>
    `${permissionProduct(p)}|${p.module}|${p.feature}`;
  const text = new Map<string, string>();
  for (const p of permissions) {
    const own = [
      p.action,
      permissionHint(p.feature, p.action),
      permissionHint(p.feature),
    ].join(" ");
    const known =
      text.get(keyOf(p)) ??
      `${productLabel(permissionProduct(p))} ${p.module} ${p.feature}`;
    text.set(keyOf(p), `${known} ${own}`.toLowerCase());
  }

  return permissions.filter((p) =>
    words.every((word) => text.get(keyOf(p))!.includes(word)),
  );
}
