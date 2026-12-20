import type { Move } from "./grid.ts";

export type GameOutcome = "none" | "humanWon" | "humanLost" | "draw";

export interface TurnResult {
  human?: Move;
  ai?: Move;
  outcome: GameOutcome;
}
