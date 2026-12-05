// Owner: P4. Steps 9–10: the context bundle the model sees. Verified facts only,
// secrets redacted, file hashes and raw rows left out.

import type { ContextBundle, Decision, EvidenceSet, Finding, ScannerRule } from "@uc07/shared";
import { redactDeep } from "./redact";

export interface ExplainInput {
  finding: Finding;
  scannerRule: ScannerRule | null;
  evidence: EvidenceSet;
  decision: Decision;
}

/** ContextBundle (shared) plus the score breakdowns and reasons, so the model can explain them. */
export type LlmBundle = ContextBundle & {
  reasons: string[];
  scores: {
    fpConfidence: { score: number; factors: { name: string; contribution: number }[]; penalties: { name: string; points: number }[] };
    reference: { score: number; factors: { name: string; contribution: number }[]; penalties: { name: string; points: number }[] };
  };
};

const brief = (b: Decision["fpConfidence"]) => ({
  score: b.score,
  factors: b.factors.map((f) => ({ name: f.name, contribution: Math.round(f.contribution * 100) / 100 })),
  penalties: b.penalties,
});

export function buildBundle(input: ExplainInput): { bundle: LlmBundle; redactions: number } {
  const { finding, scannerRule, evidence, decision } = input;
  const facts = evidence.facts
    .filter((f) => f.verified === true && f.quote !== null)
    .map(({ sha256: _hash, ...f }) => ({ ...f, sha256: null })); // hashes add nothing for the model
  const { raw: _raw, ...findingNoRaw } = finding;

  const bundle: LlmBundle = {
    finding: { ...findingNoRaw, raw: {} },
    scannerRule,
    facts,
    ruleResults: decision.ruleResults.filter((r) => r.state !== "NOT_APPLICABLE"),
    history: evidence.history,
    missing: evidence.missing,
    recommendation: decision.recommendation,
    reasons: decision.reasons,
    scores: { fpConfidence: brief(decision.fpConfidence), reference: brief(decision.reference) },
  };
  const counter = { count: 0 };
  const safe = redactDeep(bundle, counter);
  return { bundle: safe, redactions: counter.count };
}
