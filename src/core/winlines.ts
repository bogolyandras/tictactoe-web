import type { Grid } from "./grid.ts";

export const WIN_LENGTH = 5;

const DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];

/** Every possible winning row of a grid. Built once, immutable, shared by Board and Ai. */
export class WinLines {
  /** lines[id] = the WIN_LENGTH cell indexes of that line. */
  readonly lines: readonly (readonly number[])[];
  /** through[cellIndex] = ids of all lines containing that cell. */
  readonly through: readonly (readonly number[])[];

  constructor(readonly grid: Grid) {
    const lines: number[][] = [];
    const through: number[][] = Array.from({ length: grid.cellCount }, () => []);
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        for (const [dx, dy] of DIRECTIONS) {
          const ex = x + (WIN_LENGTH - 1) * dx;
          const ey = y + (WIN_LENGTH - 1) * dy;
          if (!grid.contains({ x: ex, y: ey })) continue;
          const id = lines.length;
          const cells: number[] = [];
          for (let k = 0; k < WIN_LENGTH; k++) {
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

  get count(): number {
    return this.lines.length;
  }
}
