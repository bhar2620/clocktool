# 0003. Package manager: pnpm

Status: Accepted
Date: 2026-12-10

## Context
New JS project; several worktrees or agents may run at once.

## Options
- pnpm
- npm

## Decision
pnpm.

## Why
Already installed, the default for new projects, and its shared store keeps worktrees cheap. npm ships with Node but duplicates node_modules per worktree.
