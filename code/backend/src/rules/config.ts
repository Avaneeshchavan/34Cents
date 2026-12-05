// Owner: P2. Loads backend/config/rules.json + scores.json (local files, no network).

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { EngineConfig, RulesConfig, ScoresConfig } from "./types";

const configFile = (name: string) => fileURLToPath(new URL(`../../config/${name}`, import.meta.url));

/** Stable JSON (sorted keys) so the hash doesn't depend on key order or whitespace. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function makeConfig(rules: RulesConfig, scores: ScoresConfig): EngineConfig {
  const hash = createHash("sha256").update(canonical({ rules, scores })).digest("hex");
  return { rules, scores, hash };
}

let cached: EngineConfig | null = null;

/** The versioned config shipped in backend/config/. */
export function loadConfig(): EngineConfig {
  if (!cached) {
    const rules = JSON.parse(readFileSync(configFile("rules.json"), "utf8")) as RulesConfig;
    const scores = JSON.parse(readFileSync(configFile("scores.json"), "utf8")) as ScoresConfig;
    cached = makeConfig(rules, scores);
  }
  return cached;
}
