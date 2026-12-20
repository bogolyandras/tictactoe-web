import { createSignal } from "solid-js";
import { describe, isRejectedHumanMove, type GameError } from "../core/errors.ts";
import { fiveInARow } from "../core/gamerules.ts";
import { GameModel } from "../core/gamemodel.ts";
import { GridCursor } from "../core/gridcursor.ts";
import type { Cell, Position } from "../core/grid.ts";
import type { Result } from "../core/result.ts";
import type { GameOutcome, TurnResult } from "../core/turnresult.ts";

/**
 * The one place that knows both worlds: the mutable GameModel and Solid's signals.
 * Each cell has a data-less "dirty" signal; cells re-read the board when theirs fires.
 */
export function createGame(width = 35, height = 25) {
  const model = new GameModel(fiveInARow(width, height));
  const board = model.board;
  const grid = board.grid;
  const cursor = new GridCursor(grid);

  const dirty = Array.from({ length: grid.cellCount }, () => createSignal<void>(undefined, { equals: false }));
  const touch = (i: number) => dirty[i]![1](undefined);
  const track = (i: number) => dirty[i]![0]();

  const [outcome, setOutcome] = createSignal<GameOutcome>("none");
  const [error, setError] = createSignal<GameError | undefined>(undefined);
  const [humanStarts, setHumanStartsSignal] = createSignal(model.humanStarts);

  let lastIndex: number | undefined;

  const locked = () => outcome() !== "none" || error() !== undefined;

  const cellAt = (i: number): Cell => {
    track(i);
    return board.cellAt(i);
  };
  const isWinning = (i: number) => {
    track(i);
    return board.isWinningCell(i);
  };
  const isLast = (i: number) => {
    track(i);
    return lastIndex === i;
  };
  const isCursor = (i: number) => {
    track(i);
    return cursor.index === i;
  };
  const isDisabled = (i: number) => cellAt(i) !== "empty" || locked();

  const touchAll = () => {
    for (let i = 0; i < grid.cellCount; i++) touch(i);
  };

  /** Applies a model result to the signals. Touches only the cells that changed. */
  function sync(result: Result<TurnResult, GameError>): void {
    if (!result.ok) {
      if (!isRejectedHumanMove(result.error)) setError(result.error);
      return;
    }
    const turn = result.value;
    for (const m of [turn.human, turn.ai]) if (m) touch(grid.index(m.position)!);

    const last = board.lastMove();
    const newLast = last ? grid.index(last.position) : undefined;
    if (newLast !== lastIndex) {
      if (lastIndex !== undefined) touch(lastIndex);
      lastIndex = newLast;
      if (newLast !== undefined) touch(newLast);
    }

    if (turn.outcome === "humanWon" || turn.outcome === "humanLost") {
      for (const p of board.winningCells()) touch(grid.index(p)!);
    }
    setOutcome(turn.outcome);
  }

  /** Full refresh after the board was reset: the only O(cells) operation. */
  function resync(result: Result<TurnResult, GameError>): void {
    lastIndex = undefined;
    setError(undefined);
    setOutcome("none");
    touchAll();
    sync(result);
  }

  function setCursor(p: Position): void {
    if (!grid.contains(p)) return;
    const old = cursor.index;
    cursor.set(p);
    touch(old);
    touch(cursor.index);
  }

  return {
    grid,
    width: grid.width,
    height: grid.height,
    cellAt,
    isWinning,
    isLast,
    isCursor,
    isDisabled,
    outcome,
    error,
    errorText: () => {
      const e = error();
      return e ? describe(e) : "";
    },
    humanStarts,

    place(p: Position): void {
      sync(model.placeHuman(p));
    },
    newGame(): void {
      resync(model.newGame());
    },
    setHumanStarts(b: boolean): void {
      const wasEmpty = board.history.length === 0;
      const result = model.setHumanStarts(b);
      setHumanStartsSignal(b);
      if (wasEmpty) resync(result);
      else sync(result);
    },
    setCursor,
    moveCursor(dx: number, dy: number): number {
      const old = cursor.index;
      cursor.move(dx, dy);
      touch(old);
      touch(cursor.index);
      return cursor.index;
    },
  };
}

export type Game = ReturnType<typeof createGame>;
