# Submission plumbing: Dockerfile, offline test run, README, mirror script

- **Task:** real Dockerfile (Node 22, npm ci incl. dev deps, backend forced to 0.0.0.0, healthcheck, non-root, non-fatal frontend build), .dockerignore (excludes .env), supplied-cases test suite (all 20 findings through the rules engine), README, architecture diagram, `tools/mirror-to-official.ps1`.
- **Tool / model:** Claude (Opus 5.5) in the Claude app.
- **Iterations:** 1 initial; 0 corrective.
- **Measured usage:** unknown.
- **Acceptance evidence:** fresh `npm ci` + `npm test` inside a network namespace with no network → 7 files, 68 tests passed; start script served `/api/health` = 200 on a non-loopback address; healthcheck command exit 0. `docker build` itself could not be run in the authoring sandbox (Docker Hub blocked there): run the organisers' self-check on GitHub to confirm.
- **Known issue:** `next build` fetches Google Fonts (`frontend/src/app/layout.tsx`, `next/font/google`), so the UI does not build without internet; the image then serves the API only. Fix belongs to P5 (local font or system font stack).
