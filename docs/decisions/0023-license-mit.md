# 0023. License the code under MIT

Status: Accepted
Date: 2026-12-11

## Context
The repo is public and v0.1.0 is on GitHub Releases, but it had no license, so the README said "All rights reserved" and nobody could legally reuse the code. The bundled city list comes from GeoNames under CC BY 4.0.

## Options
- No license, all rights reserved: code visible but not reusable.
- MIT: short, permissive, keeps only the copyright notice.
- Apache 2.0 or GPL: patent terms or copyleft, more than a small personal tool needs.

## Decision
MIT, copyright Antarya Technologies, chosen by the owner. The GeoNames city data keeps its own CC BY 4.0 licence, stated in the README. `LICENSE` holds only the standard MIT text so GitHub detects it.

## Why
The owner asked for MIT. It lets friends and others reuse ClockTool with the least friction while keeping the Antarya Technologies credit in every copy.
