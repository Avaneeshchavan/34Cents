# rules/: step 3 and scoring

Deterministic decisions from facts. The same facts and the same config always give the same output.

## Rules
- The rule catalogue (R01–R13, seven families: dead code, test-only, sanitized input, externalized secret, upstream authorization, dependency/version, deployment config) is **data** in `code/config/rules.yaml`. The spec is in `plan/02_RULES_AND_SCORING.md`.
- The code here evaluates each rule against the finding's facts and returns:
  `{ ruleId, state, supports[factIds], contradicts[factIds], assumptions, missing }`
- Every rule result cites fact IDs, so the UI and the report can show the exact code behind it.

## Scores and recommendation
- **FP confidence** 0–100 and **reference score** 0–100, each with a per-factor breakdown. Weights are in `code/config/scores.yaml`.
- Classify with thresholds from config: likely false positive / needs manual review / likely valid. The data package calls these `LIKELY_FALSE_POSITIVE` / `NEEDS_MORE_EVIDENCE` / `LIKELY_VALID_DEFECT`.
- High FP confidence with a low reference score **stays in manual review** (PDF requirement 8).
- Unverified branch, commit, version, profile or location lowers confidence (PDF requirement 9).
- Findings that land in manual review, or that have contradictions, form the **grey zone** that `../llm/` looks at.

## Counterfactual probe
Remove a guard in an in-memory copy, re-run, and check that the result flips. The files on disk are never changed.

## Plan files that live here
`Rules.java` (T07, T08), `Score.java` (T07), `Slice.java` (T07: end-to-end runner), `Probe.java` (T12)
