# 0017. Code conventions enforced by lint

Status: Accepted
Date: 2026-12-10

## Context
Agents drift. Conventions written only as prose get missed; each must fail a tool. The code is TypeScript in `src/` and Rust in `src-tauri/`.

## Options
- Enforce every convention with ESLint, clippy, tsc and a small path script
- Write conventions in CLAUDE.md and rely on review
- Full-words rule: rename `docs/`, `tmp/`, `e2e/` to full words, or keep them on an allow list

## Decision
`pnpm lint` runs ESLint, `scripts/check-conventions.mjs` and `cargo clippy -D warnings`; `pnpm typecheck` runs strict tsc.

| Rule | TypeScript | Rust |
|---|---|---|
| kebab-case files; Rust snake_case | `unicorn/filename-case` | check script |
| Full words in names and identifiers | `unicorn/name-replacements`, with app and config shortenings reversed | check script for paths |
| Directories in full words, allow list `docs tmp src src-tauri e2e` | check script | check script |
| No version suffixes such as `-old`, `-v2` | check script | check script |
| Max 600 code lines, warn at 400 | `max-lines`, check script warns | check script |
| Complexity 10, cognitive 15 | `complexity`, `sonarjs/cognitive-complexity` | `cognitive_complexity` 15 |
| Nesting 3, params 3 (Rust 4), functions 80 lines | `max-depth`, `max-params`, `max-lines-per-function` | `excessive_nesting`, `too_many_arguments`, `too_many_lines` |
| No escape hatches | `no-explicit-any`, `no-non-null-assertion`, `ban-ts-comment`, `no-unsafe-*` | `unwrap_used`, `expect_used`, `todo`, `unimplemented` |
| Named exports, no barrels, no nested ternaries | `import-x/no-default-export`, `barrel-files` threshold 0, `no-nested-ternary` | n/a |
| Safety | `no-console` except warn and error, `no-floating-promises`, `no-empty` | clippy defaults |
| Naming | booleans start with is, has, should, can, did, will; `id-length` 2 except i j k | rustc naming lints |
| TODO or FIXME needs a ticket id, like `TODO(CT-12)` | check script | check script |
| Strict types | `strict: true` | Rust is strict |

Tool config files keep their mandated names and default exports, such as `vite.config.ts`. Rust gets 4 parameters because Tauri injects `State` and `AppHandle`.

## Why
Every rule was proven by a throwaway file that broke it and failed the lint. Unicorn's defaults include three shortening replacements, app and config among them, which contradict the full-words rule, so they are reversed. The kept directories are universal or required by Tauri, and renaming them would fight the tools for no gain.
