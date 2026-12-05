# ingest/: Step 1, ingestion

**Owner:** P1

- Load findings from `data/Campus_Grad_AI_Vulnerability_Investigator/02_current_vulnerabilities/` (fields: `01_challenge/How_To_Use_Data.md` §B1). Also accept the PDF's CSV/JSON shape.
- Load the scanner rule (`05_scanner_rules/`) and same-CWE historical cases (`04_historical_cases/`).
- Join app inventory (team-made in `data/team/`; none is supplied).
- Output: `CaseBundle` (see `shared/src/index.ts`). Missing values are `null`, never guessed. Repo URLs are never fetched.
