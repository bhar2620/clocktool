# ClockTool backlog

Statuses and readiness: `docs/kickoff/definition-of-ready.md`. Project: `project.md`.

| Id | Title | Status | Milestone | Blocks | Blocked by |
|---|---|---|---|---|---|
| [CT-001](tickets/ct-001-app-shell-with-branded-layout-and-empty-states.md) | App shell with branded layout and empty states | Done | M1 Walking skeleton | CT-003, CT-008, CT-009 | none |
| [CT-002](tickets/ct-002-data-folder-and-json-store-with-schema-version.md) | Data folder and JSON store with schema version | Ready | M1 Walking skeleton | CT-003, CT-008 | none |
| [CT-003](tickets/ct-003-add-list-and-delete-named-timers.md) | Add, list and delete named timers | Backlog | M2 Timers | CT-004 | CT-001, CT-002 |
| [CT-004](tickets/ct-004-start-pause-resume-and-reset-with-live-countdown.md) | Start, pause, resume and reset with live countdown | Backlog | M2 Timers | CT-005, CT-006 | CT-003 |
| [CT-005](tickets/ct-005-timer-alert-toast-and-chime-on-time.md) | Timer alert: toast and chime on time | Backlog | M2 Timers | CT-006, CT-011 | CT-004 |
| [CT-006](tickets/ct-006-timers-survive-quit-and-restart.md) | Timers survive quit and restart | Backlog | M2 Timers | CT-011 | CT-004, CT-005 |
| [CT-007](tickets/ct-007-bundled-offline-city-list-and-search.md) | Bundled offline city list and search | Ready | M3 World clocks | CT-008 | none |
| [CT-008](tickets/ct-008-add-and-remove-world-clocks.md) | Add and remove world clocks | Backlog | M3 World clocks | CT-011 | CT-001, CT-002, CT-007 |
| [CT-009](tickets/ct-009-tray-close-to-tray-single-instance-and-start-with-windows.md) | Tray, close to tray, single instance and start with Windows | Backlog | M1 Walking skeleton | CT-011 | CT-001 |
| [CT-010](tickets/ct-010-ci-checks-workflow-on-github-actions.md) | CI checks workflow on GitHub Actions | In Review | M1 Walking skeleton | CT-011 | none |
| [CT-011](tickets/ct-011-release-workflow-and-first-release.md) | Release workflow and v0.1.0 | Backlog | M4 Release v0.1.0 | none | CT-005, CT-006, CT-008, CT-009, CT-010 |
