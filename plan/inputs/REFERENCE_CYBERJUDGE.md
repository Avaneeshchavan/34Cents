# REFERENCE: CyberJudge (another team's similar project). Facts verified by reading the repo snapshot and Devpost page. Ideas only; never copy code.

Source: github.com/boggavarapu-hansika/CyberJudge (main, single-commit-date snapshot, 2026-09-01) and its Devpost page. No LICENSE file in the repo => all rights reserved by default => we do NOT copy code or text; we reuse ideas only. In our deck/README never name or disparage them; call the comparison "severity-only baseline".
Devpost reports NO accuracy/precision/FP-reduction numbers. We have not run their app.

## What they built (verified in code)
- Pipeline: target -> Bandit/Semgrep scan (scanners/*.py) -> normalise (models/finding.py) -> dedupe (analyzer/deduplicator.py) -> attach evidence (analyzer/evidence.py) -> AI verdict (ai/analysis_engine.py) -> prioritise (analyzer/prioritizer.py) -> report (reports/*.py) -> dashboard.
- Backend: Python FastAPI, endpoints /api/health, /api/scan (async), /api/findings, /api/findings/{id}, /api/report (api/server.py, 336 lines). Total backend+frontend lib code is small (~2,000 lines), so it is a shallow-but-polished build.
- Frontend: Next.js + React + TypeScript + Tailwind "security-operations HUD": scan-pipeline stage tracker (7 named stages), engine-status panel, threat-severity summary, posture gauge, event log, findings table, finding detail with AI reasoning, security report view.
- AI layer: OpenRouter free model with JSON-only prompt; SecretRedactor regex scrubs API keys/passwords/tokens/AWS keys/private keys BEFORE any LLM call (ai/redactor.py); automatic LOCAL FALLBACK provider if the LLM fails (ai/fallback_provider.py).
- Verdicts: CONFIRMED / FALSE POSITIVE / NEEDS REVIEW (+LIKELY, DUPLICATE in types). Per finding: AI severity, confidence, reason, impact, recommendation.
- Tests: ~24 unit-test files (pipeline, redactor, providers, dedupe, prioritiser, report).

## Weaknesses relative to OUR rubric (verified; this is where we win)
W1. analyzer/validator.py returns CONFIRMED for any HIGH scanner severity (severity treated as validity; the FAQ explicitly warns against this).
W2. Local fallback is keyword matching ("shell=true", "md5"+"password") with hard-coded confidences 0.98 / 0.97 / 0.50 (uncalibrated, not reproducible reasoning).
W3. Evidence = flagged line +/- 2 lines only (analyzer/evidence.py). No call graph, no related files, no config, no callers => cannot see service-layer controls, filters, validators (the main source of real false positives).
W4. Risk score = scanner severity weight + 2 if any evidence exists (analyzer/prioritizer.py): circular, not an explainable score.
W5. The LLM is the judge (prompt asks "is it genuinely exploitable?"); verdict depends on a free hosted model; no verification that cited facts exist.
W6. No human review workflow, no accept/override/notes, no audit trail, no exportable evidence package, no thresholds/gating, no contradiction handling.
W7. No evaluation: no labelled set, no precision/recall, no calibration. Frontend ships hand-written mock data (frontend/lib/mock-data.ts). Demo target is a ~10-line Python file.
W8. Python/Bandit only; our data is Java and rubric wants inventory context, rule catalogue, dual scores.

## What to ADOPT as ideas (cheap, high UX/safety value)
AD1. Visible pipeline-stage progress with named stages (maps to our required "analysis progress" view). Our stages should be ours: INGEST, ENRICH, LOCATE, TRACE, RULES, SCORE, COUNTERFACTUAL, READY FOR REVIEW.
AD2. Event log + summary tiles + a gauge-style headline. Replace "posture score" with MEASURED metrics from our evaluation (e.g. triage workload removed at fixed recall of real defects). Never show a headline number we cannot reproduce.
AD3. Redact-before-LLM step (secret patterns scrubbed before any model call) and a provider interface with a local path. Ours is inverted: deterministic local engine is primary; an LLM is optional narrative-only. Redaction still shown in the responsible-AI note.
AD4. Duplicate clustering. The PDF says our dump contains duplicates, so a duplicate-finding cluster step is required; theirs is keyword-bucket based (analyzer/deduplicator.py), ours should key on normalised (file, CWE, line proximity, sink) and show the cluster to the reviewer.
AD5. Normalised Finding model shared by scanners (adapter pattern), useful for accepting both the ZIP finding JSON and the PDF CSV/JSON shape.
AD6. UI toolchain caution: Next.js needs node install/build; our requirement is one-command offline run. Prefer a no-build UI (server-rendered templates or a static SPA with vendored libs) unless Astra justifies otherwise with hours estimated.

## Positioning (what judges should see side by side)
Their approach: "scanner -> LLM opinion -> dashboard". Ours: "deterministic evidence engine -> verified citations -> two reproducible scores -> counterfactual proof -> human decision -> audit + evidence package -> measured evaluation vs a severity-only baseline".
Evaluation add-on: implement the severity-only baseline (HIGH/CRITICAL => valid) and a keyword baseline INSIDE our evaluation harness so the evaluation report shows our lift over them on the same labelled variants; this gives the deck's "accuracy / quality" slide a baseline, sample size and method.
