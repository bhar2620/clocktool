// World clock maths. Clocks store only an IANA zone; offsets and weekdays are computed live.
const MINUTES_PER_HOUR = 60;
const MILLISECONDS_PER_DAY = 86_400_000;

export function localZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function partsOf(zone: string, date: Date, options: Intl.DateTimeFormatOptions): Map<string, string> {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, ...options }).formatToParts(date);
  return new Map(parts.map((part) => [part.type, part.value]));
}

/** Minutes ahead of UTC, from the "GMT+05:30" style long offset name. */
export function zoneOffsetMinutes(zone: string, date: Date): number {
  const name = partsOf(zone, date, { timeZoneName: "longOffset" }).get("timeZoneName") ?? "GMT";
  const match = /GMT([+-−])(\d{2}):(\d{2})/u.exec(name);
  if (!match) {
    return 0;
  }
  const [, sign, hours, minutes] = match;
  const total = Number(hours) * MINUTES_PER_HOUR + Number(minutes);
  return sign === "+" ? total : -total;
}

/** How far a zone is from the local zone, like "+5h 30m", "−3h" or "Same time". */
export function offsetLabel(zone: string, fromZone: string, date: Date): string {
  const difference = zoneOffsetMinutes(zone, date) - zoneOffsetMinutes(fromZone, date);
  if (difference === 0) {
    return "Same time";
  }
  const sign = difference > 0 ? "+" : "−";
  const absolute = Math.abs(difference);
  const hours = Math.floor(absolute / MINUTES_PER_HOUR);
  const minutes = absolute % MINUTES_PER_HOUR;
  const pieces = [hours > 0 ? `${hours}h` : "", minutes > 0 ? `${minutes}m` : ""].filter(Boolean);
  return `${sign}${pieces.join(" ")}`;
}

function calendarDay(zone: string, date: Date): number {
  const parts = partsOf(zone, date, { year: "numeric", month: "numeric", day: "numeric" });
  return Date.UTC(Number(parts.get("year")), Number(parts.get("month")) - 1, Number(parts.get("day")));
}

/** 1 when the zone is already on the next calendar day, -1 when still on the previous one. */
export function dayDifference(zone: string, fromZone: string, date: Date): number {
  return Math.round((calendarDay(zone, date) - calendarDay(fromZone, date)) / MILLISECONDS_PER_DAY);
}

export interface ClockTime {
  time: string;
  period: string;
  weekday: string;
}

export function clockTime(zone: string, date: Date, hour12: boolean): ClockTime {
  const parts = partsOf(zone, date, {
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: hour12 ? "h12" : "h23",
  });
  return {
    time: `${parts.get("hour") ?? ""}:${parts.get("minute") ?? ""}`,
    period: hour12 ? (parts.get("dayPeriod") ?? "") : "",
    weekday: parts.get("weekday") ?? "",
  };
}

export function zoneLongName(zone: string, date: Date): string {
  return partsOf(zone, date, { timeZoneName: "long" }).get("timeZoneName") ?? zone;
}
