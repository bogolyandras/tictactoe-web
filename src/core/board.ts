import { err, ok, type Result } from "./result.ts";
import type { MoveError } from "./errors.ts";
import type { Cell, Grid, Mark, Move, Position } from "./grid.ts";
import type { WinLines } from "./winlines.ts";

export type BoardStatus = "inProgress" | "won" | "draw";

export interface MoveResult {
  index: number;
  status: BoardStatus;
}

export interface ReadonlyBoard {
  readonly grid: Grid;
  readonly status: BoardStatus;
  readonly history: readonly Move[];
  cell(p: Position): Cell | undefined;
  cellAt(index: number): Cell;
  lastMove(): Move | undefined;
  winner(): Mark | undefined;
  isWinningCell(index: number): boolean;
  winningCells(): readonly Position[];
}

const EMPTY = 0;
const CROSS = 1;
const NAUGHT = 2;
const CELL_NAMES: readonly Cell[] = ["empty", "cross", "naught"];
const code = (m: Mark) => (m === "cross" ? CROSS : NAUGHT);

/** Rules authority. Knows the grid and win lines; knows nothing about the AI or the UI. */
export class Board implements ReadonlyBoard {
  private cells: Uint8Array;
  private winningMask: boolean[];
  private winning: Position[] = [];
  private moves: Move[] = [];
  status: BoardStatus = "inProgress";

  constructor(
    readonly grid: Grid,
    private readonly lines: WinLines,
  ) {
    this.cells = new Uint8Array(grid.cellCount);
    this.winningMask = new Array<boolean>(grid.cellCount).fill(false);
  }

  get history(): readonly Move[] {
    return this.moves;
  }

  place(move: Move): Result<MoveResult, MoveError> {
    if (this.status !== "inProgress") return err("GameOver");
    const last = this.moves.at(-1);
    if (last && last.mark === move.mark) return err("NotYourTurn");
    const index = this.grid.index(move.position);
    if (index === undefined) return err("OutOfBounds");
    if (this.cells[index] !== EMPTY) return err("CellOccupied");

    const c = code(move.mark);
    this.cells[index] = c;
    this.moves.push({ position: { ...move.position }, mark: move.mark });

    // Only lines through the new cell can have been completed.
    const won = new Set<number>();
    for (const id of this.lines.through[index]!) {
      const line = this.lines.lines[id]!;
      if (line.every((i) => this.cells[i] === c)) line.forEach((i) => won.add(i));
    }
    if (won.size > 0) {
      const sorted = [...won].sort((a, b) => a - b);
      for (const i of sorted) this.winningMask[i] = true;
      this.winning = sorted.map((i) => this.grid.position(i));
      this.status = "won";
    } else if (this.moves.length === this.grid.cellCount) {
      this.status = "draw";
    }
    return ok({ index, status: this.status });
  }

  cell(p: Position): Cell | undefined {
    const i = this.grid.index(p);
    return i === undefined ? undefined : this.cellAt(i);
  }

  cellAt(index: number): Cell {
    return CELL_NAMES[this.cells[index]!] ?? "empty";
  }

  lastMove(): Move | undefined {
    return this.moves.at(-1);
  }

  winner(): Mark | undefined {
    return this.status === "won" ? this.moves.at(-1)!.mark : undefined;
  }

  isWinningCell(index: number): boolean {
    return this.winningMask[index] === true;
  }

  winningCells(): readonly Position[] {
    return this.winning;
  }

  reset(): void {
    this.cells.fill(EMPTY);
    this.winningMask.fill(false);
    this.winning = [];
    this.moves = [];
    this.status = "inProgress";
  }
}
