# Ops Queue

A small request triage and assignment app built with Next.js, TypeScript and SQLite.

![Queue](docs/queue.png)

## Setup

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
```

The database is created and seeded from `data/seed.json` on first run, at `data/ops-queue.db`.
To reset it, stop the server and run `rm -f data/*.db*`.

## Checks

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/agents` | List agents |
| GET | `/api/requests` | List requests with assignment or unassigned reason |
| POST | `/api/requests` | Create a request: `title`, `priority`, `skill`, `effortPoints` (201, or 400 on bad input) |
| POST | `/api/assignments/run` | Run assignment; returns `assignedCount` and `unassigned` |

## Design Notes

**Data model.** `agents` (skills stored as JSON) and `requests`. A request holds either an
`assigned_agent_id`, an `unassigned_reason`, or neither (not run yet). Database constraints
enforce valid values. Remaining capacity is calculated from assigned requests, not stored,
so it cannot drift.

**Algorithm.** `planAssignments` is a pure function. It subtracts existing assignments from
capacity, sorts unassigned requests by priority, creation time and ID, then gives each one to
the skilled agent with the most remaining capacity (ties go to the lowest ID). The run happens
in one transaction and never updates an assigned request, so reruns are safe.

**Assumptions.**
- Assigned effort is never released, as there is no "completed" state.
- Unassigned requests are re-evaluated on every run.
- `assignedCount` counts only assignments made in that run.
- Titles are trimmed, and unknown fields such as `id` are rejected.
- IDs are compared as text.

**With more time.** Show each agent's remaining capacity in the UI, to explain `no_capacity` at a glance.

## Status

Incomplete items: none.
Time spent: 4h

## AI Usage Declaration

I did not use any AI tools or AI coding assistants. I only referred to standard documentation.