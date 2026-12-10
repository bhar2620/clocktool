import { describe, expect, it } from "vitest";
import { formatDuration } from "./format-duration";

describe("formatDuration", () => {
  it("shows m:ss under one hour", () => {
    expect(formatDuration(192_000)).toBe("3:12");
    expect(formatDuration(600_000)).toBe("10:00");
    expect(formatDuration(0)).toBe("0:00");
  });

  it("shows h:mm:ss from one hour", () => {
    expect(formatDuration(3_600_000)).toBe("1:00:00");
    expect(formatDuration(4_350_000)).toBe("1:12:30");
    expect(formatDuration(359_999_000)).toBe("99:59:59");
  });

  it("rounds partial seconds up so a running timer never shows 0:00 early", () => {
    expect(formatDuration(191_001)).toBe("3:12");
    expect(formatDuration(1)).toBe("0:01");
  });

  it("clamps negative remaining time to 0:00", () => {
    expect(formatDuration(-5_000)).toBe("0:00");
  });
});
