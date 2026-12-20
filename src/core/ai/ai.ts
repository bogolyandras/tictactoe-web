import type { AiError } from "../errors.ts";
import type { Mark, Position } from "../grid.ts";
import type { Result } from "../result.ts";
import type { WinLines } from "../winlines.ts";

export interface Ai {
  /** Discards all state. */
  newGame(lines: WinLines, mySide: Mark): void;
  /**
   * `opponent` is undefined only when the AI opens. The AI applies its own answer to
   * itself before returning, so the caller MUST place exactly that move.
   */
  play(opponent: Position | undefined): Result<Position, AiError>;
}
