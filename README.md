# ClockTool

A Product of Antarya Technologies.

ClockTool is a small Windows app that starts with Windows and sits in the tray. Keep several named countdown timers that alert you with a notification and a chime, and add world clocks for the cities you care about. Everything stays on your PC.

## Install
Download the latest `ClockTool_x.y.z_x64-setup.exe` from the Releases page and run it. It installs for your user only and needs no admin rights.

The installer is not code-signed yet, so Windows SmartScreen may warn on first run. Choose More info, then Run anyway.

## Develop
Requirements: Windows 10 or 11, Node 22, pnpm, Rust stable with the MSVC toolchain, and Visual Studio C++ build tools.

```
pnpm install
pnpm develop
pnpm verify
```

Project rules, commands and architecture: `CLAUDE.md`. Decisions: `docs/decisions/`.

## Credits
City data from [GeoNames](https://www.geonames.org/), licensed under CC BY 4.0.
