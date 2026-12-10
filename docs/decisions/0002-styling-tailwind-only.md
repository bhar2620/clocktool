# 0002. Styling: Tailwind CSS only

Status: Accepted
Date: 2026-12-10

## Context
The app has a handful of screens in a restrained white design with a custom look.

## Options
- Tailwind only, hand-built components
- Tailwind with shadcn/ui
- Plain CSS modules

## Decision
Tailwind only, with a small hand-built component set.

## Why
A few screens do not justify a component kit, and shadcn/ui tends toward a generic look unless restyled. Plain CSS modules give control but more CSS to write and no shared scale.
