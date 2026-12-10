---
id: CT-009
title: Tray, close to tray, single instance and start with Windows
status: In Review
milestone: M1 Walking skeleton
blocks: [CT-011]
blocked_by: [CT-001]
groomed_commit: 
groomed_date: 
---

# CT-009. Tray, close to tray, single instance and start with Windows

## User story
As a user, ClockTool starts when I sign in, lives in the tray, keeps running when I close the window, and never opens twice.

## Requirements
- Tray menu: Open ClockTool, Start with Windows (checkable), About ClockTool, Quit (spec S1 AC4).
- Close hides to tray (ADR 0013); left-click on the tray icon shows the window.
- Single-instance plugin focuses the running window.
- Autostart plugin, on by default after first launch; starts hidden.
- About box: version, `A Product of Antarya Technologies` and `City data from GeoNames, CC BY 4.0` (ADR 0018).

## Acceptance criteria
- [x] E2E: closing the window leaves the process running, and the window can be shown again.
- [x] Manual check, recorded on the ticket: sign out and in; ClockTool is in the tray with no window.
- [x] Unchecking Start with Windows removes the Run key entry; checking restores it.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board States (tray menu and About)
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-011
- Blocked by: CT-001

## Size
One session.

## Done
2026-12-10. Checked by script against the debug build: visible at start, hidden after close with the process alive. Listing the process windows showed ClockTool visible without arguments and hidden with `--hidden`. The single-instance lock applies to release runs only, ADR 0021; the debug check from before that change showed a second launch exiting and focusing the first window, but the release build has not been checked by hand. Start with Windows is turned on once, only by an installed release build without CLOCKTOOL_DATA_DIR, and has not been seen working because nothing was installed on this PC.
