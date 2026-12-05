# rules/: deterministic checks

**Owner:** P2. Step 3: decide algorithmically, from facts alone, whether a finding is a false positive, a real vulnerability, or can't be decided.

```ts
import { decide } from "./rules";
const decision = decide({ finding, evidence, analysis }); // Decision (shared/src/index.ts)
```

| Path | What it does |
|---|---|
| `checks/engine.ts` | Evaluates one rule from `config/rules.json` against the facts: each required predicate is VERIFIED / UNVERIFIED_QUOTE / ABSENT, disqualifiers refute, and the rule's factors S (predicates), P (path coverage, unknown frontiers uncovered), E (bound to the flagged operation), D (assumptions) are computed. State: MATCHED / UNKNOWN / CONTRADICTED / NOT_MATCHED / NOT_APPLICABLE. Also collects adverse signals across all rules (unresolved contradiction, verified bypass, reachable-unprotected). |
| `checks/index.ts` | `runChecks()` over R01–R13; `strongestCandidate()` = highest 40S+30P+20E+10D among non-refuted candidates, tie by rule ID (never pools two explanations). |
| `checks/FACT_TAGS.md` | **For P3**: the tags a fact carries to say what it proves. |
| `scoring/fp.ts` | FP confidence = strongest candidate's 40S+30P+20E+10D − provenance (2 per not-provided, cap 8; 5 per contradicted, cap 15); caps 45 (unresolved contradiction) and 20 (verified bypass); clamp, floor. |
| `scoring/reference.ts` | Reference = 30Q+20L+20C+15A+15V − missing PDF fields (1 each, cap 8) − critical missing artifacts (5 each, cap 15) − failed probe (10). |
| `scoring/classify.ts` | Ordered gate: contradiction → manual; FP ≥ 80 ∧ ref ≥ 75 ∧ fully verified ∧ no bypass → likely FP; FP ≤ 30 ∧ ref ≥ 60 ∧ positive reachable-unprotected evidence → likely valid; else manual, with reasons. |
| `config.ts` | Loads `../../config/*.json`, computes the config hash. |
| `types.ts` | Lane-local extensions of the shared types (`TaggedFact`, `CheckOutcome`, …). Nothing in `shared/` was changed. |

- **Input:** `CheckInput { finding, evidence: EvidenceSet, analysis: AnalysisResult }` from P1/P3.
- **Output:** `Decision`; `ruleResults` are `CheckOutcome`s (a superset of `RuleResult`, with predicates, factors and notes for the UI).
- Same facts + same config always give the same result. No model involved. Tests: `code/test/rules/`.

## Open items for the team

1. **Fact tags.** P3 attaches `tags` to facts (see `checks/FACT_TAGS.md`). Proposed additive shared change: `tags?: string[]` on `Fact`.
2. **Critical missing info.** Proposed additive shared change: `critical?: boolean` on `MissingInfo`.
3. **Provenance.** plan/02 counts seven items including repository identity; the shared `ProvenanceItem` union has six (no `repository`), so it is always NOT_PROVIDED (−2, within the cap of 8).
