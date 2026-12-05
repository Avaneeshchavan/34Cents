# UC07 build sessions

1. Work only inside your lane's folders (table in code/README.md: P1 ingest + api, P2 rules (deterministic checks), P3 analysis (graph, dataflow, dependencies, boundaries, evidence), P4 llm, P5 frontend; evaluation unassigned). Read only the files your task needs. No repository-wide exploration or file dumps. plan/ is the design spec; it was written for a Java build, so its concepts apply but not its file names or commands.
2. Authoritative requirements: plan/inputs/BRIEF.md; factual data index: plan/inputs/DATA_DIGEST.md. Log assumptions; missing facts stay unknown.
3. Use synthetic local data only. Preserve organiser snapshots, docs/Use case and docs/Data and FAQs. Put team-created samples in data/team/ with provenance, columns and generation steps in its README; keep files under 25 MB.
4. Never execute scanned source, fetch repository URLs, contact production systems, use real credentials or require hosted inference.
5. No autonomous closure. Preserve machine outcome and append human decisions with notes; edits and overrides remain attributable.
6. No case-ID, path-name or class-name verdict shortcuts. Derive decisions from verified structural facts and versioned config. Historical comparisons never supply labels.
7. Verify each displayed/exported quote against the file, hash and inclusive range. Flag contradictions and unresolved evidence. Recompute stale outputs before presenting scores as current.
8. Keep both scores deterministic. An optional language model may phrase narrative only. Never let a model choose facts, scores or disposition.
9. Layout: code/ is an npm workspace. code/backend/ (Node + TypeScript + Fastify) holds src/{ingest,api,analysis,rules,llm,evaluation}/ and config/ (rules and weights). code/frontend/ is Next.js (read code/frontend/AGENTS.md first). code/shared/ holds the types passed between stages: post in team chat before changing them. code/test/ holds tests, one folder per lane. data/ holds supplied and team inputs.
10. docs/ owns evaluation write-up and submission; artifacts/ owns architecture diagram and demo link; plan/ owns specifications.
11. Commands, from code/: npm install; npm run dev; npm test; npm run typecheck; npm run lint.
12. Pin dependencies and check all licences; prefer packages that install and run offline. Never commit node_modules or any file over 25 MB. Never copy another team's code or text. Do not claim commands passed without running them.
13. Record task, model/tool, initial and corrective iterations, measured usage or unknown, and acceptance evidence in docs/usage/<lane>-<topic>.md (one file per task, so merges never collide). Avoid raw secrets or private prompts.
14. Keep edits scoped. Commit style when requested: "<lane>: imperative summary" (e.g. "P2: add SQL rule"). Report changed paths; stop once the task works.
15. Team sync: git pull --rebase before starting and before pushing; work on a branch named after your lane (p1-ingest, p2-rules, …); merge to main only when npm test and npm run typecheck pass; edit only your lane's folders.
