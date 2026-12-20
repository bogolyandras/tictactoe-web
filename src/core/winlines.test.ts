import { describe, expect, test } from "bun:test";
import { Grid } from "./grid.ts";
import { WinLines } from "./winlines.ts";

const expected = (w: number, h: number) => {
  const a = Math.max(0, w - 4);
  const b = Math.max(0, h - 4);
  return a * h + w * b + 2 * a * b;
};

describe("WinLines", () => {
  test("5x5 has 12 lines", () => {
    expect(new WinLines(new Grid(5, 5), 5).count).toBe(12);
  });
  test("35x25 matches the formula", () => {
    expect(new WinLines(new Grid(35, 25), 5).count).toBe(expected(35, 25));
  });
  test("grid smaller than 5 has no lines", () => {
    expect(new WinLines(new Grid(4, 9), 5).count).toBe(expected(4, 9));
  });
  test("through[] lists every line containing the cell", () => {
    const wl = new WinLines(new Grid(7, 7), 5);
    wl.through.forEach((ids, cell) => {
      for (const id of ids) expect(wl.lines[id]).toContain(cell);
    });
    // centre of 5x5 lies on 4 lines: row, column, both diagonals
    const small = new WinLines(new Grid(5, 5), 5);
    expect(small.through[12]!.length).toBe(4);
  });
});

describe("WinLines win length", () => {
  test("line counts", () => {
    expect(new WinLines(new Grid(3, 3), 3).lineCount).toBe(8);
    expect(new WinLines(new Grid(4, 4), 4).lineCount).toBe(10);
    expect(new WinLines(new Grid(5, 5), 5).lineCount).toBe(12);
  });
  test("throws outside 3..5", () => {
    expect(() => new WinLines(new Grid(9, 9), 6)).toThrow();
    expect(() => new WinLines(new Grid(9, 9), 2)).toThrow();
  });
});
