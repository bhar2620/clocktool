---
name: ticket-grooming
description: Use when going through ungroomed local markdown backlog tickets for ClockTool to get them ready to work on.
---

# Ticket grooming

1. List every ticket in Backlog, oldest first, skipping any that are blocked by a ticket not yet Done.
2. For each ticket, fill the gaps against `docs/kickoff/definition-of-ready.md`: sharpen the user story, write acceptance criteria an end-to-end test can check, attach the mockup link, set blocking relationships.
3. Ask the user with AskUserQuestion wherever a requirement is a product decision rather than a fact you can look up. Batch up to four questions per call.
4. Record the current main commit hash and today's date on the ticket as its groomed baseline.
5. Run the ticket-ready-check skill on it. Move it to Ready only if that passes.
6. Report what moved to Ready and what still needs the user.

Tracker access: Tickets are markdown files in `docs/backlog/tickets/`, one per ticket, named `ct-NNN-kebab-title.md` with ids CT-001 upward. Each starts with frontmatter: `id`, `title`, `status` (Backlog, Ready, In Progress, In Review, Done), `milestone`, `blocks`, `blocked_by`, `groomed_commit`, `groomed_date`. The project definition (goal, why, sequence, milestones) is `docs/backlog/project.md`. `docs/backlog/README.md` is the board: one table row per ticket with id, title, status, milestone, blocks and blocked by. Change a ticket's status in its frontmatter and in the board row in the same edit. Never delete a ticket file without asking.
