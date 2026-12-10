# 0010. CI: GitHub Actions on windows-latest

Status: Accepted
Date: 2026-12-10

## Context
Checks and installer builds need a home.

## Options
- GitHub Actions
- Local only

## Decision
GitHub Actions runs lint, type check, Vitest, cargo test and e2e on every push, and builds the installer on v* tags.

## Why
Matches the release target and keeps builds reproducible. Local only would leave releases depending on one PC.
