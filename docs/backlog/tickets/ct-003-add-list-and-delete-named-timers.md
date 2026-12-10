---
id: CT-003
title: Add, list and delete named timers
status: Done
milestone: M2 Timers
blocks: [CT-004]
blocked_by: [CT-001, CT-002]
groomed_commit: 
groomed_date: 
---

# CT-003. Add, list and delete named timers

## User story
As a user, I add a timer named Tea for 4 minutes, see it in my list, and can delete it after confirming.

## Requirements
- Add timer dialog: name 1 to 40 characters, duration 1 second to 99:59:59, inline errors, nothing saved on error (spec S3 AC1).
- Rust command `create_timer` validates again and saves; `delete_timer` removes.
- Timer row with fixed columns as in the mockup; idle shows full duration.
- Delete asks in the app, never a browser dialog (S3 AC5).

## Acceptance criteria
- [x] E2E: add Tea 0:04:00, it appears idle showing 4:00; reload the window, it is still there.
- [x] E2E: zero duration shows the error and adds nothing.
- [x] E2E: delete with confirm removes it; Keep leaves it.
- [x] cargo test: `create_timer` rejects empty names, names over 40 characters and out-of-range durations.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Boards Add timer, with error; Minimum size (delete confirm)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-004
- Blocked by: CT-001, CT-002

## Size
One session.

## Done
2026-12-10. e2e/specs/timers.e2e.js: add Tea 4:00 survives a reload, zero duration is refused, delete needs a confirm. cargo tests reject empty, 41 character and out of range input.
