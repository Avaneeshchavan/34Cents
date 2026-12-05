# llm/: Steps 8–11: LLM grey zone

**Owner:** P4. Advisory notes for the reviewer. The model never chooses facts, scores or the recommendation (AGENTS.md rule 8).

```ts
import { explainGreyZone } from "./llm";
const llm = await explainGreyZone({ finding, scannerRule, evidence, decision }); // LlmReport | null
```

| Step | Where | What |
|---|---|---|
| 8 | `index.ts` | Runs only when `decision.greyZone` (manual review). Otherwise returns `null`. |
| 9–10 | `bundle.ts`, `redact.ts` | `ContextBundle` with **verified facts only**, rule results, history, missing info, recommendation, plus score breakdowns and reasons. File hashes and raw rows dropped. Every string redacted (credential literals, bearer tokens, key prefixes, JWTs, long hex/base64) before any provider sees it. |
| 11 | `prompt.ts`, `providers.ts` | Fixed, versioned prompt (`PROMPT_VERSION`). Provider `http` = any OpenAI-compatible chat API (Groq, Gemini compatibility endpoint, OpenRouter…), temperature 0, timeout. `stub` for tests. |
| guard | `notes.ts` | Keeps a note only if it cites ≥ 1 **verified** fact id and does not try to decide (verdict words, "should be closed", "is a false positive"…). Everything else counts in `droppedClaims`. |
| fallback | `template.ts` | Deterministic notes from the decision: used when provider is `off` (default), misconfigured, times out, errors, or returns nothing usable. The app never depends on a model. |
| cache | `index.ts` | Same prompt version + provider + bundle → same report, provider called once. |

`LlmReport.provider` says which path answered: `off`, `http:<model>`, `stub`, or `template (<reason>)`.

## Settings (`.env` at the repo root; names in `.env.example`)

```
LLM_PROVIDER=http                                  # off (default) | http | stub
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=llama-3.3-70b-versatile
LLM_API_KEY=...                                    # .env only, never committed
LLM_TIMEOUT_MS=20000
```
`config.ts` reads only `LLM_*` lines from the repo-root `.env` when they are not already set in the environment.

## For P1 (api/)

Inside the analyze route, after the rules:
```ts
const decision = decide({ finding, evidence, analysis });
const llm = await explainGreyZone({ finding, scannerRule, evidence, decision });
// Investigation.llm = llm  (null when not in the grey zone)
```
Optional "Explain again" route: `POST /api/findings/:id/explain` → `explainGreyZone(...)` on the saved decision.
Hosted calls can take a few seconds: consider returning the investigation first and filling `llm` after.

Tests: `code/test/llm/` (offline: stub and a fake fetch, no network).
