---
name: ticket-ready-check
description: Use when deciding whether a local markdown backlog ticket for ClockTool is ready to work on, or before starting work on any ticket.
---

# Ticket ready check

Check the ticket against `docs/kickoff/definition-of-ready.md`, one item at a time. For each item report met or missing, with the evidence.

1. If any item is missing, leave the ticket in Backlog and list what is needed.
2. If the ticket has a groomed commit, run `git log --stat <groomed commit>..main` and check whether files it relies on changed or moved. If they did, re-evaluate the research and ask with AskUserQuestion before updating the ticket.
3. If every item is met and nothing is stale, move it to Ready, recording today's date and the current main commit.

Tracker access: Tickets are markdown files in `docs/backlog/tickets/`, one per ticket, named `ct-NNN-kebab-title.md` with ids CT-001 upward. Each starts with frontmatter: `id`, `title`, `status` (Backlog, Ready, In Progress, In Review, Done), `milestone`, `blocks`, `blocked_by`, `groomed_commit`, `groomed_date`. The project definition (goal, why, sequence, milestones) is `docs/backlog/project.md`. `docs/backlog/README.md` is the board: one table row per ticket with id, title, status, milestone, blocks and blocked by. Change a ticket's status in its frontmatter and in the board row in the same edit. Never delete a ticket file without asking.
