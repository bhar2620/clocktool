# 0014. Monitoring: rotating local log file

Status: Accepted
Date: 2026-12-10

## Context
Friends may hit bugs on their PCs.

## Options
- Rotating log file in AppData
- Crash reporting service
- Nothing

## Decision
tauri-plugin-log writing a rotating file of 5 files.

## Why
No account and no data leaves the PC; a friend can send the file. A crash service needs an account and network.
