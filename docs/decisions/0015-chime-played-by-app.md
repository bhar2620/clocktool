# 0015. Chime is played by the app, not the toast

Status: Accepted
Date: 2026-12-10

## Context
Focus assist or disabled toasts can silence the toast sound.

## Options
- App plays its own chime
- Rely on the toast sound

## Decision
The Rust notifier plays a bundled chime itself, at most once per second.

## Why
The alert still lands when toasts are suppressed, and simultaneous finishes do not stack sounds.
