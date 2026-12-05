# code/: UC07 False Positive Investigator

npm workspaces: `backend/` (Node + TypeScript + Fastify), `frontend/` (Next.js), `shared/` (types both use). Tests are in `test/` (organiser requirement).

## Who owns what

| Person | Lane | Folders |
|---|---|---|
| P1 | Ingestion, plus API / review / report | `backend/src/ingest/`, `backend/src/api/`, `backend/src/server.ts`, `test/ingest/`, `test/api/` |
| P2 | Deterministic checks (step 3): is it a false positive or a real vulnerability? | `backend/src/rules/`, `backend/config/`, `test/rules/` |
| P3 | Knowledge graph, data flow, dependencies, boundaries, facts (steps 2, 4–7) | `backend/src/analysis/`, `test/analysis/` |
| unassigned | Evaluation on the labelled cases | `backend/src/evaluation/`, `test/evaluation/` |
| P4 | LLM grey zone (steps 8–11) | `backend/src/llm/`, `test/llm/` |
| P5 | Frontend (step 12) | `frontend/` |
| All | Shared types, demo (step 13) | `shared/` (post in chat before editing), `artifacts/demo/` |

Each backend folder has a README with its steps and what it should output.

## Pipeline

```
ingest (P1) → analysis (P3: graph → dataflow → dependencies → boundaries → evidence) → rules (P2) → llm (P4, grey zone only)
                                                                    ↓
                                     api (P1) ⇄ frontend (P5): dashboard, walkthrough, review, report
```

## Run

```bash
cd code
npm install
npm run dev     # backend on 127.0.0.1:4000, frontend on http://localhost:3000 (proxies /api/*)
npm test        # vitest, offline
```
