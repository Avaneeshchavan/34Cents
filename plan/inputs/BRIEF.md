# BRIEF: UC07 False Positive Investigator (authoritative context for planning)

Source tags: [PDF] = official UC07 problem statement. [ZIP] = organiser data package. [FAQ] = participant FAQ. [DECK] = deck template. [TEAM] = decisions by our team.
If anything here conflicts with your memory or assumptions, THIS FILE WINS. If something is not here and not in DATA_DIGEST.md, it is UNKNOWN.

## 1. What we are building [PDF]
A local web prototype that ingests a vulnerability dump, enriches each finding with application context, scans a LOCAL sample codebase, applies explainable false-positive rules, and outputs per finding: a false-positive (FP) confidence 0-100, a reference (evidence-quality) score 0-100, and a disposition: likely false positive / needs manual review / likely valid. A human investigator reviews, edits, overrides and approves. Nothing is ever auto-closed. Evidence package is exportable/printable.

## 2. Judging rubric [PDF] (this is what we optimise)
| Weight | Criterion |
|---|---|
| 25% | FP-identification quality on a LABELLED TEST SET (labels withheld until judging) |
| 20% | Evidence traceability, explainability, score reproducibility |
| 15% | Problem understanding and cybersecurity business value |
| 15% | Technical execution, modular design, reliability |
| 10% | Handling of insufficient or contradictory evidence |
| 10% | UX and demo quality |
| 5% | Responsible AI, privacy, operational safety |

## 3. Core requirements, condensed [PDF numbering kept]
1. Upload CSV/JSON dump: finding ID, app ID, component ID, scan type, CWE, title, severity, scanner confidence, description, file path, line, affected version, remediation. Varied Critical/High/Medium/Low.
2. Enrich via application ID from a mock inventory: app type, internet exposure, hosting zone, tech stack, auth pattern, data classification, repo mapping, upstream/downstream deps.
3. Load a local sample codebase snapshot. Never touch a real/production repo.
4. Locate flagged file+line; search related code, config, dependency manifests, tests, call paths.
5. Configurable FP rule catalogue; minimum families: (a) unreachable/dead code, (b) non-production/test-only paths, (c) sanitised/validated input, (d) externalised secrets mistaken for hard-coded, (e) upstream authorisation / trusted service boundary, (f) absent dependency or version mismatch, (g) non-exploitable configuration under stated deployment conditions.
6. Per rule match show: rule ID, evidence, evidence location, assumptions, and CONTRADICTING evidence.
7. Two reproducible scores per finding: FP confidence (strength of FP hypothesis) and reference score (completeness, traceability, quality of cited evidence). Neither is approval.
8. Configurable thresholds -> 3 classes. HIGH FP confidence + LOW reference score MUST stay "needs manual review".
9. Reduce confidence when repo version/branch/commit/deployment profile/inventory/scanner location cannot be verified.
10. Analyst can accept / reject / edit, with notes.
11. Evidence package: finding, component+app context, inspected artifacts, rule results, FP breakdown, reference breakdown, assumptions, reviewer decision, next action.
12. Synthetic data only; no credentials, no real data, no production integration, no auto-closure.

UI must include: upload, application-context view, repository selection, analysis progress, finding workbench, summary dashboard. Demo must cover >= 4 cases: dead-code finding, externalised-secret finding, upstream-control finding, likely-valid-or-insufficient-evidence finding; and >= 3 scenarios: likely FP, likely valid, inconclusive. Show audit trail and behaviour under incomplete/contradictory evidence.

## 4. Submission artefacts [PDF 13-19]
Working prototype (local); source + README (setup, assumptions, formats/languages, deps+licences, limitations); one-page architecture diagram; rule catalogue + separate FP-confidence and reference-score specs (factors, weights, thresholds, evidence requirements, missing-evidence penalties); EVALUATION REPORT (precision/recall or equivalent, confusion areas, calibration observations, examples of wrong/inconclusive results); 3-5 min live demo; short responsible-AI/operational-safety note.

## 5. What was actually supplied [ZIP + FAQ] (details in DATA_DIGEST.md)
- 20 findings (CASE-001..020) as JSON; 111 plain .java files (3,030 lines) in 03_source_code/CASE-xxx/ (4-9 files per case, flat, not compilable); 10 scanner-rule JSONs (with `known_limitations`); 12 historical cases (HIST-001..012) quoting code evidence.
- Finding JSON fields: finding_id, branch_name, commit_hash, repository_name, repo_url, file_name, start_line, end_line (1-based, inclusive), category_name, primary_cwe, cwe_name, scanner_confidence (low/medium/high), scanner_rule_id, scanner_severity (MEDIUM/HIGH/CRITICAL only), scanner_message, source_code_folder.
- Answers/labels for the 20 cases are NOT provided and must not be inferred from names/order [FAQ Q10]. Judges may run our tool live on MODIFIED cases; per-case hard-coding is forbidden [FAQ Q32, Q47].
- Spring/Jakarta/SLF4J classes behave as documented; imports from io.hackathon.sample.*, org.demo.security.*, com.example.training.* that are not in the folder are deliberately missing and may decide the outcome [FAQ Q15-16]. `@Value("${x}")` = external config not provided; `${x:default}` default applies if nothing else configured [FAQ Q17].
- Historical cases are context, never answer keys: state SUPPORTS / CONTRASTS / NOT_APPLICABLE by checking whether the historical case's deciding detail exists in current code [FAQ Q24].
- Evidence must cite real files/methods; invented citations are a serious failure [FAQ Q37]. NEEDS_MORE_EVIDENCE is not a safe default; decide when code suffices [FAQ Q34]. Confidence must be calibrated, not always 0.95 [FAQ Q35]. Missing a real defect is worse than a false alarm [FAQ Q45].
- ZIP uses vocabulary LIKELY_FALSE_POSITIVE / LIKELY_VALID_DEFECT / NEEDS_MORE_EVIDENCE; PDF uses likely false positive / needs manual review / likely valid. [TEAM] Use the ZIP enums internally, display PDF labels, and treat "needs manual review" as also covering the gating rule in Core Requirement 8.

## 6. GAPS between PDF and ZIP (must be designed around, not ignored)
G1. No application-inventory dataset supplied. [TEAM] we create a synthetic inventory keyed by repository_name, clearly labelled team-created synthetic (allowed by PDF: "supplied or team-created synthetic data").
G2. No FP rule catalogue file and no scoring-config files supplied. [TEAM] we author them (YAML), and they drive the engine.
G3. No labelled train/test partitions, no 60-100 finding CSV/JSON dump. ZIP has 20 JSON findings with no labels, and its severities are only MEDIUM/HIGH/CRITICAL (PDF wants Low too). [TEAM] the ingest layer must accept BOTH the ZIP finding shape and the PDF CSV/JSON shape; missing PDF fields are shown as "not provided" and cost reference score.
G4. ZIP contains ONLY .java: no pom.xml, no application.yml/properties, no test folders, no dead-code or externalised-secret-as-FP examples that we can confirm. [TEAM] we must add team-created synthetic samples (marked as such) for: dead code, test-only path, externalised secret via properties/env, dependency/version mismatch via manifest, non-exploitable config under a stated profile. These also act as our own labelled set because we know the truth by construction.
G5. Because labels are withheld, our evaluation report needs a ground-truth source: [TEAM] metamorphic variants (apply a known code mutation, expected outcome follows by construction) plus honest hand-labelled review of the 20 cases flagged as "team-labelled, unverified".
Organiser question to ask at kickoff (human task): "Is the ZIP the complete UC07 data? Will inventory, rule catalogue, configs and labelled partitions be supplied?"

## 7. Deck constraints [DECK] (affects what we must log while building)
2-min pitch + 2-min live demo + 1-min Q&A. Slides: opportunity, solution (3 capabilities), value/evidence (measured vs estimated, state sample size), AI-usage metrics. The AI-usage slide needs: tools/models used, tasks delegated, % solution AI-assisted, token consumption, credits consumed, development task count, average AI iterations per task, with usage-page screenshots. => Build plan must use numbered tasks so task count and iterations can be counted.

## 8. Team constraints [TEAM]
- ~24h build window after kickoff; small team; limited AI quota: prefer cheap, mechanical tasks routed to cheaper models, reserve the strongest model for hard design/parsing work.
- Must run offline on a laptop with one command. No dependence on a hosted LLM; an LLM (if an approved endpoint exists) may only polish narrative text and may never change a score or verdict.
- Open-source only; list every dependency and licence.
- Do not edit docs/Use case or docs/Data and FAQs or the supplied data; team-created data goes in a separate folder and is documented in that folder's README (columns, how generated; files < 25 MB).
- Deck file goes in docs/ as CodeItOn_LT_Demo_UC07_Team##_2026.pptx before the 06:00 freeze.

## 9. Novelty direction [TEAM] (Astra must stress-test, not blindly accept)
N1 COUNTERFACTUAL PROOF ("evidence that survives its own removal"): for every FP verdict, auto-build an in-memory mutant with the cited control removed (e.g. delete the policy call / validator call / escaper call lines) and re-run the same deterministic pipeline; the verdict must degrade toward valid/manual review. If it does not, the cited evidence was not load-bearing and the reference score drops. Also exposed as a live "what-if: remove this control" button in the demo. Doubles as the engine for N4.
N2 QUOTE-VERIFIED EVIDENCE LEDGER: every evidence item is a (file, line range, verbatim quote, role) tuple re-checked against the file on disk before display; unverifiable items are dropped and counted against the reference score. Hallucinated citations are impossible by construction.
N3 ASYMMETRIC DUAL-SCORE GATING + CONTRADICTION LEDGER: deterministic scores from config; high FP with low reference -> manual review; any unresolved contradicting item caps FP confidence; unverifiable repo/commit/profile/inventory lowers both scores; thresholds biased against missing real defects. Reproducibility stamp (config hash + input file hashes + engine version) printed on every report.
N4 CASE FORGE + METAMORPHIC EVALUATION: generator that creates labelled variants (insert dead code, move a secret to config, delete a control, add a test-only path, bump a dependency version) from supplied cases; the Evaluation tab reports precision/recall/confusion and calibration on them, and is runnable live on a judge-modified case.
N5 (stretch) TAMPER-EVIDENT AUDIT TRAIL: hash-chained reviewer actions; evidence package includes manifest hashes.
