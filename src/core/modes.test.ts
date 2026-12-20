import { describe, expect, test } from "bun:test";
import { HeuristicAi } from "./ai/heuristicai.ts";
import { GameModel } from "./gamemodel.ts";
import type { GameRules } from "./gamerules.ts";

function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const configs: GameRules[] = [
  { width: 3, height: 3, winLength: 3 },
  { width: 15, height: 15, winLength: 4 },
  { width: 4, height: 4, winLength: 4 },
  { width: 30, height: 8, winLength: 4 },
  { width: 35, height: 25, winLength: 5 },
  { width: 5, height: 5, winLength: 5 },
];

describe("random games", () => {
  for (const rules of configs) {
    test(`${rules.width}x${rules.height}/${rules.winLength}: 20 games end without fault`, () => {
      const rng = mulberry32(rules.width * 1000 + rules.height * 10 + rules.winLength);
      for (let g = 0; g < 20; g++) {
        const m = new GameModel(rules, new HeuristicAi(rng));
        expect(m.setHumanStarts(g % 2 === 0).ok).toBe(true);
        let outcome = "none";
        let guard = rules.width * rules.height + 2;
        while (outcome === "none" && guard-- > 0) {
          const free: number[] = [];
          for (let i = 0; i < m.board.grid.cellCount; i++) if (m.board.cellAt(i) === "empty") free.push(i);
          const pick = free[Math.floor(rng() * free.length)]!;
          const r = m.placeHuman(m.board.grid.position(pick));
          expect(r.ok).toBe(true);
          if (!r.ok) return;
          outcome = r.value.outcome;
        }
        expect(m.fault).toBeUndefined();
        expect(outcome).not.toBe("none");
      }
    });
  }
});

describe("3x3 one-ply sanity", () => {
  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6],
  ];
  /** A free cell completing a line where `who` holds two and the third is empty. */
  const completing = (cells: string[], who: string): number[] =>
    LINES.flatMap((l) => {
      const mine = l.filter((i) => cells[i] === who).length;
      const free = l.filter((i) => cells[i] === "");
      return mine === 2 && free.length === 1 ? [free[0]!] : [];
    });

  test("the AI takes an immediate win, else blocks an immediate loss", () => {
    let checkedWin = 0;
    let checkedBlock = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const rng = mulberry32(seed);
      const m = new GameModel({ width: 3, height: 3, winLength: 3 }, new HeuristicAi(rng));
      m.setHumanStarts(seed % 2 === 0);
      let outcome = "none";
      while (outcome === "none") {
        const cells = Array.from({ length: 9 }, (_, i) => {
          const c = m.board.cellAt(i);
          return c === "empty" ? "" : c === "naught" ? "H" : "A";
        });
        const free = cells.flatMap((c, i) => (c === "" ? [i] : []));
        const pick = free[Math.floor(rng() * free.length)]!;
        const r = m.placeHuman({ x: pick % 3, y: Math.floor(pick / 3) });
        if (!r.ok) throw new Error("rejected");
        outcome = r.value.outcome;
        if (!r.value.ai) continue;
        cells[pick] = "H";
        const ai = r.value.ai.position.y * 3 + r.value.ai.position.x;
        const wins = completing(cells, "A");
        const blocks = completing(cells, "H");
        if (wins.length > 0) {
          expect(wins).toContain(ai);
          checkedWin++;
        } else if (blocks.length > 0) {
          expect(blocks).toContain(ai);
          checkedBlock++;
        }
      }
      expect(m.fault).toBeUndefined();
    }
    expect(checkedWin).toBeGreaterThan(0);
    expect(checkedBlock).toBeGreaterThan(0);
  });
});
