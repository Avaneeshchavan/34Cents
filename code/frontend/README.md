# frontend/: Next.js UI

**Owner:** P5. Step 12: the dashboard for the security reviewer.

- Pages to build: **Findings Dashboard** and **Investigation Walkthrough** (data package `01_challenge/Problem_Statement.md` §4), plus the PDF's upload / context / progress / score-panel views.
- Call the backend through `/api/*`; `next.config.ts` forwards those requests to the backend (`BACKEND_URL`, default `http://127.0.0.1:4000`).
- Import types from `@uc07/shared`.
- This is Next.js 16: read `AGENTS.md` in this folder before writing code.

Run from `code/`: `npm run dev` (frontend only: `npm -w frontend run dev`).
