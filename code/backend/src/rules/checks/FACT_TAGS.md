# Fact tags: the vocabulary between analysis (P3) and rules (P2)

The rules read P3's `EvidenceSet.facts`. A shared `Fact` says *where* (file, lines, verified quote)
and a coarse `kind`; **tags say what the fact proves**. Add them as `tags: string[]` on each fact
(the rules lane reads it through `TaggedFact` in `rules/types.ts`; proposing `tags?: string[]` on
the shared `Fact` type is a small additive change to agree in team chat).

Rules:
- A fact counts only if `verified === true` and it has a quote (re-read from disk, hash + range match).
- Tag only what the code shows. If you can't tell, emit no tag; unknown stays unknown.
- Never derive a tag from a class, method or file *name* alone: read the body (e.g. a policy must
  be seen to throw/deny before `authz:fail-closed`).
- A fact may carry several tags.

The catalogue itself is `backend/config/rules.json`; `test/rules/checks.test.ts` fails if a tag
used there is missing from this file.

## Cross-rule tags

| Tag | Put it on | Effect |
|---|---|---|
| `binds:flagged` | the control/exclusion fact, when it is shown to act on the exact flagged operation (same method, same resource id) | E = 1 for the rule it supports |
| `exclusion:no-route-needed` | an exclusion fact whose proof doesn't need routes (constant-false branch, artifact exclusion) | exclusion coverage P = 1 with no paths |
| `assumption:<id>` | any fact that establishes a rule assumption (ids below) | D = 1 once all of a rule's assumptions are established |
| `contradiction:unresolved` | a fact that conflicts with another about the same feasible production path and can't be reconciled | FP capped at 45, class forced to manual review |
| `bypass:verified` | a verified concrete route around the control | FP capped at 20 |
| `defect:reachable-unprotected` | positive evidence that the flagged operation is reachable with no effective control | required for `LIKELY_VALID_DEFECT` (also inferred from a verified `CONTROL_MISSING` fact plus a complete unguarded path) |

Premise tags (rule applies only when present):

| Tag | Rule |
|---|---|
| `premise:version-specific` | R12: the finding's premise depends on a library version |
| `premise:conditional-config` | R13: behaviour depends on a configuration selector (`@ConditionalOnProperty`, profiles) |

## Per-rule tags

| Rule | Required (all must be verified) | Disqualifiers (any refutes) | Assumption ids |
|---|---|---|---|
| R01 dead code | `dead:constant-false-branch` or `dead:no-entry-route` (kind `DEAD_CODE`); `graph:closed` | `dead:reachable-caller` | `no-dynamic-entry` |
| R02 test-only | `test:source-set` (kind `TEST_ONLY`); `test:excluded-from-artifact` | `packaging:includes-flagged` | `inspected-build-deployed` |
| R03 SQL (89) | `sql:bound-parameter` or `sql:finite-mapping`; `sql:fragments-constant` | `sql:raw-dynamic-value`, `sql:unknown-identifier-source` | `each-placeholder-tracked` |
| R04 path (22) | `path:canonicalized`; `path:base-constrained`; `path:check-before-open` | `path:check-before-resolution`, `path:alternate-unchecked-read` | `filesystem-links` |
| R05 HTML (79) | `html:encoded-for-context`; `html:all-dynamic-values-covered` | `html:raw-field`, `html:wrong-context`, `html:opaque-policy` | `persisted-content-counts` |
| R06 redirect (601) | `redirect:parsed-destination`; `redirect:exact-host-or-local` | `redirect:prefix-check`, `redirect:unchecked-fallback` | `normalization-resolved` |
| R07 upload (434) | `upload:content-signature`; `upload:generated-name`; `upload:outside-served-roots` | `upload:original-name-used`, `upload:served-publicly` | `web-mapping-known` |
| R08 logging (532) | `log:masks-all-sensitive`; `log:rendering-path-verified` | `log:raw-getter`, `log:alternate-encoder` | `logger-representation` |
| R09 secret (798) | `secret:setter-traced`; `secret:external-binding` | `secret:literal-reaches-setter` | `binding-selected` |
| R10 authorization (862, 285) | `authz:dominating-check` (kind `CONTROL_PRESENT`); `authz:fail-closed`; `authz:binds-subject`; `authz:binds-resource` | `authz:bypass`, `authz:identifier-mismatch`, `authz:mutable-ownership` | `dispatch-resolved` |
| R11 authentication (306) | `authn:registered` (kind `CONTROL_PRESENT`); `authn:route-verb-match`; `authn:rejects-before-handler` | `authn:permissive-chain`, `authn:unmatched-route`, `authn:continues-after-failure` | `ordering-activation-known` |
| R12 dependency | `dep:manifest-complete`; `dep:excludes-affected` | `dep:affected-transitive`, `dep:bundled-copy` | `advisory-range` |
| R13 deployment config | `config:selector-verified` (kind `CONFIG`); `config:protective-active`; `config:permissive-ruled-out` | `config:conflicting-setting`, `config:fallback`, `config:override` | `config-precedence` |

Assumption tags are written `assumption:<id>`, e.g. `assumption:no-dynamic-entry`,
`assumption:inspected-build-deployed`, `assumption:each-placeholder-tracked`,
`assumption:filesystem-links`, `assumption:persisted-content-counts`,
`assumption:normalization-resolved`, `assumption:web-mapping-known`,
`assumption:logger-representation`, `assumption:binding-selected`,
`assumption:dispatch-resolved`, `assumption:ordering-activation-known`,
`assumption:advisory-range`, `assumption:config-precedence`.

## Paths (`AnalysisResult.paths`)

- `flow` rules (R03–R08, R10, R11): every path with `reachesFlagged` (plus every incomplete path,
  an unknown frontier) must list a supporting control in `controlFactIds`; P = protected / total.
- `exclusion` rules (R01, R02): complete paths must **not** reach the flagged code; P = excluded / total.
- `none` (R09, R12, R13): artifact-level; P = share of required predicates verified.

## Missing info

Set `critical: true` on a `MissingInfo` entry when the gap blocks a rule predicate (e.g. the
sanitiser implementation, the value of a selecting property). Each distinct critical gap costs
the reference score 5 points (cap 15). An irrelevant unresolved import gets no flag and no penalty.

## Provenance

`EvidenceSet.provenance` items are read by name: `version`, `branch`, `commit`,
`deploymentProfile`, `inventory`, `scannerLocation` (+ `repository`, which the shared union
doesn't list yet, so it counts as NOT_PROVIDED). Anything not reported is NOT_PROVIDED.
