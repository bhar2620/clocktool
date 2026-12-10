# 0013. Close button hides to tray

Status: Accepted
Date: 2026-12-10

## Context
Timers must keep running when the window is closed.

## Options
- Hide to tray, Quit in tray menu
- Close quits the app

## Decision
Close hides the window; Quit lives in the tray menu.

## Why
Quitting on close would stop alerts until the next launch.
