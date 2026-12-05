// Owner: P2. Step 3: deterministic checks. Runs checks → scoring → Decision.
// Same facts + same config always give the same Decision. No model involved.

import type { Decision } from "@uc07/shared";
import { adverseSignals, runChecks, strongestCandidate } from "./checks";
import { loadConfig } from "./config";
import { classify, fpConfidence, referenceScore } from "./scoring";
import type { CheckInput, EngineConfig } from "./types";

export { loadConfig, makeConfig } from "./config";
export { runChecks, strongestCandidate } from "./checks";
export type * from "./types";

export function decide(input: CheckInput, cfg: EngineConfig = loadConfig()): Decision {
  const outcomes = runChecks(input, cfg);
  const strongest = strongestCandidate(outcomes);
  const adverse = adverseSignals(input, cfg);
  const fp = fpConfidence(strongest, input.evidence, adverse, cfg);
  const { rejectedCitations: _rejected, ...reference } = referenceScore(input, outcomes, strongest, cfg);
  const { recommendation, reasons } = classify(fp, reference, strongest, adverse, cfg);
  return {
    findingId: input.finding.id,
    ruleResults: outcomes,
    fpConfidence: fp,
    reference,
    recommendation,
    reasons,
    greyZone: recommendation === "NEEDS_MORE_EVIDENCE",
  };
}
