# 0001. Desktop framework: Tauri 2 with React

Status: Accepted
Date: 2026-12-10

## Context
ClockTool runs all day from startup on Windows and is shared as an installer with a few friends. It needs tray, autostart, notifications and a custom white UI.

## Options
- Tauri 2 with React and TypeScript
- Electron with React
- WinUI 3 on .NET

## Decision
Tauri 2 with React and TypeScript.

## Why
Installer of about 5 to 10 MB and low idle memory suit an always-running app. Official plugins cover autostart, tray, notification, store, log and single instance. Electron works today with no new toolchain but ships about 90 MB and more RAM. WinUI 3 is native but harder to style freely and needs C#. Cost: Rust and the MSVC build tools must be installed.
