# ClockTool

**A Product of Antarya Technologies.**

ClockTool is a small, quiet Windows app for named countdown timers and world clocks. It starts with Windows, waits in the system tray, and alerts you with a notification and a chime when a timer finishes, even when its window is closed. Everything stays on your PC: no account, no cloud, no tracking.

[**Download the latest release**](https://github.com/bhar2620/clocktool/releases/latest)

![ClockTool main window with the quick timer box, four timers and four world clocks](docs/images/main-window.png)

## Features

**Named timers**
- Keep as many timers as you like, each with its own name, such as Tea, Laundry or Stretch break.
- Start, pause, resume, reset and delete each one. Several can run at once.
- When a timer ends you get a Windows notification with its name, and the chime rings every few seconds until you stop it, for up to 10 minutes. This works even with the window hidden in the tray. ClockTool plays the chime itself, so Focus assist does not silence it.
- Stop a ringing timer with its Stop button, a click on the floating alarm clock, or "Stop alarm" in the tray menu.
- Timers survive a restart. A timer that ended while your PC was off tells you when it finished.

**Quick timer**
- Type just a duration and press Enter, no name needed. `5` means 5 minutes; `90s`, `1h30m`, `10:00` and `1:30:00` work too.
- Use the quick timer box in the main window, or the floating alarm clock: a tiny clock that stays on top of your desktop. Turn it on with "Quick timer widget" in the tray menu.
- The floating clock shows the time left as a blue arc and shakes when the timer ends. Drag it to move it; right-click hides it.

<img src="docs/images/quick-timer-widget.png" alt="The floating alarm clock widget counting down a quick timer, with the blue arc showing the time left" width="160">

**World clocks**
- Search more than 6,000 cities offline and add a clock for each place you care about.
- Each clock shows the local time, the difference from your time, and the weekday when it differs from yours.
- Removing a clock can be undone for 5 seconds.

**Always there, never in the way**
- Starts with Windows straight into the tray. Turn this off with "Start with Windows" in the tray menu.
- Closing the window hides it to the tray. "Quit ClockTool" lives in the tray menu.
- Follows your Windows 12 or 24 hour clock setting.
- Works in a small window too: below 900 pixels wide, Timers and Clocks become tabs.

| Add a world clock | Compact window |
|---|---|
| ![Searching for a city to add as a world clock](docs/images/add-clock.png) | ![ClockTool in a narrow window with Timers and Clocks tabs](docs/images/compact-window.png) |

## Install

1. Open the [latest release](https://github.com/bhar2620/clocktool/releases/latest) and download the file ending in `_x64-setup.exe`.
2. Run it. It installs for your Windows user only and needs no admin rights.
3. ClockTool opens, and from then on starts with Windows in the tray.

The installer is not code-signed, so Windows SmartScreen may say it protected your PC and show "Unknown publisher". Choose **More info**, then **Run anyway**.

Requirements: Windows 10 or 11, 64-bit. ClockTool uses the Microsoft Edge WebView2 runtime, which ships with Windows 11 and current Windows 10. If it is missing, the installer downloads it, which needs an internet connection.

### Update or uninstall
- To update, run the newer installer. Your timers and clocks are kept.
- To uninstall, open Windows Settings, then Apps, then Installed apps, and choose ClockTool.

### Where your data lives
Timers and clocks are saved in one file, `%APPDATA%\com.antarya.clocktool\clocktool.json`. Nothing is sent anywhere.

## Build from source

Requirements: Windows 10 or 11, Node 22, pnpm 11, Rust stable with the MSVC toolchain, and the Visual Studio C++ build tools with a Windows SDK.

```
pnpm install
pnpm develop        # run the app with hot reload; its data goes to tmp/data/
pnpm verify         # lint, type check, unit tests and end-to-end tests
pnpm tauri build    # build the installer into src-tauri/target/release/bundle/nsis/
```

The end-to-end tests drive the real app with WebdriverIO and tauri-driver. They need `tauri-driver.exe` and an `msedgedriver.exe` matching your WebView2 version in `~/.cargo/bin`.

Built with Tauri 2, React 19, TypeScript, Tailwind CSS and Rust. The Rust core owns all timing, so alerts stay on time while the window is hidden. Project rules and architecture are in `CLAUDE.md`, and every technical decision is recorded in `docs/decisions/`.

## Releases

Pushing a version tag such as `v0.1.0` runs every check on GitHub Actions, builds the installer and publishes it as a GitHub Release. The tag must match the version in `src-tauri/tauri.conf.json`.

## License

ClockTool is released under the [MIT License](LICENSE). Copyright (c) 2026 Antarya Technologies.

## Credits

City data from [GeoNames](https://www.geonames.org/), licensed separately under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
