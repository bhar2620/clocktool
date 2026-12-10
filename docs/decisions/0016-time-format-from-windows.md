# 0016. 12 or 24 hour format read from Windows

Status: Accepted
Date: 2026-12-10

## Context
WebView2 Intl follows the browser locale, not the Windows clock setting.

## Options
- Rust reads the Windows short time format and passes hour12
- Use Intl defaults

## Decision
Rust reads the Windows setting once at start and on settings change, and passes hour12 to the UI.

## Why
Intl defaults can show 12 hour time to someone whose taskbar shows 24 hour.
