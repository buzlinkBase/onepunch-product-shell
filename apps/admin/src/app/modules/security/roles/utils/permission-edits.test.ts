import { describe, expect, it } from "vitest";
import {
  applyPermissionEdits,
  editPermissions,
  hasPermissionEdits,
  NO_PERMISSION_EDITS,
} from "./permission-edits";

describe("permission edits", () => {
  it("adds ticked and drops unticked permissions, keeping the rest", () => {
    const edits = editPermissions(
      ["a", "b"],
      NO_PERMISSION_EDITS,
      ["a", "c"],
      ["c"],
    );
    expect(applyPermissionEdits(["a", "b"], edits)).toEqual(["b", "c"]);
  });

  it("keeps the edits when newer saved permissions arrive", () => {
    const edits = editPermissions(
      ["a", "b"],
      NO_PERMISSION_EDITS,
      ["a", "c"],
      ["a", "c"],
    );
    expect(edits).toEqual({ c: true });
    expect(applyPermissionEdits(["new"], edits)).toEqual(["new", "c"]);
  });

  it("counts a box ticked and unticked again as no change", () => {
    const ticked = editPermissions([], NO_PERMISSION_EDITS, ["a"], ["a"]);
    expect(hasPermissionEdits([], ticked)).toBe(true);
    expect(hasPermissionEdits([], editPermissions([], ticked, ["a"], []))).toBe(
      false,
    );
  });
});
