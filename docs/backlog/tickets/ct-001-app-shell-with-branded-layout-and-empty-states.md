---
id: CT-001
title: App shell with branded layout and empty states
status: Done
milestone: M1 Walking skeleton
blocks: [CT-003, CT-008, CT-009]
blocked_by: []
groomed_commit: 69919d4e543be54f97ff8bd80fbd11678b2e0860
groomed_date: 2026-12-10
---

# CT-001. App shell with branded layout and empty states

## User story
As a user, I open ClockTool and see a clean white window with a Timers section, a World clocks section and the Antarya footer, so the app feels finished before I add anything.

## Requirements
- Replace the scaffold greet screen and its Rust command.
- Add Tailwind (ADR 0002) with the tokens in CLAUDE.md: ink #15181c, accent #2448b8, Inter with tabular digits.
- Two columns at 900 px wide or more; Timers and Clocks tabs below 900 px. Minimum window 380 by 560.
- Footer reads `A Product of Antarya Technologies` and the app version.
- Empty states: `No timers yet` with an Add timer button, `No world clocks` with an Add clock button. Buttons may do nothing yet.
- Replace `e2e/specs/smoke.e2e.js` with `e2e/specs/shell.e2e.js`.

## Acceptance criteria
- [x] At 1120 by 720 both sections show side by side with their empty states.
- [x] At 380 by 560 the Timers and Clocks tabs show, and switching tabs swaps the section.
- [x] The footer text is exactly `A Product of Antarya Technologies`.
- [x] End-to-end test checks the three points above against the real app.
- [x] `pnpm verify` passes.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Boards Main window wide, Minimum size, States (first launch)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-003, CT-008, CT-009
- Blocked by: none

## Size
One session: layout, Tailwind setup and one e2e spec.

## Ready check
Groomed 2026-12-10 against main `69919d4`. All six definition-of-ready items met.

## Done
2026-12-10. `pnpm verify` passes with 4 end-to-end tests in `e2e/specs/shell.e2e.js`. A mutation that kept both panels visible when narrow made the tab test fail. Screenshots at 1120 by 720 and 380 by 560 checked by eye.
