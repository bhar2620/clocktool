# 0024. Set the installer's company name through an NSIS hooks file

Status: Accepted
Date: 2026-12-11

## Context
The v0.1.0 installer showed a blank Company in its file properties. Tauri's NSIS template writes ProductName, LegalCopyright and the versions into the installer file, but never CompanyName, even though `bundle.publisher` is set. The app exe itself already shows Antarya Technologies.

## Options
1. Copy Tauri's whole `installer.nsi` into the repo as a custom template and add the line.
2. Add an `installerHooks` file holding one `VIAddVersionKey "CompanyName"` line.
3. Leave it blank.

## Decision
Option 2: `src-tauri/windows/installer-hooks.nsh`, wired through `bundle.windows.nsis.installerHooks`.

## Why
A copied template would stop picking up Tauri's installer fixes on every upgrade. The hooks file is included at the top level of the template, so a version key placed there applies to the installer file. It is included before `MANUFACTURER` is defined, so the name is written out and must be kept equal to `bundle.publisher`.
