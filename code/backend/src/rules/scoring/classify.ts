// Owner: P2. Ordered decision matrix (plan/02). Every class still awaits human action.

import type { Recommendation, ScoreBreakdown } from "@uc07/shared";
import type { AdverseSignals, CheckOutcome, EngineConfig } from "../types";

export function classify(
  fp: ScoreBreakdown,
  reference: ScoreBreakdown,
  strongest: CheckOutcome | null,
  adverse: AdverseSignals,
  cfg: EngineConfig,
): { recommendation: Recommendation; reasons: string[] } {
  const t = cfg.scores.thresholds;
  const reasons: string[] = [];

  // 1. unresolved contradiction wins over everything
  if (adverse.unresolvedContradiction.length) {
    reasons.push(`Unresolved contradiction about the production path (facts ${adverse.unresolvedContradiction.join(", ")}).`);
    return { recommendation: "NEEDS_MORE_EVIDENCE", reasons };
  }

  // 2. likely false positive: high FP, high reference, fully verified explanation, no bypass
  const fullyVerified = strongest?.state === "MATCHED";
  if (fp.score >= t.fpMin && reference.score >= t.referenceFpMin && fullyVerified && !adverse.concreteBypass.length) {
    reasons.push(
      `${strongest!.ruleId} (${strongest!.title}) verified on every relevant path; FP ${fp.score} ≥ ${t.fpMin}, reference ${reference.score} ≥ ${t.referenceFpMin}.`,
    );
    return { recommendation: "LIKELY_FALSE_POSITIVE", reasons };
  }

  // 3. likely valid: low FP, adequate reference, positive evidence of a reachable unprotected operation
  if (fp.score <= t.validFpMax && reference.score >= t.referenceValidMin && adverse.reachableUnprotected.length) {
    reasons.push(
      `Reachable unprotected operation evidenced (facts ${adverse.reachableUnprotected.join(", ")}); FP ${fp.score} ≤ ${t.validFpMax}, reference ${reference.score} ≥ ${t.referenceValidMin}.`,
    );
    return { recommendation: "LIKELY_VALID_DEFECT", reasons };
  }

  // 4. everything else → manual review, with the specific reasons
  if (fp.score >= t.fpMin && reference.score < t.referenceFpMin)
    reasons.push(`High FP confidence (${fp.score}) but reference ${reference.score} < ${t.referenceFpMin}: evidence too thin to rely on.`);
  if (fp.score >= t.fpMin && !fullyVerified)
    reasons.push(`Strongest explanation ${strongest?.ruleId ?? "-"} not verified on every predicate, path and assumption.`);
  if (adverse.concreteBypass.length) reasons.push(`Verified bypass (facts ${adverse.concreteBypass.join(", ")}).`);
  if (fp.score > t.validFpMax && fp.score < t.fpMin) reasons.push(`FP confidence ${fp.score} is between ${t.validFpMax} and ${t.fpMin} (grey zone).`);
  if (fp.score <= t.validFpMax && !adverse.reachableUnprotected.length)
    reasons.push("Low FP confidence, but no positive evidence of a reachable unprotected operation: missing evidence alone does not demonstrate a defect.");
  if (fp.score <= t.validFpMax && reference.score < t.referenceValidMin)
    reasons.push(`Reference ${reference.score} < ${t.referenceValidMin}.`);
  if (strongest) for (const m of strongest.missing.slice(0, 3)) reasons.push(`${strongest.ruleId}: ${m}`);
  return { recommendation: "NEEDS_MORE_EVIDENCE", reasons };
}
