export const MIN_WIN_LENGTH = 3;
export const MAX_WIN_LENGTH = 5;
export const MAX_BOARD_SIDE = 50;

export interface GameRules {
  width: number;
  height: number;
  winLength: number;
}

export type RulesError = "WinLengthOutOfRange" | "BoardTooSmall" | "BoardTooLarge";

export const threeInARow = (): GameRules => ({ width: 3, height: 3, winLength: 3 });
export const fourInARow = (w = 15, h = 15): GameRules => ({ width: w, height: h, winLength: 4 });
export const fiveInARow = (w = 35, h = 25): GameRules => ({ width: w, height: h, winLength: 5 });

/** undefined when playable. Checks in order: win length, too small, too large. */
export function validate(r: GameRules): RulesError | undefined {
  if (!Number.isInteger(r.winLength) || r.winLength < MIN_WIN_LENGTH || r.winLength > MAX_WIN_LENGTH) {
    return "WinLengthOutOfRange";
  }
  if (!(r.width >= r.winLength) || !(r.height >= r.winLength)) return "BoardTooSmall";
  if (r.width > MAX_BOARD_SIDE || r.height > MAX_BOARD_SIDE) return "BoardTooLarge";
  if (!Number.isInteger(r.width) || !Number.isInteger(r.height)) return "BoardTooSmall";
  return undefined;
}
