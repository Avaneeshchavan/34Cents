# Offline investigator

**Deployment decision.** Run from the repo with a full JDK 21 (not a JRE: jdk.compiler is required) on PATH, verified by `java -version` at H0 on every demo laptop. Small pinned dependency jars are vendored under lib/ (each file under 25 MB, hashes and licences recorded). One command: `java -jar investigator.jar`. An optional offline kit zip containing a platform JDK is built as a release artifact outside git and never committed (the data README sets a 25 MB per-file limit). [v1.1 change: v1 bundled a JDK per platform in the kit; too heavy for the repo and a schedule risk on T01.] Bind loopback, open the printed URL. Local files only, single reviewer process. No DB or model. [GK] OpenJDK (GPLv2 with Classpath Exception; verify distribution notices), JDK HTTP server, compiler tree/source-position APIs and hashing reduce packaging. Jackson for JSON/CSV (Apache-2.0 [VERIFY] including modules), SnakeYAML Engine for schema-validated config (Apache-2.0 [VERIFY]); vendor pinned jars and transitive licences. Plain HTML/CSS/JS served as resources; use the browser's print dialog. Build tool: JDK jar/javac via a team-authored Java source launcher. No runtime dependency resolution.

**Parsing decision.** [GK] Parse Java syntax with JavacTask.parse, Trees and SourcePositions [VERIFY on kit JDK], without annotation processing, compilation or dependency resolution. Trees preserve nested calls, branches, literals and ranges across renaming/reformatting. Resolve receiver/arity and local types against a per-snapshot index. Follow simple assignments, returns and fail-closed guards. Ambiguous overloads, callbacks, dispatch, parse errors and exhausted traversal budgets produce unknown edges, never proof of unreachability.

```text
ZIP JSON or PDF CSV/JSON -> normalize -> inventory join -> local snapshot selector
        |                     |               |                    |
        +---------------------+---------------+-> code index / call graph
                                                      -> detectors -> YAML rules
                                                      -> verified ledger -> dual scores -> duplicate clusters
local overlay -> counterfactual probe -> same engine -> reference adjustment
UI <-> loopback API <-> findings/progress+events -> analyst review -> append audit
                              |                      -> report export / print
Forge + independent labels + severity-only/keyword baselines -> evaluation harness -> dashboard / evaluation report
optional narrative provider (OFF by default; redactor first; template fallback; may cite only ledger-verified quotes; never changes a score or class)
```

| Folder | Ownership |
|---|---|
| data/ | Read-only supplied snapshots, separate team/ fixtures and inventory |
| config/ | Schema-checked rules, thresholds, weights |
| engine/ | Normalization, resolution, evidence, decisions |
| api/ | Local jobs, reviewer actions, report serialization |
| ui/ | Upload, context, repo, progress, dashboard, workbench |
| forge/ | Isolated variants and evaluation |
| tests/ | Offline acceptance runner and fixtures |
| docs/ | Submission, setup, safety, demo |
| plan/ | Build specifications |

**Wire contracts.** Proposed field names below. Null means “not provided”; retain raw inputs, distinguish declared from verified.
```yaml
Finding: {id, appId, componentId, scanType, cwe, title, severity, scannerConfidence, description, file, lines, affectedVersion, remediation, scannerRule, repository, url, branch, commit, snapshot, clusterId, raw}
InventoryRecord: {appId, repository, type, exposure, zone, stack, auth, classification, upstream, downstream, snapshotMapping, synthetic}
EvidenceItem: {id, file, firstLine, lastLine, quote, role, verified, snapshotHash}
RuleResult: {ruleId, state, supports, contradicts, assumptions, missing, paths, historyRelation}
ScoreBreakdown: {score, factors, penalties, cap, configHash}
Disposition: {findingId, fpBreakdown, referenceBreakdown, class, nextAction, runStamp}
ReviewDecision: {findingId, runStamp, revision, action, reviewerClass, note, actor, time}
AuditEvent: {sequence, reviewDecision, previousHash, hash}
RunEvent: {runId, stage, time, findingId, message}
ProvenanceItem: {name, state: VERIFIED|NOT_PROVIDED|CONTRADICTED, basis}
ReportManifest: {finding, context, inspectedArtifacts, evidence, results, disposition, decisions, assumptions, nextAction, engineVersion, inputHashes, configHash, exportHashes}
```
Normalize ZIP fields per BRIEF §5; PDF shape per §3.1 accepts arrays/rows including Low severity. Join ZIP repository_name or PDF app ID uniquely. Unknown or conflicting keys remain unresolved. Display quoted text only after matching inclusive disk lines. Treat repo URLs as inert strings. Select an allowlisted local sample root, reject escaping paths/symlinks. Snapshot hashes establish content identity; upstream commit needs independent mapping.

| Method/path | Purpose |
|---|---|
| POST /imports | Validate rows, report row errors |
| GET /contexts/{id}, GET /snapshots | Inspect enrichment and selectable mappings |
| POST /runs | Start analysis for selection |
| GET /runs/{id} | Progress, errors, findings, aggregate counts |
| GET /runs/{id}/events | Named stage events for the progress view and event log |
| GET /findings/{id} | Workbench ledger and breakdowns |
| POST /findings/{id}/probe | Re-run isolated counterfactual |
| POST /findings/{id}/reviews | Append revision-checked decision |
| GET /findings/{id}/report | Versioned JSON manifest or printable HTML |
| GET /evaluation | Cohort-specific results |

Progress stages shown to the reviewer: INGEST, ENRICH, LOCATE, TRACE, RULES, SCORE, COUNTERFACTUAL, READY_FOR_REVIEW. Duplicate findings are clustered on normalized file, CWE, overlapping lines and sink; every member stays visible and needs its own decision.

NOT_STARTED → IN_PROGRESS → ANALYZED (machine result saved) → HUMAN_REVIEW_PENDING. Failure records reason and allows retry. ACCEPTED, REJECTED, EDITED record reviewer action; edits need explicit acceptance for approval. Preserve original class and every revision; a rerun creates a new pending review. No closure transition.
