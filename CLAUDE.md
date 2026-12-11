# ClockTool

A Product of Antarya Technologies. Keep that line in the app footer, the About box, the installer publisher field and the README.

## What this is
A Windows tray app that starts with Windows and keeps several named countdown timers and world clocks. Timers alert with a toast and a chime even when the window is hidden. Everything is stored locally. Users: the owner and a few friends, shared as an installer.

Steel thread: install from a GitHub Release, ClockTool starts at sign-in into the tray, add a named timer that alerts on time, add a world clock by city search, and see both survive a reboot. Spec: `docs/kickoff/steel-thread-spec.md`.

## Stack and deploy target
- Tauri 2 with React 19 and TypeScript, Rust core: ADR 0001
- Tailwind only, hand-built components: ADR 0002
- pnpm, single package with `src/` and `src-tauri/`: ADRs 0003, 0011
- One JSON file in AppData, saved atomically by the Rust core with serde_json: ADR 0019
- Unsigned per-user NSIS installer on GitHub Releases, built by GitHub Actions: ADRs 0004, 0010
- Tests: Vitest, cargo test, WebdriverIO with tauri-driver: ADRs 0008, 0009

All decisions: `docs/decisions/README.md`.

## Commands
`~/.cargo/bin` must be on PATH. A terminal opened before Rust was installed lacks it.

| Task | Command |
|---|---|
| Install | `pnpm install` |
| Lint, all conventions | `pnpm lint` |
| Type check | `pnpm typecheck` |
| Unit tests, UI | `pnpm test` |
| Unit tests, Rust | `pnpm test:rust` |
| End-to-end, real app | `pnpm test:e2e` |
| Dev app with hot reload, data in `tmp/data/<worktree>` | `pnpm develop` |
| Rebuild the offline city list from GeoNames | `node scripts/build-cities.mjs` |

Verify with: `pnpm verify`

`pnpm verify` runs lint, type check, both unit suites and the end-to-end suite. Run it and read its full output before calling any work done.

End-to-end needs `tauri-driver.exe` and an `msedgedriver.exe` that matches the installed WebView2 exactly, both in `~/.cargo/bin`. After a WebView2 update, rerun `msedgedriver-tool.exe` from that folder.

## Conventions
Each one is enforced by `pnpm lint` or `pnpm typecheck`. Details and rule names: ADR 0017.
- File names in kebab-case; Rust files in snake_case. Checked by `unicorn/filename-case` and `scripts/check-conventions.mjs`.
- Full words in names, identifiers and directories: `milliseconds` not `ms`, `configuration` not `config`. Checked by `unicorn/name-replacements` and the check script. Kept directories: `docs tmp src src-tauri e2e`.
- No version suffixes such as `-old`, `-v2`, `-copy`; change the file instead. Checked by the check script.
- At most 600 code lines a file, with a warning at 400. Checked by `max-lines` and the check script.
- Cyclomatic complexity 10 and cognitive 15; nesting 3; 3 parameters, or 4 in Rust; functions up to 80 lines. Checked by ESLint `complexity`, `sonarjs/cognitive-complexity`, `max-depth`, `max-params`, `max-lines-per-function`, and clippy.
- No escape hatches: no `any`, `!`, `@ts-ignore`, `unwrap`, `expect`, `todo!`. Checked by typescript-eslint and clippy.
- Named exports only, no barrel files, no nested ternaries. Checked by ESLint.
- No `console.log` in app code, no floating promises, no empty catch. Checked by ESLint.
- Booleans start with is, has, should, can, did or will; no single-letter names except i, j, k. Checked by ESLint.
- TODO or FIXME only with a ticket id, like `TODO(CT-12)`. Checked by the check script.
- Strict TypeScript. Checked by `pnpm typecheck`.

## Architecture rules
- The Rust core owns time. Timers are stored as `endsAt` in Unix milliseconds; the engine compares the wall clock with every running timer once a second and fires the toast and chime: ADR 0006. The UI only draws, computing countdowns from `endsAt`.
- Never fire alerts from JavaScript timers; a hidden WebView throttles them.
- The app plays its own chime so Focus assist cannot silence it: ADR 0015.
- Rust reads the Windows 12 or 24 hour setting and passes `hour12` to the UI: ADR 0016.
- World clocks store only an IANA zone and a label; offset and weekday are computed live.
- The core validates every command again; never trust UI input.
- Close hides to the tray; Quit lives in the tray menu: ADR 0013.
- There are no accounts. Isolation is per Windows user through `%APPDATA%`.
- Dev and test data never touch real data: dev builds keep data in `com.antarya.clocktool.dev`, `CLOCKTOOL_DATA_DIR` overrides the folder, `pnpm develop` uses `tmp/data/<worktree>`, and each end-to-end run gets a fresh temp folder: ADR 0012. Dev builds and override runs also skip the single-instance lock and keep their WebView2 profile in the data folder: ADR 0021.

## UI rules from the mockups
- White background, ink `#15181c`, accent cobalt `#2448b8`, done amber `#b45309`, danger `#b42318`. Inter with tabular digits; large times in weight 300.
- List rows use fixed column widths so times and buttons line up vertically. Times are right-aligned. A missing button keeps its empty slot.
- Buttons in the same slot look identical: all filled, blue for Start and Resume, light grey `#eceef1` for Pause and Reset, fixed width with `box-sizing: border-box`.
- Below 900 px wide, Timers and Clocks become tabs; wider windows show two columns. Minimum window 380 by 560.
- Confirms and dialogs are built in the app, never browser dialogs. Removing a clock offers Undo for 5 seconds.

## Workflow
- Before planning new work, grep `docs/decisions/` for the topic and read any accepted ADR. Record new non-trivial decisions as the next numbered ADR.
- Scratch notes and checklists go in `tmp/`, which git ignores.
- Tickets must meet `docs/kickoff/definition-of-ready.md` before work starts.
- Bug fixes start with a failing test.
- Ask before deleting anything.

## Links
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Steel thread mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u
- Repo layout preview: https://claude.ai/artifact/KHDUdTnuRao88k65Ygc8kc
- Kickoff state: `docs/kickoff/kickoff-state.md`

## Unverified
Not yet checked by a person:
- Hearing the chime and seeing the toast on screen. The release workflow and Checks are verified on GitHub: v0.1.0 published by Release run 48676358715 (ADR 0022).
