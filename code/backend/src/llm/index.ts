// Owner: P4. Steps 8–11: LLM grey zone. Advisory only.
//
//   const llm = await explainGreyZone({ finding, scannerRule, evidence, decision });
//
// Returns null when the decision is not in the grey zone. Never changes the decision,
// the facts or the scores. With LLM_PROVIDER=off (default) or on any provider failure
// it returns deterministic template notes, so the app never depends on a model.

import { createHash } from "node:crypto";
import type { LlmReport } from "@uc07/shared";
import { buildBundle, type ExplainInput } from "./bundle";
import { readLlmConfig, type LlmConfig } from "./config";
import { filterNotes } from "./notes";
import { buildMessages, PROMPT_VERSION } from "./prompt";
import { httpProvider, type Provider } from "./providers";
import { templateNotes } from "./template";

export type { ExplainInput } from "./bundle";
export { readLlmConfig } from "./config";
export { redact } from "./redact";
export { httpProvider, stubProvider, type Provider } from "./providers";
export { PROMPT_VERSION } from "./prompt";

export interface ExplainOptions {
  config?: LlmConfig; // default: from environment / .env
  provider?: Provider; // overrides config (tests pass a stub)
  cache?: Map<string, LlmReport>; // default: module-level cache
}

const defaultCache = new Map<string, LlmReport>();

export async function explainGreyZone(input: ExplainInput, opts: ExplainOptions = {}): Promise<LlmReport | null> {
  if (!input.decision.greyZone) return null;

  const { bundle } = buildBundle(input);
  const config = opts.config ?? readLlmConfig();
  let provider: Provider | null = opts.provider ?? null;
  if (!provider && config.provider === "http") {
    try {
      provider = httpProvider(config);
    } catch {
      provider = null; // misconfigured → template
    }
  }

  const template = (why: string): LlmReport => ({ provider: why, notes: templateNotes(bundle), droppedClaims: 0 });
  if (!provider) return template(config.provider === "off" && !opts.provider ? "off" : "template (provider not configured)");

  const messages = buildMessages(bundle);
  const key = createHash("sha256")
    .update(`${PROMPT_VERSION}\n${provider.name}\n${JSON.stringify(messages)}`)
    .digest("hex");
  const cache = opts.cache ?? defaultCache;
  const hit = cache.get(key);
  if (hit) return hit;

  try {
    const raw = await provider.complete(messages);
    const { notes, dropped } = filterNotes(raw, bundle);
    if (!notes.length) {
      return { ...template(`template (${provider.name} gave no usable notes)`), droppedClaims: dropped };
    }
    const report: LlmReport = { provider: provider.name, notes, droppedClaims: dropped };
    cache.set(key, report);
    return report;
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err);
    return template(`template (${provider.name} failed: ${why})`);
  }
}
