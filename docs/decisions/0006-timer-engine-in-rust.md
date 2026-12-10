# 0006. Timer engine lives in Rust and checks the wall clock every second

Status: Accepted
Date: 2026-12-10

## Context
Alerts must fire on time with the window hidden in the tray, and after sleep, resume or a clock change.

## Options
- Rust engine storing endsAt, checking the wall clock every second
- Rust engine sleeping until the next endsAt
- JS timers in the React UI

## Decision
Timers are stored as end times; a Rust task compares the system wall clock with every running endsAt once a second and fires the toast and chime.

## Why
A hidden WebView can throttle JS timers, so the UI only draws. A monotonic sleep drifts across sleep and resume or a clock change; a one-second wall clock check catches both at negligible cost.
