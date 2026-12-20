import { err, ok, type Result } from "../result.ts";
import type { AiError } from "../errors.ts";
import type { Mark, Position } from "../grid.ts";
import { MAX_WIN_LENGTH } from "../gamerules.ts";
import type { WinLines } from "../winlines.ts";
import type { Ai } from "./ai.ts";

/** Index k = number of open rows holding >= k marks (k = 0: all open rows). */
interface ThreatHistogram {
  mine: number[];
  theirs: number[];
}

const newHistogram = (): ThreatHistogram => ({
  mine: new Array<number>(MAX_WIN_LENGTH + 1).fill(0),
  theirs: new Array<number>(MAX_WIN_LENGTH + 1).fill(0),
});

function addLine(profile: ThreatHistogram, mine: number, theirs: number, sign: number): void {
  if (theirs === 0) {
    profile.mine[0]! += sign;
    for (let k = 1; k <= mine; k++) profile.mine[k]! += sign;
  }
  if (mine === 0) {
    profile.theirs[0]! += sign;
    for (let k = 1; k <= theirs; k++) profile.theirs[k]! += sign;
  }
}

function isBetter(a: ThreatHistogram, b: ThreatHistogram, winLength: number): boolean {
  for (let k = winLength; k >= 0; k--) {
    if (a.theirs[k] !== b.theirs[k]) return a.theirs[k]! < b.theirs[k]!;
    if (a.mine[k] !== b.mine[k]) return a.mine[k]! > b.mine[k]!;
  }
  return false;
}

/** Greedy one-ply AI. Keeps its own representation and never sees the Board. */
export class HeuristicAi implements Ai {
  private lines: WinLines | undefined;
  private occupied = new Uint8Array(0);
  private mineInLine = new Uint8Array(0);
  private theirsInLine = new Uint8Array(0);
  private freeCells = 0;

  /** `rng` returns a float in [0, 1); inject a fixed or seeded one in tests. */
  constructor(private readonly rng: () => number = Math.random) {}

  newGame(lines: WinLines, _mySide: Mark): void {
    this.lines = lines;
    this.occupied = new Uint8Array(lines.grid.cellCount);
    this.mineInLine = new Uint8Array(lines.count);
    this.theirsInLine = new Uint8Array(lines.count);
    this.freeCells = lines.grid.cellCount;
  }

  play(opponent: Position | undefined): Result<Position, AiError> {
    const lines = this.lines;
    if (!lines) return err("NotStarted");
    const grid = lines.grid;
    const winLength = lines.winLength;

    if (opponent) {
      const i = grid.index(opponent);
      if (i === undefined || this.occupied[i]) return err("InvalidOpponentMove");
      this.occupied[i] = 1;
      this.freeCells--;
      for (const id of lines.through[i]!) this.theirsInLine[id]!++;
    }
    if (this.freeCells === 0) return err("NoMovesLeft");

    // Column-major pass; among equally good cells one is picked uniformly at random
    // (reservoir sampling: the k-th tie replaces the current pick with probability 1/k).
    let best = -1;
    let bestScore: ThreatHistogram | undefined;
    let ties = 0;
    for (let x = 0; x < grid.width; x++) {
      for (let y = 0; y < grid.height; y++) {
        const i = y * grid.width + x;
        if (this.occupied[i]) continue;
        const score = this.scoreOf(lines, i);
        if (bestScore === undefined || isBetter(score, bestScore, winLength)) {
          best = i;
          bestScore = score;
          ties = 1;
        } else if (!isBetter(bestScore, score, winLength)) {
          ties++;
          if (Math.floor(this.rng() * ties) === 0) best = i;
        }
      }
    }

    this.occupied[best] = 1;
    this.freeCells--;
    for (const id of lines.through[best]!) this.mineInLine[id]!++;
    return ok(grid.position(best));
  }

  /** Change of the whole board's profile if I placed at `cell`. Visits only lines through it. */
  private scoreOf(lines: WinLines, cell: number): ThreatHistogram {
    const change = newHistogram();
    for (const id of lines.through[cell]!) {
      const m = this.mineInLine[id]!;
      const t = this.theirsInLine[id]!;
      addLine(change, m, t, -1);
      addLine(change, m + 1, t, +1);
    }
    return change;
  }
}
