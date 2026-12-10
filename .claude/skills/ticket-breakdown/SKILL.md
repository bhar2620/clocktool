---
name: ticket-breakdown
description: Use when a spec, feature or body of work needs to be broken apart into local markdown backlog tickets for ClockTool.
---

# Ticket breakdown

1. Read the source: the spec, the relevant ADRs in `docs/decisions/` and the mockups linked in CLAUDE.md.
2. Split the work into tickets that each deliver one testable user story and fit one focused session.
3. For each ticket write: the user story, requirements, acceptance criteria, and a link or screenshot of the mockup it comes from.
4. Order them. Set blocking and blocked-by relationships between them.
5. Attach each ticket to its project and milestone.
6. Create every ticket in local markdown backlog with status Backlog. Never create one as Ready.
7. Report the tickets as a table with id, title, blocks and blocked by.

Tracker access: Tickets are markdown files in `docs/backlog/tickets/`, one per ticket, named `ct-NNN-kebab-title.md` with ids CT-001 upward. Each starts with frontmatter: `id`, `title`, `status` (Backlog, Ready, In Progress, In Review, Done), `milestone`, `blocks`, `blocked_by`, `groomed_commit`, `groomed_date`. The project definition (goal, why, sequence, milestones) is `docs/backlog/project.md`. `docs/backlog/README.md` is the board: one table row per ticket with id, title, status, milestone, blocks and blocked by. Change a ticket's status in its frontmatter and in the board row in the same edit. Never delete a ticket file without asking.
