import { useEffect, useState } from "react";

const REDRAW_MILLISECONDS = 250;

/** The current time for drawing only. Alerts never come from JavaScript timers (ADR 0006). */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), REDRAW_MILLISECONDS);
    return () => window.clearInterval(interval);
  }, []);
  return now;
}
