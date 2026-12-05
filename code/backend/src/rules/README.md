# rules/: deterministic checks

**Owner:** P2. Step 3: decide algorithmically, from facts alone, whether a finding is a false positive, a real vulnerability, or can't be decided.

| Folder | What goes in it |
|---|---|
| `checks/` | One check per rule family / CWE. Each one reads P3's facts and says MATCHED / NOT_MATCHED / CONTRADICTED / UNKNOWN, citing the fact IDs it used. Families: dead code, test-only, sanitized input (SQL, path, HTML, redirect, upload, logging), externalized secret, upstream authorization/authentication, dependency/version, deployment config. |
| `scoring/` | FP-confidence (0–100) and reference score (0–100) with per-factor breakdowns, then the class: `LIKELY_FALSE_POSITIVE` / `NEEDS_MORE_EVIDENCE` / `LIKELY_VALID_DEFECT`. High FP confidence with a low reference score stays in review. |
| `../../config/` | Rule catalogue and weights as data (`rules.yaml`, `scores.yaml`), so thresholds change without code changes. |

- **Input:** `EvidenceSet` from `analysis/evidence/` (P3). Until that exists, write checks against small hand-made fact fixtures in `test/rules/`.
- **Output:** `Decision` (types in `shared/src/index.ts`).
- **Spec:** `plan/02_RULES_AND_SCORING.md` (rules R01–R13, factors, thresholds).
- Same facts + same config must always give the same result. No model involved.
