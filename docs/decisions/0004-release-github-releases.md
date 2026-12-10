# 0004. Release: unsigned NSIS installer on GitHub Releases

Status: Accepted
Date: 2026-12-10

## Context
Friends need a way to download and install ClockTool.

## Options
- NSIS installer on GitHub Releases built by GitHub Actions
- Build locally and share the file by hand
- Microsoft Store

## Decision
NSIS installer, per-user, attached to a GitHub Release when a v* tag is pushed.

## Why
One link to share, reproducible builds, and the release feed later serves the updater plugin. Hand sharing has no history or update path. The Store needs a developer account and review. Cost: unsigned, so SmartScreen warns on first run.
