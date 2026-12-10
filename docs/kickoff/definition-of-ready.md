# Statuses and definition of ready

## Statuses
Backlog, Ready, In Progress, In Review, Done. A new ticket always starts in Backlog. It moves to Ready only when every item below holds.

## A ticket is Ready when it has
1. A concrete user story that an end-to-end test can fully exercise.
2. Requirements and acceptance criteria that must be met for it to count as done.
3. A link or screenshot of the prototype or mockup that informed it.
4. The main branch commit hash and the date it was groomed, recorded as the baseline for its research.
5. Blocking and blocked-by relationships set, or a note that there are none.
6. A size small enough for one focused session; otherwise split it.

## Staleness check when work starts
Compare the commits on main between the groomed commit and now. If files the ticket relies on changed or moved, re-evaluate the ticket and update the baseline commit before starting.

## A project is defined when it has
1. The high-level goal.
2. Why it matters.
3. Where it falls in the sequence relative to other projects.
4. Milestones, with tickets attached to them.
