# 0022. Run the Checks workflow on windows-2022

Status: Accepted
Date: 2026-12-10

## Context
On `windows-latest` the end-to-end step failed with "DevToolsActivePort file doesn't exist". Probe run 48614554219 started the app with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222` on two images:
- On `windows-latest`, WebView2 158.0.4370.45: the browser process command line had no debugging flag and nothing listened on port 9222.
- On `windows-2022`, WebView2 131.0.2903.86: the flag was present, and port 9222 answered.

On this PC, WebView2 158.0.4370.61 answers too. No Edge policies are set on either image.

## Options
- Keep `windows-latest` and make the e2e step non-blocking, so CI covers only lint and unit tests
- Run Checks on `windows-2022`, where the driver can attach

## Decision
Checks runs on `windows-2022`. Releases stay on `windows-latest`, because the installer does not depend on the WebView2 build of the machine that builds it.

## Why
It keeps the full `pnpm verify` gate in CI, including the real-app tests, with a one-line change. When `windows-2022` is retired, or a later WebView2 build fixes `windows-latest`, rerun the manual "WebView2 probe" workflow and revisit this decision.
