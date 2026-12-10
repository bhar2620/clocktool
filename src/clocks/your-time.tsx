import { clockTime, zoneLongName } from "../time/format-clock";

interface YourTimeProperties {
  now: Date;
  here: string;
  hour12: boolean;
}

export function YourTime({ now, here, hour12 }: YourTimeProperties) {
  const time = clockTime(here, now, hour12);
  const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(now);

  return (
    <div className="rounded-lg bg-soft px-5 py-4">
      <p className="text-xs font-medium tracking-wide text-muted uppercase">Your time, {zoneLongName(here, now)}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span data-role="your-time" className="text-5xl font-light tracking-tight tabular-nums">
          {time.time}
        </span>
        <span className="text-sm text-muted">{time.period}</span>
      </p>
      <p className="mt-1 text-sm text-muted">{date}</p>
    </div>
  );
}
