import { describe, expect, test } from "bun:test";
import { fiveInARow, fourInARow, threeInARow, validate } from "./gamerules.ts";

describe("validate", () => {
  test("presets are valid", () => {
    expect(validate(threeInARow())).toBeUndefined();
    expect(validate(fourInARow())).toBeUndefined();
    expect(validate(fiveInARow())).toBeUndefined();
    expect(validate(fiveInARow(50, 50))).toBeUndefined();
  });
  test("errors", () => {
    expect(validate({ width: 3, height: 3, winLength: 4 })).toBe("BoardTooSmall");
    expect(validate({ width: 10, height: 10, winLength: 2 })).toBe("WinLengthOutOfRange");
    expect(validate({ width: 10, height: 10, winLength: 6 })).toBe("WinLengthOutOfRange");
    expect(validate({ width: 51, height: 10, winLength: 5 })).toBe("BoardTooLarge");
    expect(validate({ width: NaN, height: 10, winLength: 5 })).toBe("BoardTooSmall");
  });
});
