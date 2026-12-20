import { expect, test } from "bun:test";
import { Grid } from "./grid.ts";

test("index and position are inverse, row-major", () => {
  const g = new Grid(7, 3);
  expect(g.index({ x: 2, y: 1 })).toBe(9);
  expect(g.position(9)).toEqual({ x: 2, y: 1 });
  expect(g.index({ x: 7, y: 0 })).toBeUndefined();
  expect(g.index({ x: -1, y: 0 })).toBeUndefined();
});

test("rejects empty grid", () => {
  expect(() => new Grid(0, 5)).toThrow();
});
