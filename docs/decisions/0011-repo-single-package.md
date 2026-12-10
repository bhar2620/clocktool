# 0011. Repo layout: single package

Status: Accepted
Date: 2026-12-10

## Context
Only one app consumes the code.

## Options
- Single package with src/ and src-tauri/
- pnpm workspaces
- Decide after the layout preview

## Decision
Standard Tauri single-package layout.

## Why
No second consumer exists; workspaces add overhead now. Revisit if a shared package appears.
