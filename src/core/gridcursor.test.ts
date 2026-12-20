import { expect, test } from "bun:test";
import { Grid } from "./grid.ts";
import { GridCursor } from "./gridcursor.ts";

test("starts at the centre", () => {
  const c = new GridCursor(new Grid(35, 25));
  expect(c.position).toEqual({ x: 17, y: 12 });
  expect(c.index).toBe(12 * 35 + 17);
});

test("clamps at all four edges", () => {
  const c = new GridCursor(new Grid(5, 4));
  c.move(-99, 0);
  expect(c.position.x).toBe(0);
  c.move(99, 0);
  expect(c.position.x).toBe(4);
  c.move(0, -99);
  expect(c.position.y).toBe(0);
  c.move(0, 99);
  expect(c.position.y).toBe(3);
});

test("set syncs and ignores out of bounds", () => {
  const c = new GridCursor(new Grid(5, 5));
  c.set({ x: 1, y: 2 });
  expect(c.position).toEqual({ x: 1, y: 2 });
  c.set({ x: 9, y: 9 });
  expect(c.position).toEqual({ x: 1, y: 2 });
});
