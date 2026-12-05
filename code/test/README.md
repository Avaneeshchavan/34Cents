# test/: offline tests

Run with `npm test` from `code/`. The organisers run tests in Docker **with no internet**, so stub the LLM and anything else external.

One folder per lane, each owned by that lane: `ingest/`, `api/` (P1), `rules/` (P2), `analysis/` (P3), `llm/` (P4), `evaluation/` (unassigned). Name test files `*.test.ts`.
