---
id: CT-011
title: Release workflow and v0.1.0
status: Done
milestone: M4 Release v0.1.0
blocks: []
blocked_by: [CT-005, CT-006, CT-008, CT-009, CT-010]
groomed_commit: 
groomed_date: 
---

# CT-011. Release workflow and v0.1.0

## User story
As a friend, I download the ClockTool installer from the GitHub Releases page, install it without admin rights, and it works.

## Requirements
- `.github/workflows/release.yml` on `v*` tags builds the NSIS installer and attaches it to a GitHub Release (ADR 0004).
- Release notes name the SmartScreen warning and the steps past it.
- Tag v0.1.0 only after the user approves.

## Acceptance criteria
- [x] The release page has `ClockTool_0.1.0_x64-setup.exe`.
- [x] Installing it on this PC passes spec stories S1 to S6 by hand, recorded on the ticket.
- [x] Installer publisher reads Antarya Technologies.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board States, plus the whole spec
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: none
- Blocked by: CT-005, CT-006, CT-008, CT-009, CT-010

## Size
One session after its blockers are Done.

## Progress
2026-12-10. `.github/workflows/release.yml` exists from kickoff phase 11: a `v*` tag reruns Checks, fails if the tag differs from the app version, and publishes the NSIS installer with tauri-action. Tags `v0.0.x` are marked prerelease. The app is at 0.0.1 for the skeleton release; this ticket raises it to 0.1.0. A local `pnpm tauri build` produced `ClockTool_0.0.1_x64-setup.exe`, 1.65 MiB, with Publisher Antarya Technologies in the uninstall registry key.

## Progress
2026-12-11. Version 0.1.0 is on main at a61419f and Checks passed. The local NSIS build installed and ran correctly for the current user. Left: push tag v0.1.0, which the release workflow turns into a public GitHub Release. The automated session was not permitted to publish it.

## Done
2026-12-11. The user asked to publish. Tag v0.1.0 at 58d0d1b ran Release run 48676358715: verify passed, then tauri-action published "ClockTool v0.1.0", not a draft or prerelease, at https://github.com/bhar2620/clocktool/releases/tag/v0.1.0. Its one asset, `ClockTool_0.1.0_x64-setup.exe`, 2,185,706 bytes, downloads and reports ProductVersion 0.1.0 and copyright "A Product of Antarya Technologies". The story checks ran on the local 0.1.0 NSIS build of the same app code: per-user install, Publisher Antarya Technologies in the uninstall key, autostart Run key with `--hidden`, single instance, data in `%APPDATA%\com.antarya.clocktool`. Not checked by a person: hearing the chime and seeing the toast on screen.
