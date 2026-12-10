import { describe, expect, it } from "vitest";
import { clockTime, dayDifference, offsetLabel, zoneOffsetMinutes } from "./format-clock";

// 2026-07-01 12:00 UTC, and a winter instant for daylight saving checks.
const summer = new Date(Date.UTC(2026, 6, 1, 12, 0));
const winter = new Date(Date.UTC(2026, 0, 15, 12, 0));

describe("zoneOffsetMinutes", () => {
  it("reads fixed and half hour offsets", () => {
    expect(zoneOffsetMinutes("Asia/Kolkata", summer)).toBe(330);
    expect(zoneOffsetMinutes("Asia/Tokyo", summer)).toBe(540);
    expect(zoneOffsetMinutes("UTC", summer)).toBe(0);
  });

  it("follows daylight saving", () => {
    expect(zoneOffsetMinutes("Europe/London", summer)).toBe(60);
    expect(zoneOffsetMinutes("Europe/London", winter)).toBe(0);
    expect(zoneOffsetMinutes("America/New_York", winter)).toBe(-300);
  });
});

describe("offsetLabel", () => {
  it("describes the gap from the local zone", () => {
    expect(offsetLabel("Asia/Tokyo", "Asia/Kolkata", summer)).toBe("+3h 30m");
    expect(offsetLabel("Europe/London", "Asia/Kolkata", winter)).toBe("−5h 30m");
    expect(offsetLabel("Asia/Kolkata", "Asia/Kolkata", summer)).toBe("Same time");
    expect(offsetLabel("Asia/Tokyo", "Asia/Seoul", summer)).toBe("Same time");
    expect(offsetLabel("Europe/Paris", "Europe/London", summer)).toBe("+1h");
  });
});

describe("dayDifference", () => {
  it("is +1 when the zone is already on the next day", () => {
    const lateUtc = new Date(Date.UTC(2026, 6, 1, 20, 0));
    expect(dayDifference("Asia/Tokyo", "Europe/London", lateUtc)).toBe(1);
    expect(dayDifference("America/Los_Angeles", "Asia/Tokyo", lateUtc)).toBe(-1);
    expect(dayDifference("Europe/Paris", "Europe/London", summer)).toBe(0);
  });
});

describe("clockTime", () => {
  it("formats 24 hour time without a period", () => {
    expect(clockTime("Asia/Tokyo", summer, false)).toEqual({ time: "21:00", period: "", weekday: "Wed" });
  });

  it("formats 12 hour time with a period", () => {
    expect(clockTime("Asia/Tokyo", summer, true)).toEqual({ time: "9:00", period: "PM", weekday: "Wed" });
    expect(clockTime("Europe/London", summer, true).period).toBe("PM");
  });
});
