# 0026. Finished timers ring until stopped, for 10 minutes at most

Status: Accepted
Date: 2026-12-11

## Context
A finished timer chimed once. The owner missed it when away from the laptop. The steel thread spec had listed repeat-until-dismissed alerts as out of scope; the owner now wants them.

## Options
- Keep one chime and rely on the toast.
- Repeat the chime until stopped, with no limit.
- Repeat the chime until stopped, giving up after a set time.
- Save the ringing state to disk so it survives a restart.

## Decision
- A timer that ends while ClockTool runs rings: the Rust engine replays the chime every 3 seconds (the chime is 1.4 seconds long) until stopped, or for 10 minutes at most. The owner chose 10 minutes.
- Ringing lives in memory in the core, in `alarm.rs`, and the state view lists the ringing timer ids. A timer found finished at launch keeps the old single chime and does not ring.
- Ways to stop, all chosen by the owner: the timer row's action slot shows Stop while it rings; one click on the floating alarm clock stops every ringing timer; the tray menu has "Stop alarm", enabled only while something rings. Start, Reset or Delete on a ringing timer also stop it.
- Stopping leaves the timer Done in the list.

## Why
The core still owns time and sound (ADR 0006, ADR 0015), so ringing keeps going while the window is hidden. A 10 minute cap stops a forgotten timer from chiming all day. Keeping ringing out of the saved file avoids a stale alarm ringing after a reboot, when the toast for a missed timer already says it ended.
