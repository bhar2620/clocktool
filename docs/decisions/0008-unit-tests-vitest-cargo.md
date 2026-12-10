# 0008. Unit tests: Vitest and cargo test

Status: Accepted
Date: 2026-12-10

## Context
Logic lives in both the React UI and the Rust core.

## Options
- Vitest for the UI and cargo test for Rust
- Vitest only

## Decision
Vitest for UI and formatting logic, cargo test for the engine and storage.

## Why
The timer engine is the riskiest code and it is in Rust; testing only the UI leaves it uncovered.
