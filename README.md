# UC07 False Positive Investigator: Team 34Cents (T34)

Evidence-backed triage of security-scanner findings: for each finding the tool traces the relevant code,
applies an explainable false-positive rule catalogue, computes two reproducible scores and recommends
**likely false positive**, **likely valid** or **needs manual review**. A human reviewer always makes the
final decision; nothing is closed automatically.

## Table of Contents
- [Problem](#problem)
- [Solution](#solution)
- [Architecture](#architecture)
- [How to run](#how-to-run)
- [Tech stack](#tech-stack)
- [Security](#security)
- [Team](#team)

## Problem
Static scanners flag code that *looks* vulnerable. Many findings are false positives because the protecting
control lives elsewhere: a service-layer authorization policy, a validator in a helper class, an HTML
encoder in a mapper, a servlet filter registered in a config class. Engineers re-investigate each finding
by hand, inconsistently, and the evidence behind a closure is rarely captured. The use case
([`USE_CASE.md`](USE_CASE.md), [`docs/Use case/`](docs/Use%20case/)) asks for an investigator that is fast,
explainable and reproducible, and that never makes the final call itself.

## Solution
For security reviewers triaging scanner output. Core flow:

1. **Upload** a vulnerability dump (finding JSON, JSON array, ZIP of JSON/CSV, or PDF-style CSV), optionally
   with application-inventory context, and select the code snapshot.
2. **Analyze**: the code is parsed into a call graph; routes from entry points (controllers, filters, Spring
   beans) to the flagged lines are traced; guards are checked for running *before* the sink, stopping on
   failure and covering *every* path. Results become **facts**: exact file + line quotes re-read from disk
   and hash-verified.
3. **Rules + scores** (deterministic, no model): 13 rules (R01–R13) covering dead code, test-only code,
   sanitized input (SQL, path, HTML, redirect, upload, logging), externalized secrets, upstream
   authorization/authentication, dependency/version and deployment configuration.
   - **FP confidence** = 40·S + 30·P + 20·E + 10·D for the strongest non-refuted rule (predicates verified,
     paths protected, bound to the flagged operation, assumptions established) minus provenance penalties.
   - **Reference score** = 30·Q + 20·L + 20·C + 15·A + 15·V (verified quotes, exact location, traced routes,
     artifact roles, provenance) minus penalties for missing inputs and decision-critical gaps.
   - An ordered gate classifies; high FP with weak evidence stays in manual review.
4. **Grey zone only**: an LLM writes reviewer notes (why it is undecided, what to inspect next), each note
   citing verified fact IDs. It never changes facts, scores or the recommendation; secrets are redacted
   first; without a model, deterministic template notes are used.
5. **Review**: the analyst accepts, overrides (with a note) or asks for further review; decisions are
   appended to an audit trail and an evidence package can be exported.

Rule catalogue and weights: [`code/backend/config/`](code/backend/config/) · specification:
[`plan/02_RULES_AND_SCORING.md`](plan/02_RULES_AND_SCORING.md) · fact vocabulary:
[`code/backend/src/rules/checks/FACT_TAGS.md`](code/backend/src/rules/checks/FACT_TAGS.md).

## Architecture
![Architecture](artifacts/arch/architecture.png)

Inputs are normalised and enriched by **ingest** (P1) into a `CaseBundle`. **Analysis** (P3) builds the call
graph, backward data flow and guard/dominance checks, and emits an `EvidenceSet` of tagged, verified facts
plus the entry-to-sink paths. The **rules engine** (P2) evaluates R01–R13 against those facts and produces
a `Decision` with both score breakdowns and the config hash. Only for grey-zone decisions, the **LLM stage**
(P4) adds cited reviewer notes. The **API** (P1, Fastify) orchestrates the stages and stores review
decisions; the **frontend** (P5, Next.js) shows the dashboard, the investigation walkthrough, the score
waterfall and the review controls. Stage contracts are in [`code/shared/src/index.ts`](code/shared/src/index.ts).

## How to run
```bash
# Clone
git clone https://github.com/ewfx/codeiton26-uc07-t34.git
cd codeiton26-uc07-t34

# Docker (expected path): API on :4000, UI on :3000
docker build -t uc07 .
docker run --rm -p 3000:3000 -p 4000:4000 uc07
curl http://localhost:4000/api/health          # {"ok":true}

# Tests inside the image, with no network
docker run --rm --network=none uc07 npm test

# Or locally (Node 22)
cd code
npm ci
npm test            # vitest, offline
npm run typecheck
npm run dev         # backend 127.0.0.1:4000, frontend http://localhost:3000
```
Optional LLM notes: copy `.env.example` to `.env` (never committed) and set `LLM_PROVIDER=http`,
`LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` for any OpenAI-compatible endpoint. With the default
`LLM_PROVIDER=off` everything works without a model or network.

Supplied data is read in place from `docs/Data and FAQs/` (never modified); team-made fixtures live in
[`data/team/`](data/team/).

## Tech stack
- **Frontend:** Next.js 16, React 19, Tailwind CSS 4
- **Backend:** Node 22, TypeScript, Fastify 5 (npm workspaces: `backend`, `frontend`, `shared`)
- **Database:** none; local files and in-process state (single reviewer session)
- **Other:** vitest (offline tests); optional OpenAI-compatible LLM for grey-zone notes only (demo: Groq
  `openai/gpt-oss-120b`), with deterministic template fallback; Docker

## Security
- **Secrets:** only in a local `.env` (git- and docker-ignored); `.env.example` lists names with empty values.
  No key is needed to build, test or run.
- **Data:** synthetic only; no production, customer or employee data. Scanned code is read, never executed,
  and repository URLs are never fetched.
- **Model use:** off by default; when on, it sees only verified facts with credential-like values redacted;
  notes without valid citations or that try to decide the finding are dropped; it cannot change scores or
  the recommendation.
- **Human control:** no autonomous closure; machine outcome is preserved and reviewer decisions are appended
  with note and actor.
- **Reproducibility:** same facts + same config → same scores; each score carries the config hash.

## Team
Team and members are in [`submission.yaml`](submission.yaml).
- [Gautam Bhattacharya](https://github.com/gautamb1412): deterministic rules engine and FP/reference scoring (P2); LLM grey-zone notes (P4)
- [Avaneesh Chavan](https://github.com/Avaneeshchavan): _role to fill in_
- [Umang Goel](https://github.com/UmangGoel10): _role to fill in_
- [Nainika Chelikani](https://github.com/nainikachelikani): _role to fill in_
- [Telaprolu Amrutha Hasini](https://github.com/AmruthaHasini-KLU): _role to fill in_
