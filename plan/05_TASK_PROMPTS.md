# Paste one paragraph per session

### T01

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, plan/04_BUILD_PLAN.md. Create Build.java, tests/Check.java and docs/kit.md. Vendor pinned dependency jars under lib/ with hashes and licences (no JDK or file over 25 MB in git). Require a full JDK 21 on PATH and fail with a clear message otherwise. Supply build/test/lint modes and a temporary loopback startup page until T09. Use documented kit contents; record unavailable dependencies. Scope ends at packaging and runner. Acceptance: offline java Build.java build, java Build.java lint and java -jar investigator.jar succeed on JDK 21 from PATH.

### T02

Read AGENTS.md, then ONLY these files: plan/inputs/BRIEF.md, plan/inputs/DATA_DIGEST.md, plan/01_ARCHITECTURE.md, plan/04_BUILD_PLAN.md. Create only data/team/ with inventory by repository/app, provenance and synthetic fixtures for dead code, test-only packaging, external property, dependency mismatch, profile gating, upstream guard and contradictory deployment. Name four demo inputs in README; document columns, generation and provenance. Include attested snapshot metadata for some fixtures and none for one ZIP-shaped fixture (no version, branch, commit or profile attestation), two duplicate finding rows, harmless tokens and complete PDF-format records. Acceptance: five planted patterns, four demo inputs, ZIP-shaped JSON, PDF CSV/JSON and Low severity documented.

### T03

Read AGENTS.md, then ONLY these files: plan/02_RULES_AND_SCORING.md, plan/inputs/BRIEF.md. Write only config/rules.yaml and config/scores.yaml. Encode stable predicates, evidence roles, disqualifiers, assumptions, contributions, caps, missing costs, probe penalty and ordered gates. Identify synthetic team authorship. Use the v1.1 provenance penalties (absent 2 capped 8, contradicted 5 capped 15) and fp_min 80 from plan/02. Leave evaluator implementation to T07. Acceptance: R01–R13 cover a–g, each score's weights sum to 100 and all example inputs can be priced from config.

### T04

Read AGENTS.md, then ONLY these files: plan/inputs/BRIEF.md, plan/01_ARCHITECTURE.md, data/team/README.md and its named ingestion fixtures/inventory. Implement only engine/Input.java for ZIP-format finding JSON and PDF CSV/JSON, unique inventory joins, unknown fields, row diagnostics and safe local snapshot selection. Never fetch repo URLs. Acceptance: matching CSV/JSON values normalize identically, missing values display “not provided”, an escaping snapshot path is refused.

### T05

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, plan/02_RULES_AND_SCORING.md, data/team/README.md and its named demo Java units. Implement engine/Index.java using parse-only JDK trees and exact source spans. Expose local methods, branches, calls, argument/return mappings, entry points, annotations with attribute values, lambda bodies, fluent call chains in receiver order and unresolved edges; bound cycles. No build or execution of scanned code. Acceptance: renaming a local method and calls preserves connectivity, ambiguous overloads produce an unknown frontier.

### T06

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, plan/02_RULES_AND_SCORING.md. Implement only engine/Ledger.java for inclusive spans, snapshot hash, roles, deduplication and disk rechecks at consumption. Reject path escapes and stale captures; retain rejected counts without displaying failed text. Support overlay verification separately for probe output. Acceptance: changing one cited line suppresses its quote and increments failed count.

### T07

Read AGENTS.md, then ONLY these files: engine/{Input,Index,Ledger}.java, config/{rules,scores}.yaml, plan/02_RULES_AND_SCORING.md, data/team/README.md and its four demo inputs. Implement engine/{Rules,Score,Slice}.java. Wire local ingest to structural dead-branch, effective secret, upstream guard/bypass and profile-conflict detection, both breakdowns and classes; expose repeatable CLI. No UI or case-ID switches. Acceptance: four demo reports cover three classes including a reachable unprotected variant, identical inputs reproduce scores, invalid weight sums fail, a structurally complete exclusion with every provenance item NOT_PROVIDED still reaches LIKELY_FALSE_POSITIVE, and the abstract arithmetic (FP 96, reference 61) matches.

### T08

Read AGENTS.md, then ONLY these files: engine/{Rules,Index,Ledger}.java, config/rules.yaml, plan/02_RULES_AND_SCORING.md, plan/inputs/DATA_DIGEST.md, data/team/README.md, data/team/rulecases/README.md if present. Extend engine/Rules.java and create engine/Context.java. Complete structural predicates, assumptions, contrary paths, historical-detail comparison and missing-import triage. Interpret Spring security DSL chains, @ConditionalOnProperty, @Value defaults and @ConfigurationProperties; a properties class never bound to the flagged setter is not support. Use tiny synthetic positive/negative checks for each rule; never trust validator names. Acceptance: all 13 rules demonstrate support and counterexamples, and a decision-critical unknown symbol names the requested artifact.

### T09

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, engine/{Input,Slice}.java, Build.java. Implement api/{Server,Reviews}.java, connect the packaged startup entry point in Build.java if needed. Serve loopback API/static resources including GET /runs/{id}/events with named stages, record progress and append revision-checked events with actor, note and original verdict. Reject stale actions atomically. Recover valid events after interrupted append. No remote integration. Acceptance: competing reviews cannot overwrite, accept/reject/edit survive restart, fresh run requires review.

### T10

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, plan/04_BUILD_PLAN.md, api/{Server,Reviews}.java. Create ui/{index.html,app.js,style.css}. Wire upload, context, repo selection, progress, dashboard and workbench with contrary/missing evidence, provenance, edit/accept/reject, printable export and probe result. Handle unavailable probe explicitly. Show named stages (INGEST, ENRICH, LOCATE, TRACE, RULES, SCORE, COUNTERFACTUAL, READY_FOR_REVIEW) with an event log, timeboxed to 90 minutes; summary tiles show only values computed from the run. Render quotes as text. No external assets. Acceptance: keyboard-only upload → dashboard → finding → reviewed decision works; progress and pending state are visible.

### T11

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, engine/{Ledger,Slice}.java, api/{Server,Reviews}.java. Implement api/Report.java and report routing in api/Server.java. Include both breakdowns, inspected artifacts, missing facts, contrary evidence, assumptions, original outcome, review history, next step and versioned manifest; hash serialized payloads outside their own digest fields. Revalidate on export. Acceptance: JSON and printable HTML show reviewer note and reproducibility stamp; changed quote is suppressed and prior scores marked stale.

### T12

Read AGENTS.md, then ONLY these files: plan/03_NOVELTY.md, plan/02_RULES_AND_SCORING.md, engine/{Index,Ledger,Score,Slice}.java, api/Server.java. Implement engine/Probe.java and wire Slice/Server. Transform supported guard nodes only in ephemeral overlays, rerun without recursion; penalize failed, unsupported or unchanged probes before final gating. Label mutant quotes separately. Acceptance: removing a load-bearing guard changes provisional class, unsupported probe reduces reference, original snapshot hashes remain identical.

### T13

Read AGENTS.md, then ONLY these files: plan/04_BUILD_PLAN.md, engine/{Probe,Index}.java, data/team/README.md and its named synthetic fixtures. Write forge/Variants.java, data/team/oracles/ and update that README. Support constrained structural transformations on selected local copies, independently describe expected semantics, record parent, hashes, preconditions and diff; exclude ambiguous variants. No changes to supplied snapshots. Acceptance: at least one inspected semantic pair has independent labels and reproducible hashes; ambiguous input produces a recorded skip.

### T14

Read AGENTS.md, then ONLY these files: plan/04_BUILD_PLAN.md, data/team/README.md, its named oracle records, forge/Variants.java, engine/Slice.java, api/Server.java and analyst-selected finding JSON/local evidence for each review. Implement forge/Evaluate.java, docs/evaluation.md and evaluation route. Collect blinded human judgments separately; never synthesize reviewer agreement. Print group splits, abstentions, denominators and calibration bins. Also compute a severity-only baseline (HIGH or CRITICAL ⇒ valid) and a keyword baseline on the same cohorts and print lift with n, named generically. Acceptance: two separate matrices with sample sizes, coverage, calibration and errors/inconclusives are exposed; unavailable human labels explicitly counted.

### T15

Read AGENTS.md, then ONLY these files: plan/inputs/BRIEF.md, plan/{01_ARCHITECTURE,04_BUILD_PLAN,06_RISKS_ASSUMPTIONS}.md, docs/{kit,evaluation}.md, docs/usage/, data/team/README.md and team-supplied template/usage captures. Complete README.md, one-page docs/architecture.pdf, docs/safety.md, usage log and required named deck. The value slide shows lift over the severity-only baseline with n and never names other teams. Measure actual runs; mark estimates and unavailable metrics. Record backup and package offline kit. No new features. Acceptance: offline cold launch works, 120-second demo recorded, required slides and deck path checked before 06:00.

### T16

Read AGENTS.md, then ONLY these files: plan/02_RULES_AND_SCORING.md, engine/{Slice,Context}.java, config/scores.yaml. The engine, not you, reads the supplied snapshot under data/Campus_Grad_AI_Vulnerability_Investigator/ read-only; do not open files in it. Create forge/Smoke.java and docs/smoke.md. Run all 20 supplied case folders and print one row per case: class, FP, reference, parse errors, unknown frontiers, unresolved critical symbols, rule IDs. Use no labels and no case-ID switches. Also print whether each class is reachable under provenance NOT_PROVIDED. Do not fix detectors here; record follow-ups. Acceptance: 20 rows, no crash, parse errors listed, top three failure modes written to docs/smoke.md.

### T17

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, engine/{Input,Slice}.java, data/team/README.md. Create engine/Cluster.java. Cluster findings on normalized file, CWE, overlapping line ranges and sink; show cluster membership in the finding contract. Never hide a member; each needs its own review decision. No case-ID rules. Acceptance: the two duplicate team rows cluster, unrelated rows stay separate, repeat runs give identical cluster IDs.

### T18 (stretch)

Read AGENTS.md, then ONLY these files: plan/01_ARCHITECTURE.md, engine/Ledger.java, api/Report.java. Create engine/Narrative.java. Default: deterministic template text from facts. Optional provider interface, disabled unless explicitly configured with an approved local endpoint; run a secret redactor before any call; strip any quote not present in the verified ledger; never alter scores, class or facts. Acceptance: disabled gives identical template text on repeat, a stub provider's unverified quote is stripped, redactor masks token-like strings, scores unchanged.
