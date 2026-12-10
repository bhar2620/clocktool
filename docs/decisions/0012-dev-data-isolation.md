# 0012. Dev data isolation: separate identifier and per-worktree folder

Status: Accepted
Date: 2026-12-10

## Context
Dev runs and tests must never touch the installed app's real timers, and worktrees must not share data.

## Options
- Dev identifier plus CLOCKTOOL_DATA_DIR per worktree
- Share data with the installed app

## Decision
Dev builds use com.antarya.clocktool.dev; CLOCKTOOL_DATA_DIR overrides the folder, set to tmp/data/<worktree> by the dev script and to a fresh temp folder for each e2e run.

## Why
Sharing is simpler but tests could wipe real data.
