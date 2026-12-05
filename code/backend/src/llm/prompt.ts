// Owner: P4. Step 11: fixed, versioned prompt. Changing it changes PROMPT_VERSION (and the cache key).

import type { LlmBundle } from "./bundle";

export const PROMPT_VERSION = "p4-notes-v2";

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

const SYSTEM = `You assist a human security reviewer with ONE scanner finding that a deterministic engine left in manual review.

Hard rules:
- You do NOT decide anything. Never state or suggest a final verdict, never say a finding should be closed, accepted, marked false positive or marked valid. The scores and the recommendation are fixed; do not recompute or dispute them.
- Use ONLY the facts in the bundle. Every note must cite at least one fact id from "facts" (e.g. "F3") in citedFactIds. Notes without valid citations are discarded.
- Quote nothing that is not in a fact's quote. Do not invent files, lines, classes or library behaviour.
- Historical cases are context only: say whether their deciding detail is present here, never copy their outcome.
- If "history" in the bundle is empty, do not mention historical, past or previous cases at all. Only name HIST ids that appear in "history".

Write 2 to 5 short notes (one or two sentences each) that help the reviewer:
1. why the engine could not decide (tie to the reasons and score factors),
2. exactly what to inspect or obtain next (file + lines from a fact, or a missing artifact),
3. any evidence that pulls in different directions,
4. how a same-CWE historical case from "history" compares (skip this when "history" is empty).

Reply with JSON only, no prose around it:
{"notes":[{"text":"...","citedFactIds":["F1"]}]}`;

export function buildMessages(bundle: LlmBundle): ChatMessage[] {
  return [
    { role: "system", content: SYSTEM },
    { role: "user", content: `Bundle:\n${JSON.stringify(bundle)}` },
  ];
}
