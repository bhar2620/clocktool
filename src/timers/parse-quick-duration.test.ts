import { describe, expect, it } from "vitest";
import { parseQuickDuration, QUICK_DURATION_HINT } from "./parse-quick-duration";

function seconds(input: string): number {
  const result = parseQuickDuration(input);
  expect(result.error).toBe("");
  return result.durationMilliseconds / 1000;
}

describe("parseQuickDuration", () => {
  it("reads a plain number as minutes", () => {
    expect(seconds("5")).toBe(300);
    expect(seconds(" 25 ")).toBe(1500);
  });

  it("reads hour, minute and second units", () => {
    expect(seconds("90s")).toBe(90);
    expect(seconds("5m")).toBe(300);
    expect(seconds("2h")).toBe(7200);
    expect(seconds("1h30m")).toBe(5400);
    expect(seconds("1h 2m 3s")).toBe(3723);
    expect(seconds("10M")).toBe(600);
  });

  it("reads m:ss and h:mm:ss", () => {
    expect(seconds("10:00")).toBe(600);
    expect(seconds("1:30")).toBe(90);
    expect(seconds("1:30:00")).toBe(5400);
    expect(seconds("0:05")).toBe(5);
  });

  it("rejects text it cannot read", () => {
    for (const input of ["", "   ", "abc", "5x", "1:60", "1:2:3:4", "m", "-5", "1.5", "30s5m"]) {
      expect(parseQuickDuration(input)).toEqual({ durationMilliseconds: 0, error: QUICK_DURATION_HINT });
    }
  });

  it("keeps the same limits as the core", () => {
    expect(parseQuickDuration("0").error).toBe("Set a duration of at least 1 second.");
    expect(parseQuickDuration("0:00").error).toBe("Set a duration of at least 1 second.");
    expect(seconds("99:59:59")).toBe(359_999);
    expect(parseQuickDuration("100h").error).toBe("Set a duration of at most 99:59:59.");
  });
});
