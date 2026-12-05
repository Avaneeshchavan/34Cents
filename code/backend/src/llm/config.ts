// Owner: P4. LLM settings from the environment. The app must work with LLM_PROVIDER=off
// (the default), so nothing here is required.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export type ProviderName = "off" | "stub" | "http";

export interface LlmConfig {
  provider: ProviderName;
  baseUrl: string | null; // OpenAI-compatible, e.g. https://api.groq.com/openai/v1
  model: string | null;
  apiKey: string | null; // never logged, never returned
  timeoutMs: number;
}

const KEYS = ["LLM_PROVIDER", "LLM_BASE_URL", "LLM_MODEL", "LLM_API_KEY", "LLM_TIMEOUT_MS"] as const;

/**
 * Reads LLM_* names from the repo-root .env when they are not already in the
 * environment (local runs). Only LLM_* lines are read; nothing is written.
 */
function fromDotEnv(): Record<string, string> {
  const file = fileURLToPath(new URL("../../../../.env", import.meta.url));
  if (!existsSync(file)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*(LLM_[A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && (KEYS as readonly string[]).includes(m[1])) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

export function readLlmConfig(env: Record<string, string | undefined> = { ...fromDotEnv(), ...process.env }): LlmConfig {
  const raw = (env.LLM_PROVIDER ?? "off").trim().toLowerCase();
  const provider: ProviderName = raw === "http" || raw === "stub" ? raw : "off";
  const timeout = Number(env.LLM_TIMEOUT_MS);
  return {
    provider,
    baseUrl: env.LLM_BASE_URL?.trim() || null,
    model: env.LLM_MODEL?.trim() || null,
    apiKey: env.LLM_API_KEY?.trim() || null,
    timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : 20000,
  };
}
