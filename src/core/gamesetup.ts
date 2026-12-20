import { fiveInARow, fourInARow, threeInARow, type GameRules } from "./gamerules.ts";

export type GameMode = "three" | "four" | "five";

export interface GameSetup {
  mode: GameMode;
  width: number;
  height: number;
  humanStarts: boolean;
}

export const winLengthOf = (m: GameMode): number => ({ three: 3, four: 4, five: 5 })[m];

export const sideRange = (m: GameMode): { min: number; max: number } =>
  m === "three" ? { min: 3, max: 3 } : { min: winLengthOf(m), max: 50 };

const defaultRules = (m: GameMode): GameRules =>
  m === "three" ? threeInARow() : m === "four" ? fourInARow() : fiveInARow();

const clampSide = (v: number, m: GameMode, fallback: number): number => {
  const { min, max } = sideRange(m);
  const n = Number.isFinite(v) ? Math.round(v) : fallback;
  return Math.min(max, Math.max(min, n));
};

/** Always valid: sizes are clamped into the mode's range; NaN falls back to the mode's default. */
export function rules(s: GameSetup): GameRules {
  const d = defaultRules(s.mode);
  return {
    width: clampSide(s.width, s.mode, d.width),
    height: clampSide(s.height, s.mode, d.height),
    winLength: winLengthOf(s.mode),
  };
}

/** Sets the mode, resets the size to that mode's default, keeps humanStarts. */
export function withMode(s: GameSetup, m: GameMode): GameSetup {
  const d = defaultRules(m);
  return { mode: m, width: d.width, height: d.height, humanStarts: s.humanStarts };
}
