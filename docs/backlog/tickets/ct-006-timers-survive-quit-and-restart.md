---
id: CT-006
title: Timers survive quit and restart
status: Backlog
milestone: M2 Timers
blocks: [CT-011]
blocked_by: [CT-004, CT-005]
groomed_commit: 
groomed_date: 
---

# CT-006. Timers survive quit and restart

## User story
As a user, after a reboot my timers are exactly where they should be, and a timer that ended while ClockTool was closed tells me so.

## Requirements
- On launch, running timers with a future `endsAt` resume; past ones become Done.
- One toast per missed timer: `Tea finished at 21:14 while ClockTool was closed`.

## Acceptance criteria
- [ ] E2E: start a 1 minute timer, quit, relaunch with the same data folder; remaining has dropped by the time away.
- [ ] E2E: start a 0:00:02 timer, quit, wait 4 seconds, relaunch; it shows Done.
- [ ] Paused and idle timers keep their remaining time across restart.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board States (missed while closed toast)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-011
- Blocked by: CT-004, CT-005

## Size
One session.
