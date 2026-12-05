// Owner: P4. Deterministic notes built from the decision alone: used when the provider is
// off, unreachable, slow or returns unusable output. Same input → same text.

import type { LlmNote } from "@uc07/shared";
import type { LlmBundle } from "./bundle";

export function templateNotes(bundle: LlmBundle): LlmNote[] {
  const verified = new Set(bundle.facts.map((f) => f.id));
  const flagged = bundle.facts.find((f) => f.kind === "SCANNER_FLAGGED");
  const anchor = flagged ? [flagged.id] : bundle.facts.slice(0, 1).map((f) => f.id);
  if (!anchor.length) return []; // no verified fact to cite → no notes (uncited notes are never shown)

  const cite = (ids: string[]) => {
    const ok = ids.filter((id) => verified.has(id));
    return ok.length ? ok : anchor;
  };
  const notes: LlmNote[] = [];

  // 1. why the engine could not decide
  const fp = bundle.scores.fpConfidence;
  const ref = bundle.scores.reference;
  notes.push({
    text: `Left for manual review: FP confidence ${fp.score}/100, reference ${ref.score}/100. ${bundle.reasons[0] ?? ""}`.trim(),
    citedFactIds: anchor,
  });

  // 2. the strongest candidate explanation and what it still lacks
  const candidates = bundle.ruleResults.filter((r) => r.state === "UNKNOWN" || r.state === "MATCHED");
  const best = candidates.sort((a, b) => b.supports.length - a.supports.length || a.ruleId.localeCompare(b.ruleId))[0];
  if (best) {
    const gaps = best.missing.slice(0, 2).join("; ");
    notes.push({
      text: `${best.ruleId} (${best.family}) is partly supported${gaps ? `; still open: ${gaps}` : ""}.`,
      citedFactIds: cite(best.supports),
    });
  }

  // 3. refuted explanations / contradicting evidence
  for (const r of bundle.ruleResults.filter((x) => x.state === "CONTRADICTED").slice(0, 2)) {
    notes.push({ text: `${r.ruleId} (${r.family}) is contradicted by the cited evidence.`, citedFactIds: cite(r.contradicts) });
  }

  // 4. what to obtain next
  const missing = bundle.missing.slice(0, 2).map((m) => `${m.kind.toLowerCase()}: ${m.description}`);
  if (missing.length) notes.push({ text: `To decide, obtain ${missing.join("; ")}.`, citedFactIds: anchor });

  // 5. historical comparison (context only)
  const h = bundle.history.find((x) => x.relation !== "NOT_APPLICABLE");
  if (h) {
    notes.push({
      text: `${h.caseId} ${h.relation === "SUPPORTS" ? "shares" : "differs on"} the deciding detail: ${h.reason}`,
      citedFactIds: cite(h.factIds),
    });
  }
  return notes;
}
