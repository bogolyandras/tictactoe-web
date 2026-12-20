import { describe, expect, test } from "bun:test";
import type { Ai } from "./ai/ai.ts";
import { GameModel } from "./gamemodel.ts";
import { fiveInARow } from "./gamerules.ts";
import { err, ok } from "./result.ts";

const fakeAi = (play: Ai["play"]): Ai => ({ newGame() {}, play });

describe("GameModel", () => {
  test("human moves, AI answers", () => {
    const m = new GameModel(fiveInARow(15, 15));
    const r = m.placeHuman({ x: 7, y: 7 });
    expect(r.ok && r.value.human?.mark).toBe("naught");
    expect(r.ok && r.value.ai?.mark).toBe("cross");
    expect(m.board.history).toHaveLength(2);
  });

  test("rejected human move changes nothing", () => {
    const m = new GameModel(fiveInARow(15, 15));
    m.placeHuman({ x: 7, y: 7 });
    const r = m.placeHuman({ x: 7, y: 7 });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.kind).toBe("CellOccupied");
    expect(m.board.history).toHaveLength(2);
    expect(m.fault).toBeUndefined();
  });

  test("the AI does not answer a winning human move", () => {
    // Scripted AI plays far away so it never blocks.
    let n = 0;
    const m = new GameModel(fiveInARow(15, 15), fakeAi(() => ok({ x: n++, y: 14 })));
    for (let x = 0; x < 4; x++) expect(m.placeHuman({ x, y: 0 }).ok).toBe(true);
    const r = m.placeHuman({ x: 4, y: 0 });
    expect(r.ok && r.value.outcome).toBe("humanWon");
    expect(r.ok && r.value.ai).toBeUndefined();
    expect(m.board.history).toHaveLength(9);
  });

  test("AI wins -> humanLost", () => {
    let n = 0;
    const m = new GameModel(fiveInARow(15, 15), fakeAi(() => ok({ x: n++, y: 14 })));
    let last;
    for (let i = 0; i < 5; i++) last = m.placeHuman({ x: i * 2, y: i });
    expect(last!.ok && last!.value.outcome).toBe("humanLost");
  });

  test("AI opens when humanStarts=false", () => {
    const m = new GameModel(fiveInARow(15, 15));
    const r = m.setHumanStarts(false);
    expect(r.ok && r.value.ai?.mark).toBe("cross");
    expect(m.board.history).toHaveLength(1);
    // Not empty any more: toggling back must not restart.
    const r2 = m.setHumanStarts(true);
    expect(r2.ok && r2.value.outcome).toBe("none");
    expect(m.board.history).toHaveLength(1);
  });

  test("AiFailed faults the model until newGame", () => {
    const m = new GameModel(fiveInARow(15, 15), fakeAi(() => err("NoMovesLeft")));
    const r = m.placeHuman({ x: 1, y: 1 });
    expect(!r.ok && r.error.kind).toBe("AiFailed");
    const again = m.placeHuman({ x: 2, y: 2 });
    expect(!again.ok && again.error).toBe(m.fault!);
    m.newGame();
    expect(m.fault).toBeUndefined();
  });

  test("AiInvalidMove when the AI replays an occupied cell", () => {
    const m = new GameModel(fiveInARow(15, 15), fakeAi(() => ok({ x: 1, y: 1 })));
    const r = m.placeHuman({ x: 1, y: 1 });
    // human occupies (1,1) first, so the AI's move is rejected by the board
    expect(!r.ok && r.error.kind).toBe("AiInvalidMove");
    expect(!r.ok && r.error.moveCause).toBe("CellOccupied");
    expect(!r.ok && r.error.moveNumber).toBe(1);
  });
});
