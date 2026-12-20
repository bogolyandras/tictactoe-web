import { expect, test } from "bun:test";
import { describe as describeError, isRejectedHumanMove } from "./errors.ts";

test("describe formats like the desktop app", () => {
  expect(describeError({ kind: "AiInvalidMove", moveCause: "CellOccupied", position: { x: 7, y: 3 }, moveNumber: 14 })).toBe(
    "AI proposed an invalid move (CellOccupied) at (7,3) after 14 moves".replace("AI proposed", "The AI proposed"),
  );
  expect(describeError({ kind: "GameOver", moveNumber: 3 })).toBe("The game is over after 3 moves");
});

test("isRejectedHumanMove", () => {
  expect(isRejectedHumanMove({ kind: "CellOccupied", moveNumber: 0 })).toBe(true);
  expect(isRejectedHumanMove({ kind: "AiFailed", moveNumber: 0 })).toBe(false);
});
