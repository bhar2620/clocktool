# 0007. World clock cities: bundled offline list

Status: Accepted
Date: 2026-12-10

## Context
Users add world clocks by city.

## Options
- Bundled city to IANA zone list with type-ahead search
- Raw IANA zone list
- Online geocoding API

## Decision
A bundled JSON list of a few thousand cities, each mapped to an IANA zone.

## Why
Works offline with no API key, and is friendlier than zone names. An online API covers every town but needs a key and network.
