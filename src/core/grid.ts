export interface Position {
  x: number;
  y: number;
}
export type Mark = "cross" | "naught";
export type Cell = "empty" | "cross" | "naught";
export interface Move {
  position: Position;
  mark: Mark;
}

export const opposite = (m: Mark): Mark => (m === "cross" ? "naught" : "cross");

export class Grid {
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new RangeError(`Invalid grid size ${width}x${height}`);
    }
  }

  get cellCount(): number {
    return this.width * this.height;
  }

  contains(p: Position): boolean {
    return Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < this.width && p.y < this.height;
  }

  /** Row-major index, or undefined when out of bounds. */
  index(p: Position): number | undefined {
    return this.contains(p) ? p.y * this.width + p.x : undefined;
  }

  position(index: number): Position {
    return { x: index % this.width, y: Math.floor(index / this.width) };
  }
}
