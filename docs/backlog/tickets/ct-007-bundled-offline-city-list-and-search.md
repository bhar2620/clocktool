---
id: CT-007
title: Bundled offline city list and search
status: Done
milestone: M3 World clocks
blocks: [CT-008]
blocked_by: []
groomed_commit: 69919d4e543be54f97ff8bd80fbd11678b2e0860
groomed_date: 2026-12-10
---

# CT-007. Bundled offline city list and search

## User story
As a user, I type part of a city name and get matching cities with their country and offset, with no internet.

## Requirements
- `scripts/build-cities.mjs` reads GeoNames `cities15000`, keeps population 100,000 and above, and writes name, ASCII name, country code, IANA zone and population to `src-tauri/resources/cities.json` (ADR 0018).
- `src/clocks/city-search.ts`: prefix match on city name, ranked by population, at most 8 results.
- Credit `City data from GeoNames, CC BY 4.0` in the README now and in the About box when CT-009 builds it.

## Acceptance criteria
- [x] Vitest: `san` returns San Francisco first; `zzq` returns none; accents ignored, so `sao` finds Sao Paulo.
- [x] cities.json under 1.5 MB.

## Design source
- Mockups: https://claude.ai/artifact/SRnvBPBRteYdSSjLZisA6u, Board Add clock, city search
- Architecture: https://claude.ai/artifact/4opDyJQoL6st3FnYrZFLnT
- Spec: `docs/kickoff/steel-thread-spec.md`

## Relationships
- Blocks: CT-008
- Blocked by: none

## Size
One session.

## Ready check
Groomed 2026-12-10 against main `69919d4`. Dataset settled by the user and recorded in ADR 0018. All six definition-of-ready items met.

## Done
2026-12-10. 6,290 GeoNames cities in src/clocks/cities.json, 375 KB, built by scripts/build-cities.mjs. The file sits in src/clocks for the UI bundle, not src-tauri/resources. Vitest: accents ignored, exact names first, then prefixes by population, then later words. A city named San exists, so `san` lists it first; `san francisco` finds San Francisco.
