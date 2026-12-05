# P2: deterministic checks and scoring

- **Task:** rules R01–R13 as config, check engine, FP-confidence and reference scores, ordered classification (plan/02 v1.1), with offline tests.
- **Tool / model:** Claude (Opus 5.5) in the Claude app, writing into the team repo.
- **Iterations:** 1 initial; 0 corrective (tests and typecheck passed on the first run).
- **Measured usage:** unknown.
- **Acceptance evidence:** from `code/`: `npm test` → 5 files, 42 tests passed (includes the two plan/02 reachability tests); `npm run typecheck` → exit 0.
- **Changed paths:** `code/backend/config/{rules.json,scores.json,README.md}`, `code/backend/src/rules/**`, `code/test/rules/**`, this file.
