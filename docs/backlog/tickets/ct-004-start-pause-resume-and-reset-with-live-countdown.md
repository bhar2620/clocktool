---
id: CT-004
title: Start, pause, resume and reset with live countdown
status: Done
milestone: M2 Timers
blocks: [CT-005, CT-006]
blocked_by: [CT-003]
groomed_commit: 
groomed_date: 
---

# CT-004. Start, pause, resume and reset with live countdown

## User story
As a user, I start Tea and watch it count down, pause and resume it, or reset it, with several timers running at once.

## Requirements
- Rust holds state: start sets `endsAt = now + remaining`; pause stores `remainingMs`; reset restores duration (ADR 0006).
- UI computes remaining from `endsAt` once a second with `formatDuration`; never fires alerts.
- Button slots per CLAUDE.md UI rules: same width, filled styles, empty Reset slot kept.

## Acceptance criteria
- [x] E2E: start a 0:00:05 timer; after 2 seconds it shows 0:03 or 0:04 and Pause is shown.
- [x] E2E: pause, wait 2 seconds, remaining is unchanged; resume continues.
- [x] E2E: two timers run at once with different remaining times.
- [x] cargo tests for each state transition.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board Main window wide (all timer states)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-005, CT-006
- Blocked by: CT-003

## Size
One session.

## Done
2026-12-10. e2e/specs/timers.e2e.js: countdown after 2 seconds, pause holds, resume continues, two timers run at once. cargo tests cover each state change.
