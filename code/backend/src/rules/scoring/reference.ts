// Owner: P2. Reference score (0–100): completeness, traceability and quality of the cited
// evidence, independent of which way it points.
// Ref = 30Q + 20L + 20C + 15A + 15V − missing PDF fields − critical artifacts − failed probe.

import type { Finding, ScoreBreakdown } from "@uc07/shared";
import { isVerified } from "../checks/engine";
import type { CheckInput, CheckOutcome, EngineConfig, FlaggedMissing, TaggedFact } from "../types";
import { provenanceStates } from "./fp";

const ratio = (num: number, den: number) => (den === 0 ? 0 : num / den);

export function referenceScore(
  input: CheckInput,
  outcomes: CheckOutcome[],
  strongest: CheckOutcome | null,
  cfg: EngineConfig,
): ScoreBreakdown & { rejectedCitations: number } {
  const c = cfg.scores.reference;
  const facts = input.evidence.facts as TaggedFact[];
  const byId = new Map(facts.map((f) => [f.id, f]));

  // Q: verified quotes / proposed citations (deduplicated), across every evaluated rule
  const cited = new Set(
    outcomes.filter((o) => o.state !== "NOT_APPLICABLE").flatMap((o) => [...o.supports, ...o.contradicts]),
  );
  const verifiedCited = [...cited].filter((id) => {
    const f = byId.get(id);
    return f ? isVerified(f) : false;
  }).length;
  const rejected = cited.size - verifiedCited;
  const Q = ratio(verifiedCited, cited.size);

  // L: exact file identity + exact scanner range, from the verified SCANNER_FLAGGED fact
  const flagged = facts.find((f) => f.kind === "SCANNER_FLAGGED" && isVerified(f));
  const fileOk = flagged && input.finding.file !== null && flagged.file === input.finding.file ? 1 : 0;
  const rangeOk =
    flagged && flagged.startLine === input.finding.startLine && flagged.endLine === input.finding.endLine ? 1 : 0;
  const L = (fileOk + rangeOk) / 2;

  // C: fully traced routes / all routes including unknown frontiers (protection irrelevant)
  const paths = input.analysis.paths;
  const C = ratio(paths.filter((p) => p.complete).length, paths.length);

  // A: verified artifact roles / roles required by the scanner premise and the strongest rule
  const required = [...new Set([...c.baseRoles, ...(strongest?.roles ?? [])])];
  const present = new Set(facts.filter(isVerified).map((f) => cfg.scores.roleByKind[f.kind]));
  const A = ratio(required.filter((r) => present.has(r)).length, required.length);

  // V: verified provenance / the seven configured checks
  const prov = provenanceStates(input.evidence, cfg);
  const V = ratio(prov.filter((p) => p.state === "VERIFIED").length, prov.length);

  const w = c.weights;
  const factors = [
    { name: `Q: verified quotes / proposed citations (${verifiedCited}/${cited.size}, ${rejected} rejected)`, weight: w.Q, value: Q, contribution: w.Q * Q },
    { name: "L: exact file and scanner range", weight: w.L, value: L, contribution: w.L * L },
    { name: `C: fully traced routes (${paths.filter((p) => p.complete).length}/${paths.length})`, weight: w.C, value: C, contribution: w.C * C },
    { name: `A: required artifact roles verified (${required.filter((r) => present.has(r)).join(", ") || "none"} of ${required.join(", ")})`, weight: w.A, value: A, contribution: w.A * A },
    { name: "V: provenance checks verified", weight: w.V, value: V, contribution: w.V * V },
  ];
  let score = factors.reduce((s, x) => s + x.contribution, 0);

  const penalties: { name: string; points: number }[] = [];
  const missingFields = c.pdfFields.filter((k) => {
    const v = input.finding[k as keyof Finding];
    return v === null || v === undefined || v === "";
  });
  const fieldPts = Math.min(missingFields.length * c.missingPdfFieldPenalty, c.missingPdfFieldCap);
  if (fieldPts) penalties.push({ name: `missing PDF input fields: ${missingFields.join(", ")}`, points: -fieldPts });

  const critical = [
    ...new Set((input.evidence.missing as FlaggedMissing[]).filter((m) => m.critical).map((m) => `${m.kind}: ${m.description}`)),
  ];
  const critPts = Math.min(critical.length * c.criticalArtifactPenalty, c.criticalArtifactCap);
  if (critPts) penalties.push({ name: `decision-critical missing artifacts: ${critical.join("; ")}`, points: -critPts });

  // Probe: the strongest FP candidate's own citations must all verify
  const probeFailed =
    strongest !== null && strongest.predicates.some((p) => p.status === "UNVERIFIED_QUOTE");
  if (probeFailed) penalties.push({ name: `provisional-FP probe unsupported (${strongest!.ruleId} cites unverified quotes)`, points: -c.failedProbePenalty });

  score -= fieldPts + critPts + (probeFailed ? c.failedProbePenalty : 0);
  return {
    score: Math.floor(Math.min(100, Math.max(0, score))),
    factors,
    penalties,
    configHash: cfg.hash,
    rejectedCitations: rejected,
  };
}
