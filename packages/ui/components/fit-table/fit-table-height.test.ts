import { describe, expect, it } from "vitest";

import { fitTableHeight, MIN_TABLE_BODY_HEIGHT } from "./fit-table-height";

describe("fitTableHeight", () => {
  it("gives the rows the room left in the window", () => {
    expect(
      fitTableHeight({ viewportHeight: 900, bodyTop: 250, below: 80 }),
    ).toBe(570);
  });

  it("takes a full window when the table starts too far down", () => {
    expect(
      fitTableHeight({ viewportHeight: 900, bodyTop: 1500, below: 80 }),
    ).toBe(716);
  });

  it("never goes below the minimum", () => {
    expect(
      fitTableHeight({ viewportHeight: 300, bodyTop: 250, below: 80 }),
    ).toBe(MIN_TABLE_BODY_HEIGHT);
  });
});
