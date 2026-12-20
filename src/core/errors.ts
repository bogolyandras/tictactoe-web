import type { Position } from "./grid.ts";

export type MoveError = "OutOfBounds" | "GameOver" | "NotYourTurn" | "CellOccupied";
export type AiError = "NotStarted" | "InvalidOpponentMove" | "NoMovesLeft";

export type GameErrorKind = MoveError | "AiFailed" | "AiInvalidMove";

export interface GameError {
  kind: GameErrorKind;
  position?: Position;
  /** AiInvalidMove: why the board rejected the AI's move. */
  moveCause?: MoveError;
  /** AiFailed: why the AI failed. */
  aiCause?: AiError;
  /** History length when it happened. */
  moveNumber: number;
}

/** Human move rejected, nothing changed. Everything else is a fault. */
export const isRejectedHumanMove = (e: GameError): boolean => e.kind !== "AiFailed" && e.kind !== "AiInvalidMove";

export function describe(e: GameError): string {
  let text: string;
  switch (e.kind) {
    case "OutOfBounds":
      text = "Move outside of the table";
      break;
    case "GameOver":
      text = "The game is over";
      break;
    case "NotYourTurn":
      text = "Not your turn";
      break;
    case "CellOccupied":
      text = "The cell is occupied";
      break;
    case "AiFailed":
      text = `The AI failed (${e.aiCause ?? "unknown"})`;
      break;
    case "AiInvalidMove":
      text = `The AI proposed an invalid move (${e.moveCause ?? "unknown"})`;
      break;
  }
  if (e.position) text += ` at (${e.position.x},${e.position.y})`;
  return `${text} after ${e.moveNumber} moves`;
}
