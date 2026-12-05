# UC07 build sessions

1. Execute one numbered task from plan/05_TASK_PROMPTS.md. Read only named files and explicitly named fixture references. No repository-wide exploration or file dumps.
2. Authoritative requirements: plan/inputs/BRIEF.md; factual data index: plan/inputs/DATA_DIGEST.md. Log assumptions; missing facts stay unknown.
3. Use synthetic local data only. Preserve organiser snapshots, docs/Use case and docs/Data and FAQs. Put team-created samples in data/team/ with provenance, columns and generation steps in its README; keep files under 25 MB.
4. Never execute scanned source, fetch repository URLs, contact production systems, use real credentials or require hosted inference.
5. No autonomous closure. Preserve machine outcome and append human decisions with notes; edits and overrides remain attributable.
6. No case-ID, path-name or class-name verdict shortcuts. Derive decisions from verified structural facts and versioned config. Historical comparisons never supply labels.
7. Verify each displayed/exported quote against the file, hash and inclusive range. Flag contradictions and unresolved evidence. Recompute stale outputs before presenting scores as current.
8. Keep both scores deterministic. An optional language model may phrase narrative only. Never let a model choose facts, scores or disposition.
9. App code lives under code/ (organiser template; see code/README.md). data/ holds supplied and team inputs; code/config/ holds rules and weights; code/src/ holds the pipeline in order: ingest/, analysis/, evidence/, rules/, llm/, review/ (loopback routes, review, report), ui/ (static resources). Plan paths keep their file names but live here: engine/{Input,Cluster} -> code/src/ingest/; engine/Index -> code/src/analysis/; engine/{Ledger,Context} -> code/src/evidence/; engine/{Rules,Score,Slice,Probe} -> code/src/rules/; engine/Narrative -> code/src/llm/; api/* -> code/src/review/; ui/* -> code/src/ui/; config/* -> code/config/. Each folder's README says what it owns.
10. code/src/evaluation/ owns variants and metrics (plan forge/*); code/test/ owns runner and fixtures (plan tests/*); Build.java and lib/ stay at the repo root; docs/ owns kit, evaluation and submission; plan/ owns specifications.
11. Proposed commands after T01, from project root with a full JDK 21 on PATH: java Build.java build; java -jar investigator.jar; java Build.java test; java Build.java lint.
12. Pin dependencies and check all licences. Vendored jars live in lib/ with hashes; never commit a JDK or any file over 25 MB. Never copy another team's code or text. Keep kit offline; test paths with spaces. Do not claim commands passed without running them.
13. Record task ID, model/tool, initial and corrective iterations, measured usage or unknown, and acceptance evidence in docs/usage/Tnn.md (one file per task, so merges never collide; T15 compiles docs/usage.md). Avoid raw secrets or private prompts.
14. Keep edits scoped. Commit style when requested: Tnn: imperative summary. Report changed paths and acceptance result; stop once acceptance passes.
15. Team sync: claim the task's GitHub issue before starting; one fresh session per task; git pull --rebase before starting and before pushing; branch tNN-short, merge to main only when java Build.java lint and test pass; edit only files named in your task or owned by your lane (docs/TEAM_PLAYBOOK.md).
