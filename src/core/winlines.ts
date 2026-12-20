import { MAX_WIN_LENGTH, MIN_WIN_LENGTH } from "./gamerules.ts";
import type { Grid } from "./grid.ts";

const DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];

/** Every possible winning row of a grid. Built once, immutable, shared by Board and Ai. */
export class WinLines {
  /** lines[id] = the winLength cell indexes of that line. */
  readonly lines: readonly (readonly number[])[];
  /** through[cellIndex] = ids of all lines containing that cell. */
  readonly through: readonly (readonly number[])[];

  constructor(
    readonly grid: Grid,
    readonly winLength: number,
  ) {
    if (!Number.isInteger(winLength) || winLength < MIN_WIN_LENGTH || winLength > MAX_WIN_LENGTH) {
      throw new RangeError(`Invalid win length ${winLength}`);
    }
    const lines: number[][] = [];
    const through: number[][] = Array.from({ length: grid.cellCount }, () => []);
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        for (const [dx, dy] of DIRECTIONS) {
          const ex = x + (winLength - 1) * dx;
          const ey = y + (winLength - 1) * dy;
          if (!grid.contains({ x: ex, y: ey })) continue;
          const id = lines.length;
          const cells: number[] = [];
          for (let k = 0; k < winLength; k++) {
            const i = (y + k * dy) * grid.width + (x + k * dx);
            cells.push(i);
            through[i]!.push(id);
          }
          lines.push(cells);
        }
      }
    }
    this.lines = lines;
    this.through = through;
  }

  get lineCount(): number {
    return this.lines.length;
  }

  get count(): number {
    return this.lines.length;
  }
}
