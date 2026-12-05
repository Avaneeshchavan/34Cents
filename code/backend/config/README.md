# config/: rules and weights

**Owner:** P2

- `rules.json`: rule catalogue R01–R13 (ID, family, CWEs, premise, path mode, required predicates, disqualifiers, assumptions, artifact roles, grounding).
- `scores.json`: FP-confidence and reference-score weights, provenance penalties and caps, reference penalties, class thresholds, display labels.

JSON rather than YAML so the engine needs no extra dependency and loads offline. Both files are hashed (`configHash` on every `ScoreBreakdown`): change a number here and every decision shows the new hash.

Spec: `plan/02_RULES_AND_SCORING.md` (v1.1). Tag vocabulary: `backend/src/rules/checks/FACT_TAGS.md`.
