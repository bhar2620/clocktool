import { describe, expect, it } from "vitest";
import type { Timer, TimerState } from "../commands/clocktool";
import { pickWidgetTimer, remainingFraction } from "./pick-widget-timer";

function timer(id: string, state: TimerState): Timer {
  return { id, name: id, durationMilliseconds: 60_000, state };
}

describe("pickWidgetTimer", () => {
  const tea = timer("tea", { kind: "running", endsAt: 5000 });
  const eggs = timer("eggs", { kind: "running", endsAt: 2000 });
  const rice = timer("rice", { kind: "paused", remainingMilliseconds: 1000 });

  it("shows nothing when no timer runs", () => {
    expect(pickWidgetTimer([], undefined, [])).toBeUndefined();
    expect(pickWidgetTimer([rice], undefined, [])).toBeUndefined();
  });

  it("shows the running timer that ends soonest", () => {
    expect(pickWidgetTimer([tea, rice, eggs], undefined, [])).toBe(eggs);
  });

  it("prefers the timer it just started, even once done", () => {
    expect(pickWidgetTimer([tea, eggs], "tea", [])).toBe(tea);
    const finished = timer("quick", { kind: "done", finishedAt: 9000 });
    expect(pickWidgetTimer([eggs, finished], "quick", [])).toBe(finished);
  });

  it("falls back once the started timer is reset or deleted", () => {
    expect(pickWidgetTimer([eggs, timer("quick", { kind: "idle" })], "quick", [])).toBe(eggs);
    expect(pickWidgetTimer([eggs], "gone", [])).toBe(eggs);
  });

  it("shows a ringing timer before anything else", () => {
    const ringer = timer("bread", { kind: "done", finishedAt: 1000 });
    expect(pickWidgetTimer([tea, eggs, ringer], "tea", ["bread"])).toBe(ringer);
  });
});

describe("remainingFraction", () => {
  it("runs from full to empty", () => {
    expect(remainingFraction(timer("a", { kind: "idle" }), 0)).toBe(1);
    expect(remainingFraction(timer("a", { kind: "running", endsAt: 30_000 }), 0)).toBe(0.5);
    expect(remainingFraction(timer("a", { kind: "paused", remainingMilliseconds: 15_000 }), 0)).toBe(0.25);
    expect(remainingFraction(timer("a", { kind: "done", finishedAt: 1 }), 0)).toBe(0);
  });

  it("stays between 0 and 1 when the clock overshoots", () => {
    expect(remainingFraction(timer("a", { kind: "running", endsAt: 1000 }), 5000)).toBe(0);
    expect(remainingFraction(timer("a", { kind: "running", endsAt: 90_000 }), 0)).toBe(1);
  });
});
