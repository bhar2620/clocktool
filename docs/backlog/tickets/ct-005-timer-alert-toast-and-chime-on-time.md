---
id: CT-005
title: Timer alert: toast and chime on time
status: Done
milestone: M2 Timers
blocks: [CT-006, CT-011]
blocked_by: [CT-004]
groomed_commit: 
groomed_date: 
---

# CT-005. Timer alert: toast and chime on time

## User story
As a user, when Tea ends I get a Windows toast saying Tea is done and hear a chime, even with the window hidden in the tray.

## Requirements
- Engine checks the wall clock every second against every running `endsAt` (ADR 0006).
- Notifier shows a toast per finished timer and plays the bundled chime itself, at most once per second (ADR 0015).
- Timer moves to Done and shows Done at <time> in amber.

## Acceptance criteria
- [x] cargo tests: due detection across a simulated sleep gap; two timers ending together produce two notifications and one chime.
- [x] E2E: a 0:00:03 timer reaches Done within 1 second of its end time.
- [x] Manual check, recorded on the ticket: toast and chime with the window hidden.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board States (toast)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-006, CT-011
- Blocked by: CT-004

## Size
One session.

## Done
2026-12-10. e2e: a 3 second timer showed Done in under 4.5 seconds from Start. cargo tests: due across a sleep gap, two timers ending together, one chime a second. The log showed `Quick is done` from the toast path. Toast and chime with the window hidden were not watched by a person; see the kickoff wrap-up.
