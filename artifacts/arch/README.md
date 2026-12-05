# Architecture

![UC07 architecture](architecture.png)

- `architecture.png`: one-page diagram (also used in the README and deck)
- `architecture.svg`: same diagram, vector source

Stages and owners: inputs → **ingest + enrichment** (P1) → **repository analysis** (P3: AST + call graph,
backward taint across methods, guard + dominance, boundaries and dependencies, verified tagged facts)
→ **rules engine + scoring** (P2: R01–R13, FP confidence 40S+30P+20E+10D, reference 30Q+20L+20C+15A+15V,
ordered gate) → **LLM grey-zone notes** (P4, advisory only, cited, template fallback) → **API, review and
evidence package** (P1) ⇄ **frontend** (P5). Guardrails: human decides, deterministic scores with a config
hash, evidence-only (no name-based shortcuts), offline and synthetic data only.

Contracts between stages: `code/shared/src/index.ts`. Scoring spec: `plan/02_RULES_AND_SCORING.md`.
