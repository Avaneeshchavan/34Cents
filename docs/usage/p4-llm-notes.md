# P4: LLM grey-zone notes

- **Task:** grey-zone trigger, redacted context bundle, versioned prompt, OpenAI-compatible HTTP provider with timeout, citation/verdict guard, deterministic template fallback, cache; offline tests.
- **Tool / model:** Claude (Opus 5.5) in the Claude app, writing into the team repo.
- **Iterations:** 1 initial; 2 corrective (fixture built twice gave different fact ids; live Groq run showed an invented historical reference, now dropped by a guard). Live check: try-live.ts answered by http:openai/gpt-oss-120b in ~2.9 s.
- **Measured usage:** unknown.
- **Acceptance evidence:** from `code/`: `npm test` → 6 files, 61 tests passed (19 in `test/llm/`); `npm run typecheck` → exit 0.
- **Changed paths:** `code/backend/src/llm/**`, `code/test/llm/llm.test.ts`, `.env.example` (added `LLM_BASE_URL`, `LLM_MODEL`, `LLM_TIMEOUT_MS` names, no values), this file.
