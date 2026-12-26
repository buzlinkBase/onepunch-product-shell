import { describe, expect, it } from "vitest";
import { inkBox, removePaper } from "./ink";

const blank = (width: number, height: number) =>
  new Uint8ClampedArray(width * height * 4);

describe("inkBox", () => {
  it("is null when nothing is drawn", () =>
    expect(inkBox(blank(10, 10), 10, 10)).toBeNull());

  it("fits the ink with a margin, inside the canvas", () => {
    const pixels = blank(20, 10);
    for (const [x, y] of [
      [1, 5],
      [12, 7],
    ] as const)
      pixels[(y * 20 + x) * 4 + 3] = 255;
    expect(inkBox(pixels, 20, 10, 2)).toEqual({
      x: 0,
      y: 3,
      width: 15,
      height: 7,
    });
  });
});

describe("removePaper", () => {
  it("clears light pixels and keeps the ink", () => {
    const pixels = new Uint8ClampedArray([
      250, 248, 240, 255, 20, 30, 120, 255,
    ]);
    removePaper(pixels);
    expect([pixels[3], pixels[7]]).toEqual([0, 255]);
  });
});
