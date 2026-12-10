# 0019. Save data with serde_json in the Rust core, not the store plugin

Status: Accepted
Date: 2026-12-10
Supersedes 0005. The data is still one JSON file in AppData; only the library changes.

## Context
ADR 0005 chose a JSON file in AppData through the Tauri store plugin. Building CT-002 showed the core needs atomic saves, recovery from a damaged file, a schema version, and unit tests that run without a Tauri app.

## Options
- tauri-plugin-store, as ADR 0005 named
- serde_json read and write in `store.rs`, with an atomic temp file and rename

## Decision
`store.rs` reads and writes `clocktool.json` with serde_json. Saves write a temp file and rename it over the old one. An unreadable file is moved to `clocktool.json.bad-<timestamp>` and the app starts empty. Every change is applied to a copy, saved, then kept, so memory and disk never disagree.

## Why
The plugin needs an app handle, which makes unit tests heavy, and it exposes the file to JavaScript, while CLAUDE.md says only the core changes data after validating it. A few lines of serde give atomic saves and corrupt-file recovery that are tested with cargo test.
