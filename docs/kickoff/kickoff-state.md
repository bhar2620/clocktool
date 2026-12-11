# Kickoff state: ClockTool

## Phases
- [x] 1. Intake (summary confirmed)
- [x] 2. Decisions
- [x] 3. Architecture artifact (user approved)
- [x] 4. Steel-thread spec (docs/kickoff/steel-thread-spec.md, approved)
- [x] 5. Mockups (approved)
- [x] 6. Repo setup (install, Vitest, cargo test and WebdriverIO e2e all run and pass 2026-12-10)
- [x] 7. Conventions and lint (ADR 0017; every rule failed on a bad sample; samples deleted with permission; lint clean)
- [x] 8. Project CLAUDE.md (pnpm verify run 2026-12-10, exit 0, 139-line log clean)
- [x] 9. Repo layout preview (approved 2026-12-10)
- [x] 10. Backlog and tracker (local markdown in docs/backlog; 11 tickets; CT-001, CT-002, CT-007, CT-010 Ready; public repo github.com/bhar2620/clocktool created, nothing pushed)
- [x] 11. Running skeleton and first deploy (v0.1.0 released 2026-12-11)

## Intake answers
- Description: Windows clock app that runs on startup, with multiple named timers and user-added world clocks. Simple, classy, professional design on a white background.
- Type: Windows desktop app
- Users: me plus a few friends, shared as an installer
- Steel thread: timers plus world clocks
- Horizon: long-lived personal tool
- Timer alert: Windows toast plus sound, works while minimized to tray

- Branding: "A Product of Antarya Technologies" in the UI, mockups, README, installer publisher field and CLAUDE.md

## Decisions
| Topic | Chosen | Rejected |
|---|---|---|
| Framework | Tauri 2 + React, TypeScript | Electron + React; WinUI 3 on .NET |
| UI kit | Tailwind only, hand-built components | Tailwind + shadcn/ui; plain CSS modules |
| Package manager | pnpm | npm |
| Deploy | NSIS installer on GitHub Releases, built by GitHub Actions, unsigned | local build shared by hand; Microsoft Store |
| Storage | JSON via Tauri store plugin in AppData | SQLite |
| Timer engine | Rust backend owns timers as end times and fires toast plus sound | UI-owned JS timers |
| City data | Bundled offline city to IANA zone search | raw zone list; online geocoding API |
| Auth | None, single local user | n/a |
| Unit tests | Vitest for UI, cargo test for Rust | Vitest only |
| E2E tests | WebdriverIO + tauri-driver against the built app | Playwright with mocked Tauri; both |
| CI | GitHub Actions on windows-latest; installer on version tag | local only |
| Repo shape | Single package: src/ and src-tauri/ | pnpm workspaces; decide later |
| Dev data | Separate dev app identifier, per-worktree data subfolder | shared with installed app |
| Close button | Hide to tray; Quit in tray menu | quit app |
| Monitoring | Rotating local log file in AppData | crash reporting service; nothing |
| Future surfaces | Auto-update via updater plugin, stopwatch and alarms, compact always-on-top widget | |

Note: toasts in `tauri dev` show a generic app name; only the installed build shows ClockTool.

Toolchain found: Node 22.19, pnpm 11.3, git, gh, VS Community 2022, WebView2. Missing: Rust.

## Artifacts
- Architecture stack: slug 1ed4bb64-31e9-4dae-955f-14265e37a008, https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT, source docs/kickoff/artifacts/architecture.html (phase 3, approved; v2 adds edge cases and wall clock engine after phase 5)
- Steel thread mockups: Design canvas, slug cdea9d40-47e3-4286-a6f0-7d9b625449ba, https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, source in scratchpad mockups/project. Boards: Main 1120x720, Compact 380x560, AddTimer, AddClock, States

- Repo layout preview: slug 940815c4-5bb5-449e-8c2d-b49a0fbcffa5, https://claude.ai/artifact/KHDUdTnuRao88k65Ygc8kc, source docs/kickoff/artifacts/repo-layout.html

## Conventions answers (phase 7)
- Path clash: keep docs tmp src src-tauri e2e on allow list
- Name scope: names and identifiers
- Structure and readability: user said "you decide"; chose all four of each
- Added by Claude: no console except warn and error, no floating promises, no empty catch, boolean prefixes, id-length 2, TODO needs ticket id

## Design choices from mockups
- White ground, ink #15181c, accent cobalt #2448b8, done amber #b45309, danger #b42318, Inter with tabular digits, light 300 weight for large times
- Below 900 px wide: Timers and Clocks tabs; wide: two columns
- Engine checks wall clock every second instead of sleeping, to survive sleep and clock changes
- App plays its own chime so focus assist does not silence alerts
- Rust reads Windows 12 or 24 hour setting and passes it to the UI
- User preference: every list row uses fixed column widths so numbers and buttons line up vertically; times right-aligned with tabular digits; absent buttons keep an empty slot
- User preference: buttons in the same slot look identical in size: all filled, blue for Start and Resume, light grey #eceef1 for Pause and Reset; fixed width with border-box

## Verified commands (phase 6)
- `pnpm install`: exit 0
- `pnpm test`: Vitest, 4 passed
- `pnpm test:rust`: cargo test, 3 passed
- `pnpm test:e2e`: WebdriverIO via tauri-driver, 2 passed on WebView2 158.0.4370.61
- Needs `~/.cargo/bin` on PATH; shells opened before the Rust install lack it

## Gotchas found
- VS Installer `--passive` must run elevated from the start, else exit 5007
- WebdriverIO sets NODE_OPTIONS to a tsx loader; nested pnpm breaks on it, so e2e clears it before the build
- WebdriverIO only logs a throw in onPrepare; e2e calls process.exit(1) on build failure
- msedgedriver must match WebView2 exactly; installed via msedgedriver-tool into ~/.cargo/bin

## Created this run
- docs/kickoff/kickoff-state.md
- docs/kickoff/artifacts/architecture.html
- Artifact: ClockTool architecture stack
- docs/kickoff/steel-thread-spec.md
- Artifact: ClockTool steel thread mockups
- Scratchpad: mockups/project files, temporary
- Scratchpad: make_adrs.py, clocktool scaffold copy, e2e-run1.log, e2e-run2.log, temporary
- Installed on PC: rustup with stable MSVC, VS 2022 Desktop C++ workload and Windows 11 SDK, tauri-driver, msedgedriver-tool, msedgedriver.exe in ~/.cargo/bin
- git init with branch main, no commits
- Project files: Tauri scaffold, .gitignore, pnpm-workspace.yaml, docs/decisions 0001 to 0016 and README, src/time/format-duration and test, src-tauri/src/engine.rs, e2e/wdio.conf.js, e2e/specs/smoke.e2e.js
- Edited outside project: ~/.claude/skills/kickoff/SKILL.md, added the Antarya branding ground rule
