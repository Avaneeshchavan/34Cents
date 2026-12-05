# api/: HTTP API, reviewer decisions, evidence report

**Owner:** P1

- Routes the frontend calls, all under `/api` (Next.js proxies `/api/*` here). Route list: `plan/01_ARCHITECTURE.md`.
- Reviewer actions: Accept / Override / Needs further review, plus a note. Decisions are appended, never overwritten.
- Evidence report export (JSON + printable).
- No route ever closes a finding.
