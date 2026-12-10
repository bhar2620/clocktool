import type { Clock } from "../commands/clocktool";
import { IconButton } from "../components/icon-button";
import { clockTime, dayDifference, offsetLabel } from "../time/format-clock";

interface ClockRowProperties {
  clock: Clock;
  now: Date;
  here: string;
  hour12: boolean;
  onRemove: (clock: Clock) => void;
}

// Fixed columns: label, weekday tag, right-aligned time, period, remove.
export function ClockRow({ clock, now, here, hour12, onRemove }: ClockRowProperties) {
  const time = clockTime(clock.zone, now, hour12);
  const isOtherDay = dayDifference(clock.zone, here, now) !== 0;

  return (
    <li
      data-clock={clock.label}
      className="grid grid-cols-[minmax(0,1fr)_40px_auto_24px_40px] items-center gap-x-2 border-b border-line py-3 last:border-b-0"
    >
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-medium">{clock.label}</span>
        <span data-role="clock-offset" className="block truncate text-xs text-muted">
          {offsetLabel(clock.zone, here, now)}
        </span>
      </span>
      <span data-role="clock-weekday" className="text-center text-xs font-medium text-muted">
        {isOtherDay ? <span className="rounded bg-soft px-1.5 py-0.5">{time.weekday}</span> : null}
      </span>
      <span data-role="clock-time" className="min-w-[76px] text-right text-2xl font-light tracking-tight tabular-nums">
        {time.time}
      </span>
      <span className="text-xs text-muted">{time.period}</span>
      <IconButton icon="remove" label={`Remove ${clock.label}`} onClick={() => onRemove(clock)} />
    </li>
  );
}
