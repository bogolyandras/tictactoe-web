import { describe, expect, test } from "bun:test";
import { Board } from "./board.ts";
import { Grid, type Mark, type Position } from "./grid.ts";
import { WinLines } from "./winlines.ts";

const make = (w = 9, h = 9) => {
  const grid = new Grid(w, h);
  return new Board(grid, new WinLines(grid, 5));
};
const p = (x: number, y: number): Position => ({ x, y });

/** Play cross moves at `crosses` with naught fillers in a safe spot. */
function play(board: Board, crosses: Position[], fillers: Position[]): void {
  let f = 0;
  crosses.forEach((c, k) => {
    expect(board.place({ position: c, mark: "cross" }).ok).toBe(true);
    if (k < crosses.length - 1) expect(board.place({ position: fillers[f++]!, mark: "naught" }).ok).toBe(true);
  });
}

describe("Board rules", () => {
  test("first move may be either mark, then marks alternate", () => {
    const b = make();
    expect(b.place({ position: p(0, 0), mark: "naught" }).ok).toBe(true);
    const r = b.place({ position: p(1, 0), mark: "naught" });
    expect(r).toEqual({ ok: false, error: "NotYourTurn" });
    expect(b.place({ position: p(1, 0), mark: "cross" }).ok).toBe(true);
  });
  test("occupied and out of bounds", () => {
    const b = make();
    b.place({ position: p(0, 0), mark: "cross" });
    expect(b.place({ position: p(0, 0), mark: "naught" })).toEqual({ ok: false, error: "CellOccupied" });
    expect(b.place({ position: p(9, 0), mark: "naught" })).toEqual({ ok: false, error: "OutOfBounds" });
  });
  test("check order: NotYourTurn before OutOfBounds", () => {
    const b = make();
    b.place({ position: p(0, 0), mark: "cross" });
    expect(b.place({ position: p(99, 0), mark: "cross" })).toEqual({ ok: false, error: "NotYourTurn" });
  });

  const fillers = [p(0, 8), p(1, 8), p(2, 8), p(3, 8)];
  const directions: [string, Position[]][] = [
    ["horizontal", [p(1, 1), p(2, 1), p(3, 1), p(4, 1), p(5, 1)]],
    ["vertical", [p(1, 1), p(1, 2), p(1, 3), p(1, 4), p(1, 5)]],
    ["diagonal \\", [p(1, 1), p(2, 2), p(3, 3), p(4, 4), p(5, 5)]],
    ["diagonal /", [p(5, 1), p(4, 2), p(3, 3), p(2, 4), p(1, 5)]],
  ];
  for (const [name, cells] of directions) {
    test(`win ${name}`, () => {
      const b = make();
      play(b, cells, fillers);
      expect(b.status).toBe("won");
      expect(b.winner()).toBe("cross");
      expect(b.winningCells()).toHaveLength(5);
      for (const c of cells) expect(b.isWinningCell(b.grid.index(c)!)).toBe(true);
      expect(b.place({ position: p(8, 8), mark: "naught" })).toEqual({ ok: false, error: "GameOver" });
    });
  }

  test("double-line win highlights all cells (cross shape)", () => {
    const b = make();
    // Horizontal arm x=1..5,y=3 and vertical arm x=3,y=1..5; last move (3,3) completes both.
    const crosses = [p(1, 3), p(2, 3), p(4, 3), p(5, 3), p(3, 1), p(3, 2), p(3, 4), p(3, 5), p(3, 3)];
    play(b, crosses, [p(0, 8), p(1, 8), p(2, 8), p(3, 8), p(5, 8), p(6, 8), p(7, 8), p(8, 8)]);
    expect(b.status).toBe("won");
    expect(b.winningCells()).toHaveLength(9);
  });

  test("draw on a full board", () => {
    // 2x2 grid cannot win (no lines): fill it.
    const b = make(2, 2);
    const marks: Mark[] = ["cross", "naught", "cross", "naught"];
    marks.forEach((m, i) => b.place({ position: b.grid.position(i), mark: m }));
    expect(b.status).toBe("draw");
    expect(b.winner()).toBeUndefined();
  });

  test("reset clears everything", () => {
    const b = make();
    play(b, directions[0]![1], fillers);
    b.reset();
    expect(b.status).toBe("inProgress");
    expect(b.history).toHaveLength(0);
    expect(b.winningCells()).toHaveLength(0);
    expect(b.cell(p(1, 1))).toBe("empty");
  });
});
