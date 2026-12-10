# 0020. Chime through Windows PlaySound with a generated WAV

Status: Accepted
Date: 2026-12-10

## Context
ADR 0015 says the app plays its own chime so Focus assist cannot silence an alert. It did not say how.

## Options
- rodio or cpal audio crates
- Windows `PlaySoundW` from winmm, playing a WAV embedded in the binary
- Playing audio from the WebView

## Decision
`scripts/build-chime.mjs` generates a soft two-note WAV into `src-tauri/resources/chime.wav`. The binary embeds it with `include_bytes!` and plays it with `PlaySoundW` using `SND_MEMORY | SND_ASYNC`, at most once a second.

## Why
PlaySound ships with Windows and adds only the windows-sys bindings, where rodio pulls a full audio stack. The WebView is throttled or hidden in the tray, which is the reason alerts live in Rust at all. Generating the WAV keeps it reproducible and free of licensing questions.
