# config/: rules and weights (step 3)

Versioned, schema-checked configuration. Changing behaviour means editing these files, not code, and the config hash is stamped on every result.

- `rules.yaml`: rule catalogue R01–R13. For each rule: ID, family, CWEs, required facts, disqualifying facts, assumptions.
- `scores.yaml`: FP-confidence factors and weights, reference-score factors and weights (each set sums to 100), missing-evidence and provenance penalties, class thresholds.

Spec: `plan/02_RULES_AND_SCORING.md`. Plan task: T03. Malformed weights must be rejected at load.
