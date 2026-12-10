---
id: CT-008
title: Add and remove world clocks
status: Done
milestone: M3 World clocks
blocks: [CT-011]
blocked_by: [CT-001, CT-002, CT-007]
groomed_commit: 
groomed_date: 
---

# CT-008. Add and remove world clocks

## User story
As a user, I add London and Tokyo and see their local time, how far ahead or behind they are, and the weekday when it differs from mine.

## Requirements
- Your time block at the top of the clocks section.
- Clock rows with fixed columns: weekday tag, time, a.m. or p.m.
- Rust reads the Windows 12 or 24 hour setting and passes `hour12` (ADR 0016).
- Remove with 5 second Undo; `No city found` state.
- Clocks persist through the store.

## Acceptance criteria
- [x] E2E: add Tokyo via search; it shows a time, an offset label and persists across reload.
- [x] E2E: remove it, Undo brings it back at the same position.
- [x] Vitest: offset label and weekday for fixed instants across a daylight saving change.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Boards Main window wide, Add clock, States (undo, no match)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-011
- Blocked by: CT-001, CT-002, CT-007

## Size
One session; split the Windows time-format read into its own ticket if it runs long.

## Done
2026-12-10. e2e/specs/clocks.e2e.js: add Tokyo by search with time and offset, persists across reload, Undo restores position, the offer expires after 5 seconds, No city found. Vitest covers offsets, daylight saving and weekday shifts.
