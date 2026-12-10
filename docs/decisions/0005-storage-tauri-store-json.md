# 0005. Storage: JSON via the Tauri store plugin

Status: Superseded by 0019
Date: 2026-12-10

## Context
A few dozen timers and clocks must survive restarts.

## Options
- JSON file via tauri-plugin-store in AppData
- SQLite via the SQL plugin

## Decision
One JSON file with a schemaVersion, written on every change.

## Why
Tiny data, easy to inspect and repair, no schema tooling. SQLite only pays off with history or many records, which are not planned. schemaVersion leaves room for stopwatch and alarm records.
