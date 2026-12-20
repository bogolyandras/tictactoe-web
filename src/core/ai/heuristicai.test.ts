import { describe, expect, test } from "bun:test";
import { describe as describeError } from "../errors.ts";
import { GameModel } from "../gamemodel.ts";
import { Grid } from "../grid.ts";
import { WinLines } from "../winlines.ts";
import { HeuristicAi } from "./heuristicai.ts";

const start = (w = 35, h = 25) => {
  const ai = new HeuristicAi();
  ai.newGame(new WinLines(new Grid(w, h)), "cross");
  return ai;
};

describe("HeuristicAi", () => {
  test("NotStarted", () => {
    expect(new HeuristicAi().play(undefined)).toEqual({ ok: false, error: "NotStarted" });
  });
  test("invalid opponent move", () => {
    const ai = start(9, 9);
    expect(ai.play({ x: 99, y: 0 })).toEqual({ ok: false, error: "InvalidOpponentMove" });
    ai.play({ x: 0, y: 0 });
    expect(ai.play({ x: 0, y: 0 })).toEqual({ ok: false, error: "InvalidOpponentMove" });
  });
  test("NoMovesLeft", () => {
    const ai = start(2, 1);
    ai.play({ x: 0, y: 0 });
    expect(ai.play(undefined)).toEqual({ ok: false, error: "NoMovesLeft" });
  });
  test("opens on the last cell of the interior plateau (column-major, last best wins)", () => {
    // Every cell >= 4 away from the edges lies on 20 lines, so they tie; the last one in
    // column-major order (x=30, y=20 on 35x25) must win.
    expect(start().play(undefined)).toEqual({ ok: true, value: { x: 30, y: 20 } });
  });
  test("is deterministic", () => {
    const seq = (ai: HeuristicAi) => {
      const out = [];
      let opp: { x: number; y: number } | undefined;
      for (let i = 0; i < 10; i++) {
        const r = ai.play(opp);
        if (!r.ok) throw new Error(r.error);
        out.push(r.value);
        opp = { x: i, y: i % 3 };
        if (out.some((o) => o.x === opp!.x && o.y === opp!.y)) opp = { x: 30 - i, y: 20 };
      }
      return out;
    };
    expect(seq(start())).toEqual(seq(start()));
  });
  test("blocks: a human extending a row never gets five", () => {
    const m = new GameModel(15, 15);
    let outcome = "none";
    for (let x = 3; x < 12 && outcome === "none"; x++) {
      if (m.board.cell({ x, y: 7 }) !== "empty") continue;
      const r = m.placeHuman({ x, y: 7 });
      if (!r.ok) throw new Error(describeError(r.error));
      outcome = r.value.outcome;
    }
    expect(outcome).not.toBe("humanWon");
  });
  test("wins against a passive opponent", () => {
    const m = new GameModel(15, 15);
    let outcome = "none";
    for (let i = 0; i < 40 && outcome === "none"; i++) {
      // passive human: fill the first free cell in the bottom row, then the one above, ...
      const idx = [...Array(225).keys()].reverse().find((k) => m.board.cellAt(k) === "empty")!;
      const r = m.placeHuman(m.board.grid.position(idx));
      if (!r.ok) throw new Error(describeError(r.error));
      outcome = r.value.outcome;
    }
    expect(outcome).toBe("humanLost");
  });
});
