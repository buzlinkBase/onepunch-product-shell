/** The permissions ticked (true) or unticked (false) since the role was opened, by permission id. */
export type PermissionEdits = Readonly<Record<string, boolean>>;

export const NO_PERMISSION_EDITS: PermissionEdits = {};

/**
 * The saved permissions with the edits on top. Keeping only the edits, not a copy of the whole
 * list, lets newer saved data show without losing them.
 */
export function applyPermissionEdits(
  savedIds: string[],
  edits: PermissionEdits,
): string[] {
  const kept = savedIds.filter((id) => edits[id] !== false);
  const added = Object.keys(edits).filter(
    (id) => edits[id] && !savedIds.includes(id),
  );
  return [...kept, ...added];
}

/** Whether the edits differ from what is saved; ticking and unticking the same box is no change. */
export function hasPermissionEdits(
  savedIds: string[],
  edits: PermissionEdits,
): boolean {
  return Object.entries(edits).some(
    ([id, checked]) => checked !== savedIds.includes(id),
  );
}

/**
 * Sets every one of `ids` to ticked or not, as `checkedIds` says. Only those that differ from what
 * is saved are kept as edits, so an untouched box still follows newer saved data.
 */
export function editPermissions(
  savedIds: string[],
  edits: PermissionEdits,
  ids: string[],
  checkedIds: string[],
): PermissionEdits {
  const others = Object.entries(edits).filter(([id]) => !ids.includes(id));
  const changed = ids
    .map((id) => [id, checkedIds.includes(id)] as const)
    .filter(([id, checked]) => checked !== savedIds.includes(id));
  return Object.fromEntries([...others, ...changed]);
}
