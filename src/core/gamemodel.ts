import { HeuristicAi } from "./ai/heuristicai.ts";
import type { Ai } from "./ai/ai.ts";
import { Board, type ReadonlyBoard } from "./board.ts";
import type { GameError } from "./errors.ts";
import { validate, type GameRules } from "./gamerules.ts";
import { Grid, opposite, type Mark, type Move, type Position } from "./grid.ts";
import { err, ok, type Result } from "./result.ts";
import type { TurnResult } from "./turnresult.ts";
import { WinLines } from "./winlines.ts";

/** The single entry point, and the only code that moves information between Board and Ai. */
export class GameModel {
  readonly humanMark: Mark = "naught";
  humanStarts = true;

  private readonly lines: WinLines;
  private readonly _board: Board;
  private faultError: GameError | undefined;

  constructor(
    readonly rules: GameRules,
    private readonly ai: Ai = new HeuristicAi(),
  ) {
    if (validate(rules) !== undefined) throw new Error("invalid game rules");
    const grid = new Grid(rules.width, rules.height);
    this.lines = new WinLines(grid, rules.winLength);
    this._board = new Board(grid, this.lines);
    this.ai.newGame(this.lines, opposite(this.humanMark));
  }

  get board(): ReadonlyBoard {
    return this._board;
  }

  get fault(): GameError | undefined {
    return this.faultError;
  }

  placeHuman(p: Position): Result<TurnResult, GameError> {
    if (this.faultError) return err(this.faultError);

    const human: Move = { position: p, mark: this.humanMark };
    const placed = this._board.place(human);
    if (!placed.ok) {
      return err({ kind: placed.error, position: p, moveNumber: this._board.history.length });
    }

    const turn: TurnResult = { human, outcome: "none" };
    if (placed.value.status === "won") {
      turn.outcome = "humanWon";
      return ok(turn);
    }
    if (placed.value.status === "draw") {
      turn.outcome = "draw";
      return ok(turn);
    }
    return this.answer(turn, p);
  }

  newGame(): Result<TurnResult, GameError> {
    this.faultError = undefined;
    this._board.reset();
    this.ai.newGame(this.lines, opposite(this.humanMark));
    const turn: TurnResult = { outcome: "none" };
    return this.humanStarts ? ok(turn) : this.answer(turn, undefined);
  }

  /** Restarts only if the board is still empty; otherwise just stores the preference. */
  setHumanStarts(b: boolean): Result<TurnResult, GameError> {
    this.humanStarts = b;
    if (this._board.history.length === 0) return this.newGame();
    return ok({ outcome: "none" });
  }

  private answer(turn: TurnResult, humanMove: Position | undefined): Result<TurnResult, GameError> {
    const played = this.ai.play(humanMove);
    if (!played.ok) return err(this.setFault({ kind: "AiFailed", aiCause: played.error }));

    const aiMove: Move = { position: played.value, mark: opposite(this.humanMark) };
    const placed = this._board.place(aiMove);
    if (!placed.ok) {
      return err(this.setFault({ kind: "AiInvalidMove", moveCause: placed.error, position: played.value }));
    }
    turn.ai = aiMove;
    if (placed.value.status === "won") turn.outcome = "humanLost";
    else if (placed.value.status === "draw") turn.outcome = "draw";
    return ok(turn);
  }

  private setFault(e: Omit<GameError, "moveNumber">): GameError {
    this.faultError = { ...e, moveNumber: this._board.history.length };
    return this.faultError;
  }
}
