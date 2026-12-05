# Assumptions to revisit at kickoff

|ID|Planning decision|
|---|---|
|A1|Repository root is codeiton26-uc07-t34. Use the planning-pack brief and digest; optional Java/rule paths unavailable at specified location. Detector descriptions are designs.|
|A2|Small team can overlap three lanes; H0 is relative to kickoff. Confirm freeze timezone and compress schedule if H24 would miss 06:00.|
|A3|Demo laptops have a full JDK 21 on PATH (checked at H0). Pinned licensed jars are vendored in lib/. An optional kit zip with a platform JDK is a release artifact outside git. No system browser automation needed.|
|A4|A bounded Java subset suffices for the demo. Opaque dispatch and absent runtime settings may prevent decisions.|
|A5|Weights and thresholds are initial team policy. Tune only on development groups; never present scores as validated probabilities.|
|A6|Synthetic inventory is declared context. Verify joins and local mappings independently; a fabricated deployment assertion cannot authenticate organiser metadata.|
|A7|Team fixtures permit the four mandatory scenarios. Show the reachable unprotected counterpart of the upstream fixture for likely valid; fourth fixture demonstrates inconclusive.|
|A8|Two human reviewers available before freeze. Record missing/disputed judgments and sample sizes if coverage falls short.|
|A9|Local single-process review storage and loopback service suffice. Human review outcomes represent analyst action only.|
|A11|Plan v1.1 changed provenance penalties and fp_min after a reachability check; weights remain initial policy (A5).|
|A12|Reference project is ideas only; no code or text is copied (no licence).|
|A10|Use a two-minute live segment in the deck slot; retain pitch + demo as a four-minute submission walkthrough if accepted.|

|Top risk|Mitigation|
|---|---|
|Judge changes identifiers/structure|Vary names, whitespace, branch order and call paths; compare semantics and record unresolved edges.|
|Parser brittleness or unknown framework behavior|Parse without builds, track uncertain roots and symbols; require exact binding for positive support.|
|LLM unavailable|Generate deterministic narrative from facts and rule templates; rehearse offline.|
|UI time sink|Use one static workbench with tabs; require working import/review/export before polish.|
|Windows/Mac path and line-ending differences|Resolve relative paths under allowed roots, reject escapes, preserve disk hashes; verify inclusive lines with CRLF/LF and spaces.|
|Scoring looks arbitrary|Publish weight rationale, worked example, factor ledger and calibration counts; report sensitivity near thresholds.|
|Evaluation leakage or incorrect variant labels|Split by parent; independently review mutations and labels before running frozen config.|
|Provenance penalties starve the likely-FP class on supplied-style data|Absent versus contradicted penalties, capped; reachability tests in T07 and T16; report reachable share per class.|
|Java toolchain missing or wrong on a demo laptop|H0 gate; vendored jars; optional kit zip; backup recording.|
|Detectors designed without sight of real Spring code|T16 smoke on all 20 supplied folders; idiom list in plan/02; T05 and T08 prompts name the idioms.|
|Judges read a rules-only tool as not AI-assisted|Say AI assisted the build; optional T18 narrative with redaction and citation filter; never imply a model decides.|
|Fewer than two reviewers for labelling|Stratified subset of 10 supplied cases, report n, never pad.|
|Overstated evidence or provenance|Verify quotes at readout; distinguish missing claimant metadata, verified local mapping and actual deployment attestation.|

**Organiser questions for kickoff**
1. Is the ZIP complete, and will inventory, configs, rule catalogues or labelled partitions arrive?
2. Which local JDKs/platforms and offline kit sizes are supported?
3. May the four team-created fixtures demonstrate required scenarios alongside supplied findings?
4. What independent commit/profile mappings can judges provide?
5. Which timezone controls 06:00, and does the two-minute deck demo take precedence over the 3–5 minute submission walkthrough?

**Cut first:** T18 narrative → hash chain → live mutation breadth → UI styling → additional detector semantics. Retain ordinary audit, one counterfactual, all seven rule families, evaluation and safe manual gating.
