# ClockTool steel-thread spec

Status: Draft, awaiting approval

## Summary

The first version that goes all the way to production: a friend downloads the installer from a GitHub Release, installs it, and ClockTool starts with Windows into the tray. They keep several named countdown timers that alert with a toast and chime, even with the window hidden, and add world clocks by searching for a city. Everything survives a reboot. White, simple, professional design, with "A Product of Antarya Technologies" in the app.

Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT

## User stories and acceptance criteria

### S1. Install and start with Windows
As a user, I install ClockTool once and it is there every time I sign in.
- AC1. The NSIS installer from the GitHub Release installs per user without admin rights. Publisher reads "Antarya Technologies".
- AC2. After install, ClockTool launches and "Start with Windows" is on by default.
- AC3. After sign-out and sign-in, ClockTool is running with its icon in the tray, and no window opens on its own.
- AC4. The tray menu has "Open ClockTool", "Start with Windows" as a checkable item, and "Quit". Unchecking it removes the startup entry; checking it restores it.

### S2. Window and tray behaviour
As a user, I can hide the app without stopping my timers.
- AC1. Clicking the window close button hides the window to the tray; timers keep running.
- AC2. Left-clicking the tray icon, or "Open ClockTool", shows and focuses the window.
- AC3. "Quit" exits the process. Running timers keep their end time and are handled on next launch per S5.
- AC4. Only one instance runs; launching again focuses the existing window.

### S3. Named timers
As a user, I keep several named countdown timers.
- AC1. "Add timer" asks for a name of 1 to 40 characters and a duration from 1 second to 99 hours 59 minutes 59 seconds. Empty or out-of-range input shows an inline error and saves nothing.
- AC2. A new timer appears in the list as idle, showing its name and full duration.
- AC3. Start, pause, resume and reset work on each timer independently. Several timers can run at once.
- AC4. A running timer shows remaining time that updates every second, as h:mm:ss, or m:ss under one hour.
- AC5. Delete removes a timer after a confirm step in the app, not a browser dialog.
- AC6. With no timers, the list shows an empty state with an "Add timer" button.

### S4. Timer alert
As a user, I am told when a timer finishes, whatever the window is doing.
- AC1. Within 1 second of a timer's end time, a Windows toast appears with the timer's name, such as "Tea is done", and a chime plays.
- AC2. This holds with the window visible, minimized, or hidden to the tray.
- AC3. The finished timer shows a "Done" state in the list until it is reset or deleted.
- AC4. Two timers ending together produce two toasts.

### S5. Timers survive restarts
As a user, I never lose a timer to a reboot or a quit.
- AC1. Timers, their state and order are saved on every change to `clocktool.json` in the user's AppData.
- AC2. After quit and relaunch, idle and paused timers show the same remaining time; running timers show the correct remaining time based on their saved end time.
- AC3. A running timer whose end time passed while ClockTool was closed is marked Done on launch, with one toast such as "Tea finished at 21:14 while ClockTool was closed".
- AC4. A missing file starts with an empty list. An unreadable file is renamed to `clocktool.json.bad-<timestamp>`, the app starts empty, and the event is logged.

### S6. World clocks
As a user, I see the local time in the cities I care about.
- AC1. "Add clock" opens a search that matches city names from the bundled list as I type, showing city, country and UTC offset, and works offline.
- AC2. Choosing a city adds a clock showing the city label, local time as h:mm with a.m./p.m. or 24 hour following the Windows setting, the weekday when it differs from mine, and the offset from my time, such as "+5h 30m".
- AC3. Times stay correct across daylight saving changes, because each clock stores an IANA zone.
- AC4. A clock can be removed with one click and an undo for 5 seconds.
- AC5. Clocks persist across restarts per S5.
- AC6. With no clocks, the section shows an empty state with an "Add clock" button. Search with no match shows "No city found".

### S7. Brand and look
- AC1. White background, one restrained accent, a single clean sans typeface, and large tabular digits for times.
- AC2. The window footer reads "A Product of Antarya Technologies", and the About entry in the tray menu shows the app version and the same line.
- AC3. Usable at the minimum window size of 380 by 560 pixels, and scales up to full screen.

### S8. Release pipeline
- AC1. Every push runs lint, type check, Vitest, cargo test and the WebdriverIO end-to-end test on GitHub Actions `windows-latest`.
- AC2. Pushing a `v*` tag builds the NSIS installer and attaches it to a GitHub Release.
- AC3. Installing that release on this PC passes S1 to S6 by hand.

## Out of scope for the steel thread
- Auto-update; friends reinstall from the latest release.
- Code signing; the SmartScreen warning is expected.
- Stopwatch, alarms and the compact always-on-top widget.
- Editing a timer's name or duration; delete and add again.
- Reordering timers or clocks; new items go to the end.
- Custom or multiple chime sounds, volume control, repeat-until-dismissed alerts.
- Toast action buttons such as Restart or Snooze.
- Themes, dark mode and settings screens beyond the tray menu.
- Languages other than English.
- macOS and Linux builds.
