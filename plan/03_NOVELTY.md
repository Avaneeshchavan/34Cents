# Ranked by expected rubric impact per build hour

| Rank | Feature | Feasibility | Rubric | Demo moment | Minimum cut-line |
|---|---|---|---|---|---|
|1|N2 quote ledger|High, implement first|Traceability 20%, safety 5%|Jump from score to exact source lines|One disk verifier for UI and export|
|2|N3 asymmetric gating|High with explicit facts|Quality 25%, contradictions 10%, traceability 20%|Watch high FP stay pending when references degrade|Two breakdowns, caps, thresholds, reproducibility stamp|
|3|N1 counterfactual|Moderate for recognized causal controls; unrestricted removal unrealistic|Traceability 20%, reliability 15%|Disable cited guard and compare path/score|One safe overlay transform; honest unsupported status elsewhere|
|4|N4 forge|Moderate for constrained fixtures; arbitrary mutations lack reliable labels|Quality 25%, execution 15%|Inspect paired variants and class changes|One independently specified semantic pair plus cohort metrics|
|5|N5 audit chain|High technically, lowest incremental return|Safety 5%, UX 10%|Change a copy of a review event and verify chain failure|Hash sequence and include head in export; ordinary audit is MVP|

**N2**
1. Normalize relative paths; capture content hash, role and inclusive span from parser.
2. Reopen snapshot, match verbatim lines and hash before showing or exporting.
3. Drop failed quotes, count failures and invalidate stale scores until recomputed.

**N3**
1. Materialize supporting, contrary and missing facts independently.
2. Evaluate versioned YAML weights, caps and ordered gates; record each contribution.
3. Show the analyst the unresolved question, next artifact and exact input stamp.

**N1**
1. For each provisional FP, identify a supported reversible change to its decisive predicate; assign unsupported otherwise.
2. Build a memory overlay, parse and score with probes disabled; compare provisional classes using identical config.
3. Record degraded/unchanged/unparseable; penalize unchanged, failed or unsupported before final gating. Multiple independent controls may explain unchanged results.

**N4**
1. Use AST anchors and explicit semantic preconditions on a copy; skip unsupported or ambiguous matches.
2. Independently specify expected change and unaffected facts, retain before/after hashes and diff.
3. Run same pipeline on a judge-selected local snapshot; score only independently adjudicable variants.

**N5**
1. Append reviewer, revision, timestamp and decision to local ordered log.
2. Hash canonical event bytes and previous digest; export terminal digest with report.
3. Recompute against a retained manifest; replacement of both log and manifest remains possible.

**Cut order.** Drop N5 chaining first, retain reviewer history. Drop live arbitrary-snapshot N4 next, retain evaluation. Narrow N1 to a recognized guard before touching N2/N3.

**Six rubric comparisons to a narrative-only wrapper**

1. Quality (25%): fixture pairs test whether changing a guard changes the decision.
2. Traceability (20%): each scored predicate points to a disk-checked span.
3. Business value (15%): reviewer sees exactly what evidence would resolve a pending finding.
4. Execution (15%): offline reruns recover both scores from pinned inputs.
5. Uncertainty (10%): contradictory activation facts trigger an explicit review gate.
6. UX (10%) and safety (5%): a visible human decision and export preserve accountability.

**Differentiation against a scanner → LLM → dashboard entry (v1.1; W and AD items are defined in plan/inputs/REFERENCE_CYBERJUDGE.md; in public material call it a "severity-only baseline", never name another team).**

|Reference item|Our counter-feature|Where it shows in the demo|Rubric weight earned|
|---|---|---|---|
|W1 severity treated as validity|Class comes from two scores and gates; scanner severity is displayed, never used as a factor; severity-only baseline measured in evaluation|Dashboard column showing scanner severity beside our class where they differ|FP quality 25%|
|W2 keyword fallback, fixed confidences|Config-driven factors, calibration bins|Score panel|Traceability 20%|
|W3 evidence is flagged line ±2|AST call path, related files, verified quotes|Workbench trace|Traceability 20%, quality 25%|
|W4 circular risk score|Itemised arithmetic with a reproducibility stamp|Score panel, export|Traceability 20%|
|W5 LLM is the judge|No model chooses facts, scores or class; runs offline|Safety note|Safety 5%, execution 15%|
|W6 no review or audit|Accept, reject, edit, notes, audit, export|Last 15 seconds of demo|UX 10%, safety 5%|
|W7 no evaluation|Cohort evaluation with baselines and calibration|Deck value slide, evaluation tab|Quality 25%|
|W8 Python/Bandit only|Java parse of the supplied code plus inventory and seven rule families|Context view|Business value 15%|
|AD1 stage tracker, AD2 event log|Named stages and event log (T09, T10), summary tiles with measured values only|Progress view|UX 10%|
|AD3 redact before model|Optional narrative provider behind redactor and citation filter (T18, stretch)|Safety note|Safety 5%|
|AD4 duplicate clustering|Cluster on file, CWE, lines, sink; members stay visible (T17)|Dashboard|Quality 25%|
|AD5 shared finding model|Normalized Finding for ZIP and PDF shapes (T04)|Upload view|Execution 15%|
|AD6 build toolchain caution|Static UI, no build step|n/a|Execution 15%|

**AI visibility.** The product itself is deterministic by design. State plainly that AI assisted the build and, if T18 ships and an approved endpoint exists, the narrative. Never imply a model decides anything.
