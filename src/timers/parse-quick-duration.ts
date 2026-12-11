// Reads what a person types into the quick timer box. The Rust core checks the result again.
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const MAX_SECONDS = 99 * SECONDS_PER_HOUR + 59 * SECONDS_PER_MINUTE + 59;

const COLON_PATTERN = /^\d+(?::\d{1,2}){1,2}$/u;
const UNIT_PATTERN = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/u;

export const QUICK_DURATION_HINT = "Type a time like 5, 90s, 1h30m or 10:00.";

export interface QuickDuration {
  durationMilliseconds: number;
  error: string;
}

/** m:ss or h:mm:ss. Every part after the first must be under 60. */
function colonSeconds(text: string): number | undefined {
  const parts = text.split(":").map(Number);
  if (parts.slice(1).some((part) => part >= SECONDS_PER_MINUTE)) {
    return undefined;
  }
  return parts.reduce((total, part) => total * SECONDS_PER_MINUTE + part, 0);
}

/** Any of 1h, 30m, 45s in that order, such as 1h30m or 90s. */
function unitSeconds(text: string): number | undefined {
  const match = UNIT_PATTERN.exec(text);
  if (match === null || text === "") {
    return undefined;
  }
  const [hours, minutes, seconds] = [match[1], match[2], match[3]].map((part) => Number(part ?? "0"));
  return hours * SECONDS_PER_HOUR + minutes * SECONDS_PER_MINUTE + seconds;
}

function readSeconds(text: string): number | undefined {
  if (/^\d+$/u.test(text)) {
    return Number(text) * SECONDS_PER_MINUTE;
  }
  return COLON_PATTERN.test(text) ? colonSeconds(text) : unitSeconds(text);
}

function rangeError(seconds: number): string {
  if (seconds < 1) {
    return "Set a duration of at least 1 second.";
  }
  return seconds > MAX_SECONDS ? "Set a duration of at most 99:59:59." : "";
}

/** A plain number means minutes, so 5 is five minutes. */
export function parseQuickDuration(input: string): QuickDuration {
  const text = input.trim().toLowerCase().replaceAll(/\s+/gu, "");
  const seconds = readSeconds(text);
  if (seconds === undefined) {
    return { durationMilliseconds: 0, error: QUICK_DURATION_HINT };
  }
  const error = rangeError(seconds);
  return { durationMilliseconds: error === "" ? seconds * MILLISECONDS_PER_SECOND : 0, error };
}
