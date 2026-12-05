# 24-hour execution

Parallel lanes: engine, data/config, integration/UI. All paths below are proposed files relative to project root. One task = one bounded build session, with follow-up attempts logged against the same ID. Vertical slice uses the production engine on four small planted fixtures; expand detector coverage after H8.

|Hour|Work or checkpoint|
|---|---|
|H0|Record kickoff time, freeze and model usage baseline; confirm full JDK 21 on every demo laptop (`java -version`); start T01–03|
|H1|Vendor pinned jars; define fixtures and score config|
|H2|Start ingest, AST and ledger against shared contracts|
|H3|Index methods, simple branches and calls|
|H4|Join inventory; verify citations|
|H5|Implement four slice detectors and score gates|
|H6|Connect slice runner; run each demo fixture|
|H7|Fix first broken trace; repeat deterministic replay|
|H8|**CP1** All four import → context → evidence → two scores/class via CLI; save outputs. Defer styling.|
|H9|Expand families and missing-symbol handling; T16 smoke run on the 20 supplied cases; T17 duplicate clusters|
|H10|Inspect configuration precedence and sink-specific validators|
|H11|Review revisions, progress API and audit|
|H12|Wire workbench, context and dashboard; stage tracker and event log (timebox 90 min)|
|H13|Integrate export and evidence revalidation|
|H14|**CP2** Seven families exercised; reviewer decision survives restart and prints|
|H15|Counterfactual overlay and trace delta|
|H16|Generate variant pairs; independent human review lane|
|H17|Evaluate by cohort; investigate errors|
|H18|Replay after formatting/renaming and conflicting profile inputs|
|H19|Build optional kit zip outside git and test on a second platform; freeze score config; T18 only if all else is green|
|H20|**CP3** Cold run, report, evaluation and demo rehearsal; cut stretches if late|
|H21|Capture metrics, usage screenshots and backup recording|
|H22|Fill deck, one-page diagram, README and safety note|
|H23|Time pitch/demo/Q&A; stage final kit and deck|
|H24|**CP4** Verify offline kit and deck path before 06:00 freeze; move CP4 earlier if necessary|

**MVP** dual ingestion, duplicate clusters, baselines in evaluation, seven conservative rule families, reproducible dual scores, verified quotes, review, export, evaluation and four-case demo. Each unsupported pattern yields an explicit reason. **Stretch** additional Java semantics, breadth of live mutants, hash-chained audit and UI polish.

|ID|Goal / files touched|Depends|Acceptance (observable)|Size / difficulty / layer|
|---|---|---|---|---|
|T01|Launcher, vendored jars, runner: Build.java, tests/Check.java, lib/, docs/kit.md (kit zip deferred to T15)|—|Offline build, start and lint with full JDK 21 from PATH; clear error otherwise; no binary over 25 MB in git|S MECHANICAL backend|
|T02|G1/G4 fixture snapshots, inventory and metadata: data/team/|—|Five documented planted patterns plus four runnable demo inputs; both input formats and Low present|M MECHANICAL data|
|T03|G2 declarative predicates/weights: config/rules.yaml, config/scores.yaml|—|13 rules, seven families, both sums 100; malformed weights rejected in T07|S MECHANICAL data|
|T04|Canonical ingest and context: engine/Input.java|01,02|Equivalent CSV/JSON values normalize identically; unknown fields displayed as missing; escaping path refused|M MECHANICAL backend|
|T05|Index AST, local bindings, guards, call paths: engine/Index.java|01|Renamed fixture retains edges; ambiguous target yields unknown|L HARD backend|
|T06|Evidence capture/recheck: engine/Ledger.java|01|Edited file invalidates quotes, increments failed count|S MECHANICAL backend|
|T07|Four-fixture slice + generic scoring: engine/Rules.java, engine/Score.java, engine/Slice.java|02–06|Four end-to-end reports, all three classes, identical repeat scores, bad YAML rejected|L HARD backend|
|T08|Remaining detectors, contradictions, missing refs and history: engine/Rules.java, engine/Context.java|07|All 13 rules have support and counterexamples; unresolved critical import requests artifact|L HARD backend|
|T09|Loopback API, status, revisioned local audit: api/Server.java, api/Reviews.java|07|Concurrent stale revision rejected; accepted/edited/rejected records survive restart|M MECHANICAL backend|
|T10|Six UI views, named-stage tracker, event log, probe control: ui/index.html, ui/app.js, ui/style.css|09|Upload to dashboard to reviewed finding works by keyboard; named stages and event log visible; tiles show measured values only|M MECHANICAL UI|
|T11|Verified export: api/Report.java, api/Server.java|06,09|JSON + printable report include original decision, reviewer note and stamp; changed quote suppressed|M MECHANICAL backend|
|T12|Counterfactual runtime: engine/Probe.java, engine/Slice.java, api/Server.java|08,09,11|Guard removal changes provisional result; unsupported probe reduces reference; disk hashes identical|M HARD backend|
|T13|G5 mutation pairs and independent labels: forge/Variants.java, data/team/oracles/, data/team/README.md|02,05|Record preconditions, expected labels, diff and hashes; ambiguous mutation skipped|M HARD data|
|T14|Evaluation, baselines and analyst labels: forge/Evaluate.java, docs/evaluation.md, api/Server.java|08,12,13|Two matrices and sample sizes, coverage, calibration, misses and inconclusives visible; severity-only and keyword baselines on the same cohorts with lift and n|M MECHANICAL data|
|T15|Kit rehearsal, submission and usage: README.md, docs/architecture.pdf, docs/safety.md, docs/usage.md, docs/CodeItOn_LT_Demo_UC07_Team##_2026.pptx|10–14|Cold offline run, 120-second demo recording and deck in docs before freeze|M MECHANICAL docs|
|T16|Supplied-case smoke and class reachability: forge/Smoke.java, docs/smoke.md|07,08|All 20 supplied folders run read-only: no crash, parse errors listed, per-case class/scores/unknown frontiers printed with no labels; each class shown reachable under provenance NOT_PROVIDED; top three failure modes written down|M MECHANICAL backend|
|T17|Duplicate clustering: engine/Cluster.java|07|Duplicate rows cluster, every member remains visible and needs its own decision, non-duplicates stay separate|S MECHANICAL backend|
|T18 (stretch)|Optional narrative provider: engine/Narrative.java|07,11|Provider off gives deterministic template text; stub provider output has unverified quotes stripped; secrets redacted before any call; scores and class unchanged|S MECHANICAL backend|

**Evaluation.** Before tuning, group variants by parent, reserve whole groups for final reporting; freeze config hash. Construction cohort needs a specified precondition, single change, independent expected effect and human inspection of resulting fixture. Unknown oracle → skip and count. Two reviewers independently label supplied CASE-001 through CASE-020 with quotes before seeing predictions, reconcile differences or retain disputed as unscored. If fewer than two reviewers are available, label a stratified subset of 10 supplied cases and report n; never pad. Label cohort “team-labelled, unverified”. Never pool cohorts. For each print expected × predicted 3×3 counts; FP is positive, precision = correct FP / predicted FP, recall = correct FP / expected FP (abstentions on expected FP count as misses). Report valid→FP count, manual fraction, disagreements, denominators and N/A for zero denominators. Bin FP scores 0–49/50–84/85–100; compare mean score/100 with empirical FP fraction among binary-labelled examples; give n and flag sparse bins. Add a severity-only baseline (HIGH or CRITICAL ⇒ valid) and a keyword baseline run on the same cohorts; report lift with n, naming them generically. Describe one wrong or inconclusive result with its evidence if observed. No claim about withheld labels.

**Live demo, 120 seconds exactly.** Four team-created scenarios only. 0–20s upload synthetic batch, inspect context, select snapshot, run. 20–40s dashboard → dead branch → quote + scores. 40–60s external property → bound setter and printable references. 60–85s upstream authorization → remove guard in overlay → reachable unprotected action (failure 1). 85–105s open fourth case with incompatible deployment selectors → contradictory evidence, manual gate (failure 2). 105–120s edit note, accept analyst decision, show audit and export. Use same frozen inputs for timed backup recording.

**Deck map.** Opportunity: investigator decision and asymmetric cost; baseline time only if timed. Solution: three capabilities (trace controls, score/gate, human review); diagram and one trace. Value/evidence: measured cohort sizes, confusion, lift over the severity-only baseline, timing and one failure; projected hours saved explicitly estimated with volume assumption. AI usage: measured tools/models, delegated/completed IDs out of 15, attempts/completed tasks, tokens/credits from usage screenshots (unavailable = unknown); estimate % assisted with stated denominator. Log initial prompt and every corrective attempt at task completion. Replace Team## with assigned number. Two-minute pitch, two-minute live demo, one-minute Q&A.

**CP1 fixture accounting.** Four base inputs, plus one alternate snapshot of the upstream-control input with its guard absent. Run the alternate as an ordinary snapshot at H8; T12 later derives it in memory for the live reveal. Four base reports plus one counterpart must collectively exhibit all three classes. T16–T18 are v1.1 additions; T15 still runs last. Start docs/usage/ at H0 and add one Tnn.md per task as it closes; T15 compiles docs/usage.md.
