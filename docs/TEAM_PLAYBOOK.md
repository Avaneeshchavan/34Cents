# UC07 team playbook (5 people, Claude Code + Codex)

H0 = kickoff. Everyone: read AGENTS.md (Claude Code reads CLAUDE.md, which imports it). Do NOT paste the plan into a session. Paste ONE task paragraph from plan/05_TASK_PROMPTS.md per fresh session.

## 1. Lanes and ownership (decided 5 Dec; stack is Next.js + TypeScript, see code/README.md)
|Person|Lane|Owns (edit freely)|
|---|---|---|
|P1|Ingestion, API, review, report|code/backend/src/{ingest,api}/, code/backend/src/server.ts, code/test/{ingest,api}/|
|P2|Deterministic checks (step 3)|code/backend/src/rules/, code/backend/config/, code/test/rules/|
|P3|Knowledge graph, data flow, dependencies, boundaries, facts (steps 2, 4–7)|code/backend/src/analysis/, code/test/analysis/|
|unassigned|Evaluation on the labelled cases|code/backend/src/evaluation/, code/test/evaluation/|
|P4|LLM grey zone (steps 8–11)|code/backend/src/llm/, code/test/llm/|
|P5|Frontend|code/frontend/|
|All|Shared types, demo|code/shared/ (post in chat before editing), artifacts/demo/|

Sections 2–4 below were written for the earlier Java plan: ignore their T-numbers, file names and `java Build.java` commands. Use the npm commands in AGENTS.md rule 11.
Only one person ever runs a given task. api/Server.java is touched by T09, T11, T12, T14: Claude C owns it; others pull --rebase first and add routes only.

## 2. First 90 minutes (nobody idle)
- You: T01 (target 45 min), then tell the chat "T01 merged".
- Claude A: T00 = hand-write tests/fixtures/sample_run.json and sample_finding.json matching plan/01 contracts (30 min, push). Then T05 (may compile with plain javac until T01 lands).
- Claude B: T02 + T03, then write 13 tiny positive/negative rule-case pairs under data/team/rulecases/ with a README (T08 reads it). Fixtures committed early unblock T04, T05, T07.
- Claude C: T06, then T04 as soon as T02 lands.
- You after T01: start T10 against sample_run.json (stub JSON, no live API yet).
- Member 5: ask organisers the kickoff questions in plan/06; create GitHub issues T01-T18 (assignee = claim); start the usage folder; pick labelling partner.

## 3. Sync rhythm
- Chat convention: "[T05] claimed", "[T05] merged", "[T07] BLOCKED on T06".
- 10-minute stand-ups at H4, H8 (CP1), H14 (CP2), H20 (CP3). At each: integrator pulls main, runs java Build.java lint and test, reads the CP checklist from plan/04, and each person posts quota remaining.
- Critical path: T01, T05, T07, T08, T12, T14, T15. Anything that slips it gets help first. Cut order is in plan/06.

## 4. Git rules
- Branch tNN-short from main; commit "Tnn: imperative summary"; merge within 90 minutes; never push a broken build to main.
- File ownership above avoids conflicts. Shared files (Server.java, README) get small edits after a fresh pull.
- Final submission must be in the official team repo before the 06:00 freeze. If you work in a different repo, mirror to the official one by H22 and again at H24.

## 5. Spending credits well
- One fresh session per task; paste only that task's paragraph. Long sessions carry old context and cost more.
- HARD tasks (T05, T07, T08, T12, T13): top model of whoever has most quota. MECHANICAL: cheaper model.
- After 2 failed corrective rounds on a task, stop and post in chat: hand it to a stronger model or another person. Do not loop.
- If someone runs out, they release their issue; another person takes it. Task paragraphs are self-contained, so handoff costs nothing.
- Never ask a session to explore the repo or reprint files; the task paragraph names exactly what to read.

## 6. Usage log for the deck
Each person, per task: docs/usage/Tnn.md with task, tool/model, first-attempt vs corrective iterations, measured usage (or "unknown"), acceptance command output. Screenshot your own usage page at H0 and H24 into docs/usage/screens/. Different tools meter differently: report per tool, never sum unlike units. Member 5 compiles docs/usage.md in T15.

## 7. Labels must be blind
Two people label supplied CASE-001..020 independently from the code (or a stratified 10 if time is short). Commit labels BEFORE anyone opens the T16 smoke table or any engine output on those cases.
