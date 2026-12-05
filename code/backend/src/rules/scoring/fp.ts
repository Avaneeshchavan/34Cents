// Owner: P2. FP confidence (0–100): strength of the false-positive hypothesis.
// FP = 40S + 30P + 20E + 10D (strongest candidate) − provenance deductions,
// capped at 45 on unresolved contradiction and 20 on a verified bypass. Clamp, floor once.

import type { EvidenceSet, ProvenanceItem, ScoreBreakdown } from "@uc07/shared";
import type { AdverseSignals, CheckOutcome, EngineConfig } from "../types";

export type ProvenanceState = ProvenanceItem["state"];

/** All seven configured items; anything P3 didn't report counts as NOT_PROVIDED. */
export function provenanceStates(evidence: EvidenceSet, cfg: EngineConfig): { name: string; state: ProvenanceState }[] {
  return cfg.scores.fp.provenanceItems.map((name) => {
    const item = evidence.provenance.find((p) => p.name === name);
    return { name, state: item?.state ?? "NOT_PROVIDED" };
  });
}

export function fpConfidence(
  strongest: CheckOutcome | null,
  evidence: EvidenceSet,
  adverse: AdverseSignals,
  cfg: EngineConfig,
): ScoreBreakdown {
  const c = cfg.scores.fp;
  const f = strongest?.factors ?? { S: 0, P: 0, E: 0, D: 0 };
  const rule = strongest ? ` (${strongest.ruleId})` : " (no supporting candidate)";
  const factors = [
    { name: `S: required predicates verified${rule}`, weight: c.weights.S, value: f.S, contribution: c.weights.S * f.S },
    { name: `P: relevant paths fully protected${rule}`, weight: c.weights.P, value: f.P, contribution: c.weights.P * f.P },
    { name: `E: control bound to the exact flagged operation${rule}`, weight: c.weights.E, value: f.E, contribution: c.weights.E * f.E },
    { name: `D: rule assumptions established${rule}`, weight: c.weights.D, value: f.D, contribution: c.weights.D * f.D },
  ];
  let score = factors.reduce((s, x) => s + x.contribution, 0);

  const penalties: { name: string; points: number }[] = [];
  const prov = provenanceStates(evidence, cfg);
  const absent = prov.filter((p) => p.state === "NOT_PROVIDED");
  const contradicted = prov.filter((p) => p.state === "CONTRADICTED");
  const absentPts = Math.min(absent.length * c.provenanceAbsentPenalty, c.provenanceAbsentCap);
  const contraPts = Math.min(contradicted.length * c.provenanceContradictedPenalty, c.provenanceContradictedCap);
  if (absentPts) penalties.push({ name: `provenance not provided: ${absent.map((p) => p.name).join(", ")}`, points: -absentPts });
  if (contraPts) penalties.push({ name: `provenance contradicted: ${contradicted.map((p) => p.name).join(", ")}`, points: -contraPts });
  score -= absentPts + contraPts;

  if (adverse.unresolvedContradiction.length && score > c.contradictionCap) {
    penalties.push({ name: `cap ${c.contradictionCap}: unresolved contradiction (${adverse.unresolvedContradiction.join(", ")})`, points: c.contradictionCap - score });
    score = c.contradictionCap;
  }
  if (adverse.concreteBypass.length && score > c.bypassCap) {
    penalties.push({ name: `cap ${c.bypassCap}: verified concrete bypass (${adverse.concreteBypass.join(", ")})`, points: c.bypassCap - score });
    score = c.bypassCap;
  }
  return { score: Math.floor(Math.min(100, Math.max(0, score))), factors, penalties, configHash: cfg.hash };
}
