import type { Grid, Position } from "./grid.ts";

/** Keyboard cursor position only: pure and testable. Layout and hit-testing belong to the browser. */
export class GridCursor {
  private x: number;
  private y: number;

  constructor(private readonly grid: Grid) {
    this.x = Math.floor(grid.width / 2);
    this.y = Math.floor(grid.height / 2);
  }

  get position(): Position {
    return { x: this.x, y: this.y };
  }

  get index(): number {
    return this.y * this.grid.width + this.x;
  }

  /** Clamps to the grid (no wrap). */
  move(dx: number, dy: number): void {
    this.x = Math.min(this.grid.width - 1, Math.max(0, this.x + dx));
    this.y = Math.min(this.grid.height - 1, Math.max(0, this.y + dy));
  }

  /** Sync from a mouse click or focus event. Ignored when out of bounds. */
  set(p: Position): void {
    if (!this.grid.contains(p)) return;
    this.x = p.x;
    this.y = p.y;
  }
}
