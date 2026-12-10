import type { Timer } from "../commands/clocktool";
import { clockTime } from "../time/format-clock";
import { formatDuration } from "../time/format-duration";

// Mirrors the Rust core's limits; the core checks again (CLAUDE.md architecture rules).
const NAME_MAX_CHARACTERS = 40;
const PART_LIMITS = { hours: 99, minutes: 59, seconds: 59 };
const MILLISECONDS_PER_SECOND = 1000;

export interface TimerFormInput {
  name: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export interface TimerFormCheck {
  name: string;
  durationMilliseconds: number;
  nameError: string;
  durationError: string;
}

function readPart(text: string, limit: number): number | undefined {
  const trimmed = text.trim();
  if (trimmed === "") {
    return 0;
  }
  if (!/^\d+$/u.test(trimmed)) {
    return undefined;
  }
  const value = Number(trimmed);
  return value <= limit ? value : undefined;
}

function checkName(name: string): string {
  const length = [...name].length;
  if (length === 0) {
    return "Give the timer a name.";
  }
  return length > NAME_MAX_CHARACTERS ? `Keep the name to ${NAME_MAX_CHARACTERS} characters.` : "";
}

export function checkTimerForm(input: TimerFormInput): TimerFormCheck {
  const name = input.name.trim();
  const hours = readPart(input.hours, PART_LIMITS.hours);
  const minutes = readPart(input.minutes, PART_LIMITS.minutes);
  const seconds = readPart(input.seconds, PART_LIMITS.seconds);
  const hasBadPart = hours === undefined || minutes === undefined || seconds === undefined;
  const totalSeconds = hasBadPart ? 0 : hours * 3600 + minutes * 60 + seconds;
  let durationError = "";
  if (hasBadPart) {
    durationError = "Use whole numbers: hours up to 99, minutes and seconds up to 59.";
  } else if (totalSeconds === 0) {
    durationError = "Set a duration of at least 1 second.";
  }
  return {
    name,
    durationMilliseconds: totalSeconds * MILLISECONDS_PER_SECOND,
    nameError: checkName(name),
    durationError,
  };
}

export type TimerAction = "Start" | "Pause" | "Resume";

export interface TimerView {
  text: string;
  action: TimerAction;
  isDone: boolean;
  canReset: boolean;
}

export interface DisplayOptions {
  now: number;
  hour12: boolean;
  zone: string;
}

export function describeTimer(timer: Timer, options: DisplayOptions): TimerView {
  const { state } = timer;
  switch (state.kind) {
    case "running": {
      return { text: formatDuration(state.endsAt - options.now), action: "Pause", isDone: false, canReset: true };
    }
    case "paused": {
      return { text: formatDuration(state.remainingMilliseconds), action: "Resume", isDone: false, canReset: true };
    }
    case "done": {
      const finished = clockTime(options.zone, new Date(state.finishedAt), options.hour12);
      const text = `Done at ${finished.time}${finished.period === "" ? "" : ` ${finished.period}`}`;
      return { text, action: "Start", isDone: true, canReset: true };
    }
    default: {
      return { text: formatDuration(timer.durationMilliseconds), action: "Start", isDone: false, canReset: false };
    }
  }
}
