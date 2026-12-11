# 0025. Quick timer box and a floating widget window

Status: Accepted
Date: 2026-12-11

## Context
The owner wants to start a timer by typing only a duration: no name, no Start button. They want it both inside the main window and in a small floating widget on the desktop.

## Options
- Chain the existing `create_timer` and `start_timer` from the UI: two saves, and `create_timer` does not return the new id.
- One core command, `start_quick_timer`, that creates and starts in a single save.
- Widget as a compact mode of the main window: loses the full list while in use.
- Widget as a second Tauri window, created at startup or on demand.
- Widget look: a small titled window with a field, or a tiny round icon with the field inside.

## Decision
- A `start_quick_timer` command in the Rust core names the timer "Quick timer", validates the duration with the same limits and starts it in one save. A finished quick timer stays in the list like any other.
- The UI reads `5` as minutes, plus `90s`, `5m`, `1h30m`, `10:00` and `1:30:00`. Enter starts it.
- The widget is a second window labelled `widget`: a tiny classic alarm clock, 84 by 92, frameless, transparent, always on top and off the taskbar. The owner picked it from three mockups (dot, alarm clock, ring and bubble) over a plain small window, which took too much space. Click the face to type a time, Enter to start; the rim shows time left as a cobalt arc, and the clock shakes when the timer ends until clicked. Drag moves it; right-click hides it. Tray item "Quick timer widget" builds it the first time and then shows or hides it.
- It loads the same `index.html`; `main.tsx` picks the widget UI by window label. It shares the main window's WebView2 profile folder (ADR 0021) and capability.
- The 380 by 560 minimum applies to the main window only.

## Why
One command keeps the timer rules and the save in the core, where time is owned (ADR 0006). Building the widget on demand means people who never open it pay for no second WebView, and end-to-end runs still see a single window. Sharing the profile folder avoids the WebView2 start failure ADR 0021 describes.
