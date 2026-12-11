import type { ReactNode } from "react";

const SIZE = 60;
const STROKE = 4;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface AlarmClockProperties {
  /** 1 at the start of a timer, 0 at its end; undefined when no timer is shown. */
  fraction: number | undefined;
  isRinging: boolean;
  children: ReactNode;
}

function RimArc({ fraction, isRinging }: { fraction: number; isRinging: boolean }) {
  const center = SIZE / 2;
  return (
    <svg aria-hidden="true" width={SIZE} height={SIZE} className="absolute -inset-[3px] -rotate-90">
      <circle cx={center} cy={center} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-line" />
      <circle
        cx={center}
        cy={center}
        r={RADIUS}
        fill="none"
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - (isRinging ? 1 : fraction))}
        className={isRinging ? "stroke-done" : "stroke-accent"}
      />
    </svg>
  );
}

/** Ten past ten, the classic resting pose, shown when no timer is running. */
export function ClockHands() {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <i className="absolute bottom-1/2 left-1/2 h-[14px] w-[2px] origin-bottom -translate-x-1/2 rotate-[300deg] rounded-sm bg-ink" />
      <i className="absolute bottom-1/2 left-1/2 h-[20px] w-[2px] origin-bottom -translate-x-1/2 rotate-[60deg] rounded-sm bg-ink" />
    </span>
  );
}

// A tiny classic alarm clock with two bells; the face holds the countdown or the input (ADR 0025).
export function AlarmClock({ fraction, isRinging, children }: AlarmClockProperties) {
  return (
    <div className={`relative h-[92px] w-[84px] ${isRinging ? "animate-shake" : ""}`}>
      <span className="absolute top-[4px] left-[10px] h-[14px] w-[22px] -rotate-[28deg] rounded-t-[14px] rounded-b-[3px] bg-ink" />
      <span className="absolute top-[4px] right-[10px] h-[14px] w-[22px] rotate-[28deg] rounded-t-[14px] rounded-b-[3px] bg-ink" />
      <span className="absolute bottom-[4px] left-[24px] h-[10px] w-[4px] rotate-[30deg] rounded-sm bg-ink" />
      <span className="absolute right-[24px] bottom-[4px] h-[10px] w-[4px] -rotate-[30deg] rounded-sm bg-ink" />
      <div className="absolute top-[14px] left-[12px] box-border grid size-[60px] place-items-center rounded-full border-[3px] border-ink bg-white">
        {fraction === undefined ? null : <RimArc fraction={fraction} isRinging={isRinging} />}
        {children}
      </div>
    </div>
  );
}
