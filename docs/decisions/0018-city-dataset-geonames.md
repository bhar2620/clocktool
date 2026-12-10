# 0018. City dataset: GeoNames, population 100,000 and above

Status: Accepted
Date: 2026-12-10

## Context
ADR 0007 bundles an offline city list for world clock search. It did not name the source, the size or the licence.

## Options
- GeoNames `cities15000`, filtered to population 100,000 and above: about 4,500 cities, under 1 MB
- GeoNames `cities15000` unfiltered: about 25,000 cities including small towns, 3 to 4 MB
- A hand-picked list of 500 major cities kept in the repo

## Decision
`scripts/build-cities.mjs` reads GeoNames `cities15000`, keeps population 100,000 and above, and writes name, ASCII name, country code, IANA zone and population to `src-tauri/resources/cities.json`.

## Why
Covers every city most people want while keeping the installer small. Every row carries an IANA zone, so no zone mapping is needed. GeoNames is CC BY 4.0: credit "City data from GeoNames, CC BY 4.0" in the About box and the README. A hand-picked list needs no credit but misses mid-size cities and must be maintained by hand.
