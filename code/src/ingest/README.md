# ingest/: steps 1 and 6 (declared side)

Turns every input into one normalized `Finding` and its application context. Nothing downstream reads raw input files.

## Step 1: ingestion
- **Findings:** `data/Campus_Grad_AI_Vulnerability_Investigator/02_current_vulnerabilities/*.json` (fields in `01_challenge/How_To_Use_Data.md` §B1). Also accept the PDF's CSV/JSON shape (PDF core requirement 1). Both normalize to the same `Finding` (contract in `plan/01_ARCHITECTURE.md`).
- **Scanner rule:** load `05_scanner_rules/<scanner_rule_id>.json`. Its `untrusted_sources`, `sinks` and `known_limitations` drive analysis and rules.
- **Historical cases:** load `04_historical_cases/*.json` and index them by CWE. They are context only, never labels.
- Missing or unknown fields become "not provided". Never guess them.
- `repo_url`, `branch_name` and `commit_hash` are display-only strings. Never fetch them.

## Step 6: upstream/downstream and security boundaries (declared side)
- Join an inventory record by app ID or `repository_name`: app type, internet exposure, hosting zone, auth pattern, data classification, upstream/downstream services.
- The supplied package has **no inventory file**, so it is team-made in `data/team/` (plan T02).
- The **observed** side (security config classes, filters, `SecurityFilterChain`) is found in code by `../analysis/`. Where the two disagree, record a contradiction; don't pick one silently.

## Duplicates
Cluster findings on normalized file, CWE, overlapping lines and sink. Every member stays visible and needs its own review decision.

## Plan files that live here
`Input.java` (T04), `Cluster.java` (T17)
