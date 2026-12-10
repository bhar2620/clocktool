---
id: CT-010
title: CI checks workflow on GitHub Actions
status: Done
milestone: M1 Walking skeleton
blocks: [CT-011]
blocked_by: []
groomed_commit: 69919d4e543be54f97ff8bd80fbd11678b2e0860
groomed_date: 2026-12-10
---

# CT-010. CI checks workflow on GitHub Actions

## User story
As the maintainer, every push runs the full verify on Windows, so a broken change is caught before release.

## Requirements
- `.github/workflows/checks.yml` on push and pull request, `windows-latest`.
- Steps: pnpm and Node 22 setup, Rust stable with cache, install tauri-driver and msedgedriver-tool, put msedgedriver on PATH, `pnpm install --frozen-lockfile`, `pnpm verify`.
- Check action versions with Context7 before writing.

## Acceptance criteria
- [ ] A push to a branch shows the workflow green on GitHub with all five verify stages.
- [ ] A deliberately failing test on a throwaway branch turns it red, then the branch is deleted with permission.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Architecture page, From commit to a friend's PC
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-011
- Blocked by: none

## Size
One session.

## Ready check
Groomed 2026-12-10 against main `69919d4`. All six definition-of-ready items met.

## Progress
2026-12-10. `.github/workflows/checks.yml` written: Windows runner, pnpm from `packageManager`, Node 22, Rust with clippy, cached tauri-driver and a WebView2-matched msedgedriver, then `pnpm verify`. Acceptance waits on the first run on GitHub.

## Done
2026-12-11. Checks run 48617875839 on windows-2022 passed the full pnpm verify: lint, typecheck, Vitest, 30 Rust tests and 18 real-app tests. ADR 0022 explains the runner image.
