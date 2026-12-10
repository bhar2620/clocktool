---
id: CT-002
title: Data folder and JSON store with schema version
status: Done
milestone: M1 Walking skeleton
blocks: [CT-003, CT-008]
blocked_by: []
groomed_commit: 69919d4e543be54f97ff8bd80fbd11678b2e0860
groomed_date: 2026-12-10
---

# CT-002. Data folder and JSON store with schema version

## User story
As a user, my timers and clocks are saved in my own AppData folder and survive a damaged file, so I never lose the app to a bad save.

## Requirements
- `data_folder.rs`: release uses the app data folder of `com.antarya.clocktool`; dev builds use `com.antarya.clocktool.dev`; `CLOCKTOOL_DATA_DIR` overrides both (ADR 0012).
- `store.rs`: one `clocktool.json` holding `schemaVersion`, `timers`, `clocks`, `settings`, via tauri-plugin-store (ADR 0005). Check its current API with Context7 first.
- Missing file: start empty. Unreadable file: rename to `clocktool.json.bad-<timestamp>`, start empty, log it.
- Add tauri-plugin-log with a rotating file of 5 files (ADR 0014).
- Dev script sets `CLOCKTOOL_DATA_DIR` to `tmp/data/<worktree folder name>`.

## Acceptance criteria
- [x] cargo tests: round trip save and load; missing file gives empty state; corrupt file is renamed and gives empty state; schemaVersion is written.
- [x] End-to-end run writes only inside its temp `CLOCKTOOL_DATA_DIR`; a check after the run finds no `clocktool.json` in the real AppData folder.
- [x] `pnpm verify` passes.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Architecture page, sections What is saved and Boundaries and isolation
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-003, CT-008
- Blocked by: none

## Size
One session: two Rust modules and their tests.

## Ready check
Groomed 2026-12-10 against main `69919d4`. All six definition-of-ready items met.

## Done
2026-12-10. cargo tests cover round trip, missing file, corrupt file moved aside, schemaVersion, and the data folder choice. After the e2e run no clocktool.json existed in %APPDATA%\com.antarya.clocktool or its .dev sibling. Saving uses serde_json instead of the store plugin: ADR 0019. `pnpm develop` puts dev data in tmp/data/<worktree>. Dev builds and override runs skip the single-instance lock and keep their WebView2 profile in the data folder: ADR 0021. An end-to-end run passed with another ClockTool copy running, which failed before that change.
