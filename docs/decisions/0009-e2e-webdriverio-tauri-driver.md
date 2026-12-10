# 0009. End-to-end tests: WebdriverIO with tauri-driver

Status: Accepted
Date: 2026-12-10

## Context
The steel thread must be proven against the real app.

## Options
- WebdriverIO with tauri-driver against the built app
- Playwright on the web UI with Tauri mocked
- Both

## Decision
WebdriverIO driving the built app through tauri-driver and msedgedriver.

## Why
It is Tauri's documented approach on Windows and exercises real IPC, storage and the Rust engine. Playwright with mocks is faster but would not catch the bugs that matter here.
