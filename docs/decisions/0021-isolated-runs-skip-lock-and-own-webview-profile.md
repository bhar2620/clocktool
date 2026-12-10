# 0021. Isolated runs skip the single-instance lock and use their own WebView2 profile

Status: Accepted
Date: 2026-12-10
Refines 0012, which still holds for where data lives.

## Context
ADR 0012 put dev data in a `.dev` folder, but the binary still carried the release identifier. The single-instance lock and the WebView2 profile in `%LOCALAPPDATA%\com.antarya.clocktool` are keyed on that identifier. With any other copy running, such as the installed app started at sign-in, an end-to-end run failed with "session not created". Reproduced on 2026-12-10 by running a copy of the debug app and then `wdio` on the shell spec.

## Options
- A separate `.dev` identifier through a Tauri config overlay for dev builds
- Treat dev builds and any run with `CLOCKTOOL_DATA_DIR` as isolated: no single-instance lock, and a WebView2 profile at `<data folder>\webview`

## Decision
`data_folder::is_isolated` is true for debug builds and for runs with `CLOCKTOOL_DATA_DIR`. Isolated runs skip the single-instance plugin, and the main window is built in `setup` from its config (`create: false`) with `data_directory` set to the data folder. Release runs without the override keep the lock and the default profile.

## Why
A dev identifier covers a clash with the installed app, but not two worktrees running end-to-end tests at once, since both would share the dev identifier. Keying isolation on the data folder covers both cases. The same spec passed with the old debug copy still running.
