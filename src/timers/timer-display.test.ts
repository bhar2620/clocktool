import { describe, expect, it } from "vitest";
import type { Timer, TimerState } from "../commands/clocktool";
import { checkTimerForm, describeTimer } from "./timer-display";

function timer(state: TimerState): Timer {
  return { id: "t1", name: "Tea", durationMilliseconds: 240_000, state };
}

describe("checkTimerForm", () => {
  it("accepts a name and a duration", () => {
    expect(checkTimerForm({ name: " Tea ", hours: "0", minutes: "4", seconds: "0" })).toEqual({
      name: "Tea",
      durationMilliseconds: 240_000,
      nameError: "",
      durationError: "",
    });
  });

  it("rejects a blank name, a long name and a zero duration", () => {
    const blank = checkTimerForm({ name: "  ", hours: "", minutes: "", seconds: "" });
    expect(blank.nameError).toBe("Give the timer a name.");
    expect(blank.durationError).toBe("Set a duration of at least 1 second.");
    const long = checkTimerForm({ name: "x".repeat(41), hours: "0", minutes: "1", seconds: "0" });
    expect(long.nameError).toBe("Keep the name to 40 characters.");
  });

  it("rejects out of range parts", () => {
    expect(checkTimerForm({ name: "A", hours: "100", minutes: "0", seconds: "0" }).durationError).not.toBe("");
    expect(checkTimerForm({ name: "A", hours: "0", minutes: "60", seconds: "0" }).durationError).not.toBe("");
    expect(checkTimerForm({ name: "A", hours: "1.5", minutes: "0", seconds: "0" }).durationError).not.toBe("");
    expect(checkTimerForm({ name: "A", hours: "99", minutes: "59", seconds: "59" }).durationError).toBe("");
  });
});

describe("describeTimer", () => {
  const options = { now: 1_000_000, hour12: false, zone: "UTC" };

  it("shows the full duration with Start when idle", () => {
    expect(describeTimer(timer({ kind: "idle" }), options)).toEqual({
      text: "4:00",
      action: "Start",
      isDone: false,
      canReset: false,
    });
  });

  it("counts down from endsAt with Pause when running", () => {
    const view = describeTimer(timer({ kind: "running", endsAt: 1_000_000 + 61_500 }), options);
    expect(view).toEqual({ text: "1:02", action: "Pause", isDone: false, canReset: true });
  });

  it("shows remaining time with Resume when paused", () => {
    const view = describeTimer(timer({ kind: "paused", remainingMilliseconds: 30_000 }), options);
    expect(view.text).toBe("0:30");
    expect(view.action).toBe("Resume");
  });

  it("shows when it finished when done", () => {
    const view = describeTimer(timer({ kind: "done", finishedAt: Date.UTC(2026, 0, 1, 21, 14) }), options);
    expect(view).toEqual({ text: "Done at 21:14", action: "Start", isDone: true, canReset: true });
  });
});
