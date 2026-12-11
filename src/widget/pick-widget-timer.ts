import type { Timer } from "../commands/clocktool";

/**
 * The timer the widget shows: a ringing one first, then the one it just started while that
 * one is still running or done, otherwise whichever running timer ends soonest.
 */
export function pickWidgetTimer(timers: Timer[], lastStartedId: string | undefined, ringing: string[]): Timer | undefined {
  const ringingTimer = timers.find((timer) => ringing.includes(timer.id));
  if (ringingTimer !== undefined) {
    return ringingTimer;
  }
  const lastStarted = timers.find((timer) => timer.id === lastStartedId);
  if (lastStarted !== undefined && lastStarted.state.kind !== "idle") {
    return lastStarted;
  }
  let soonest: Timer | undefined;
  let soonestEnd = Number.POSITIVE_INFINITY;
  for (const timer of timers) {
    if (timer.state.kind === "running" && timer.state.endsAt < soonestEnd) {
      soonest = timer;
      soonestEnd = timer.state.endsAt;
    }
  }
  return soonest;
}

/** How much of the timer is left, from 1 at the start to 0 at the end, for the rim arc. */
export function remainingFraction(timer: Timer, now: number): number {
  const { state } = timer;
  let remaining = timer.durationMilliseconds;
  if (state.kind === "running") {
    remaining = state.endsAt - now;
  } else if (state.kind === "paused") {
    remaining = state.remainingMilliseconds;
  } else if (state.kind === "done") {
    remaining = 0;
  }
  return Math.min(1, Math.max(0, remaining / timer.durationMilliseconds));
}
