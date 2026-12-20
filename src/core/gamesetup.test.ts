import { describe, expect, test } from "bun:test";
import { GameModel } from "./gamemodel.ts";
import { validate } from "./gamerules.ts";
import { rules, sideRange, winLengthOf, withMode, type GameMode, type GameSetup } from "./gamesetup.ts";

const modes: GameMode[] = ["three", "four", "five"];
const sizes = [-5, 0, 3, 4, 5, 10, 50, 51, 1000];

describe("rules(setup)", () => {
  test("is always valid with the right win length", () => {
    for (const mode of modes)
      for (const width of sizes)
        for (const height of sizes) {
          const r = rules({ mode, width, height, humanStarts: true });
          expect(validate(r)).toBeUndefined();
          expect(r.winLength).toBe(winLengthOf(mode));
          const { min, max } = sideRange(mode);
          expect(r.width >= min && r.width <= max && r.height >= min && r.height <= max).toBe(true);
        }
  });
  test("NaN and non-integers", () => {
    expect(rules({ mode: "four", width: NaN, height: 7.6, humanStarts: true })).toEqual({ width: 15, height: 8, winLength: 4 });
    expect(rules({ mode: "five", width: Infinity, height: NaN, humanStarts: true })).toEqual({ width: 35, height: 25, winLength: 5 });
  });
  test("three is always 3x3", () => {
    expect(rules({ mode: "three", width: 20, height: 20, humanStarts: true })).toEqual({ width: 3, height: 3, winLength: 3 });
  });
});

describe("withMode", () => {
  test("resets size, keeps humanStarts", () => {
    const s: GameSetup = { mode: "five", width: 10, height: 12, humanStarts: false };
    expect(withMode(s, "four")).toEqual({ mode: "four", width: 15, height: 15, humanStarts: false });
    expect(withMode(s, "three")).toEqual({ mode: "three", width: 3, height: 3, humanStarts: false });
    expect(withMode(s, "five")).toEqual({ mode: "five", width: 35, height: 25, humanStarts: false });
  });
});

describe("GameModel rules", () => {
  test("throws on invalid rules", () => {
    expect(() => new GameModel({ width: 3, height: 3, winLength: 4 })).toThrow("invalid game rules");
  });
});
