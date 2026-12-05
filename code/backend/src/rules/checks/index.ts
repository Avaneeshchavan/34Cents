// Owner: P2. One deterministic check per rule family / CWE (R01–R13 in backend/config/rules.json).
// Each check reads P3's facts and says MATCHED / NOT_MATCHED / CONTRADICTED / UNKNOWN /
// NOT_APPLICABLE, citing the fact IDs it used.

import { loadConfig } from "../config";
import type { CheckInput, CheckOutcome, EngineConfig } from "../types";
import { runCheck } from "./engine";

export { adverseSignals, evaluatePredicate, isVerified, ruleApplies, runCheck, tagsOf } from "./engine";

/** Run every rule in the catalogue, in catalogue order. */
export function runChecks(input: CheckInput, cfg: EngineConfig = loadConfig()): CheckOutcome[] {
  return cfg.rules.rules.map((rule) => runCheck(rule, input, cfg));
}

/**
 * Strongest applicable FP explanation by provisional weighted sum, tie by rule ID.
 * Refuted (CONTRADICTED) and NOT_MATCHED / NOT_APPLICABLE rules never qualify.
 * Halves of different explanations are never pooled.
 */
export function strongestCandidate(outcomes: CheckOutcome[]): CheckOutcome | null {
  const candidates = outcomes.filter((o) => o.state === "MATCHED" || o.state === "UNKNOWN");
  if (!candidates.length) return null;
  return [...candidates].sort((a, b) => b.provisional - a.provisional || a.ruleId.localeCompare(b.ruleId))[0];
}
