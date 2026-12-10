# Project: ClockTool steel thread

## Goal
Ship ClockTool v0.1.0: a Windows tray app, A Product of Antarya Technologies, that starts at sign-in, keeps named timers that alert on time, shows world clocks, and survives reboots, installed by friends from a GitHub Release.

## Why it matters
It is a daily tool for the owner and a few friends. The steel thread proves the hard parts first: on-time alerts from a hidden tray app, local persistence across reboots, and a repeatable release.

## Sequence
This is the first project. Later projects build on it in this order: auto-update, then stopwatch and alarms, then the compact always-on-top widget. Each starts only after v0.1.0 is released.

## Milestones
| Milestone | Done when | Tickets |
|---|---|---|
| M1 Walking skeleton | Branded shell, store, tray, autostart and CI all work | CT-001, CT-002, CT-009, CT-010 |
| M2 Timers | Named timers start, alert on time and survive restarts | CT-003, CT-004, CT-005, CT-006 |
| M3 World clocks | City search and clocks with offsets persist | CT-007, CT-008 |
| M4 Release v0.1.0 | Installer on GitHub Releases passes the spec by hand | CT-011 |

Spec: `docs/kickoff/steel-thread-spec.md`. Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
