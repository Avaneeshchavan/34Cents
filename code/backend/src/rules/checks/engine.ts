// Owner: P2. Generic evaluator: one RuleSpec (from config/rules.json) + facts → CheckOutcome.
// No rule is special-cased by case ID, path or class name (AGENTS.md rule 6).

import type { FlowPath } from "@uc07/shared";
import type {
  AdverseSignals,
  CheckInput,
  CheckOutcome,
  EngineConfig,
  FactMatcher,
  PredicateResult,
  PredicateSpec,
  RuleSpec,
  TaggedFact,
} from "../types";

export const tagsOf = (f: TaggedFact): string[] => f.tags ?? [];

/** A fact only counts as evidence when P3 re-read its quote from disk and it matched. */
export const isVerified = (f: TaggedFact): boolean => f.verified === true && f.quote !== null;

function matches(f: TaggedFact, m: FactMatcher): boolean {
  if (m.kind && f.kind !== m.kind) return false;
  const tags = tagsOf(f);
  return (m.tags ?? []).every((t) => tags.includes(t));
}

/** VERIFIED if a verified fact matches; UNVERIFIED_QUOTE if only unverified facts match; else ABSENT. */
export function evaluatePredicate(spec: PredicateSpec, facts: TaggedFact[]): PredicateResult {
  const hits = facts.filter((f) => spec.anyOf.some((m) => matches(f, m)));
  const verified = hits.filter(isVerified);
  const status = verified.length ? "VERIFIED" : hits.length ? "UNVERIFIED_QUOTE" : "ABSENT";
  return {
    id: spec.id,
    description: spec.description,
    status,
    factIds: (verified.length ? verified : hits).map((f) => f.id),
  };
}

export function ruleApplies(rule: RuleSpec, input: CheckInput, facts: TaggedFact[]): { applies: boolean; why: string } {
  const cwe = String(input.finding.cwe);
  if (!rule.cwes.includes("*") && !rule.cwes.includes(cwe)) {
    return { applies: false, why: `CWE-${cwe} not in ${rule.cwes.join(", ")}` };
  }
  if (rule.premiseTags.length) {
    const premise = facts.some((f) => isVerified(f) && rule.premiseTags.some((t) => tagsOf(f).includes(t)));
    if (!premise) return { applies: false, why: `premise not evidenced (${rule.premiseTags.join(" / ")})` };
  }
  return { applies: true, why: "" };
}

/** Adverse facts are evaluated across all rules, not per rule (plan/02). */
export function adverseSignals(input: CheckInput, cfg: EngineConfig): AdverseSignals {
  const t = cfg.scores.adverseTags;
  const facts = input.evidence.facts as TaggedFact[];
  const ids = (tag: string) => facts.filter((f) => isVerified(f) && tagsOf(f).includes(tag)).map((f) => f.id);

  // reachable + unprotected: an explicit P3 fact, or a verified CONTROL_MISSING fact
  // together with a complete path that reaches the flagged code with no control on it.
  const reachable = ids(t.reachableUnprotected);
  const unguarded = input.analysis.paths.some((p) => p.complete && p.reachesFlagged && p.controlFactIds.length === 0);
  if (unguarded) {
    reachable.push(...facts.filter((f) => isVerified(f) && f.kind === "CONTROL_MISSING").map((f) => f.id));
  }
  return {
    unresolvedContradiction: ids(t.unresolvedContradiction),
    concreteBypass: ids(t.concreteBypass),
    reachableUnprotected: [...new Set(reachable)],
  };
}

/** Path coverage P on [0,1]. Unknown frontiers (incomplete paths) count as uncovered. */
function pathCoverage(
  rule: RuleSpec,
  paths: FlowPath[],
  supportIds: Set<string>,
  facts: TaggedFact[],
  S: number,
  cfg: EngineConfig,
  notes: string[],
): { P: number; protected: number; total: number } {
  if (rule.pathMode === "none") {
    // Artifact-level rules (secrets, manifests, config selectors): coverage = predicates covered.
    return { P: S, protected: 0, total: 0 };
  }
  if (rule.pathMode === "exclusion") {
    // Routes into the artifact must NOT reach the flagged code.
    const total = paths.length;
    if (total === 0) {
      const branchProof = facts.some(
        (f) => isVerified(f) && supportIds.has(f.id) && tagsOf(f).includes(cfg.scores.adverseTags.noRouteNeeded),
      );
      if (branchProof) notes.push("Exclusion proven without enumerating routes (branch/artifact proof).");
      else notes.push("No routes enumerated: exclusion coverage cannot be shown.");
      return { P: branchProof ? 1 : 0, protected: branchProof ? 1 : 0, total: branchProof ? 1 : 0 };
    }
    const excluded = paths.filter((p) => p.complete && !p.reachesFlagged).length;
    if (paths.some((p) => p.complete && p.reachesFlagged)) notes.push("A complete route reaches the flagged code.");
    return { P: excluded / total, protected: excluded, total };
  }
  // flow: every entry→flagged route (plus unknown frontiers) must carry a supporting control
  const routes = paths.filter((p) => p.reachesFlagged || !p.complete);
  if (routes.length === 0) {
    notes.push("No route to the flagged code enumerated: protection coverage is 0.");
    return { P: 0, protected: 0, total: 0 };
  }
  const prot = routes.filter(
    (p) => p.complete && p.reachesFlagged && p.controlFactIds.some((id) => supportIds.has(id)),
  ).length;
  if (prot < routes.length) notes.push(`${routes.length - prot} of ${routes.length} route(s) not shown protected.`);
  return { P: prot / routes.length, protected: prot, total: routes.length };
}

export function runCheck(rule: RuleSpec, input: CheckInput, cfg: EngineConfig): CheckOutcome {
  const facts = input.evidence.facts as TaggedFact[];
  const w = cfg.scores.fp.weights;
  const base: CheckOutcome = {
    ruleId: rule.id,
    family: rule.family,
    title: rule.title,
    state: "NOT_APPLICABLE",
    supports: [],
    contradicts: [],
    assumptions: rule.assumptions.map((a) => a.text),
    missing: [],
    predicates: [],
    disqualifiersFound: [],
    assumptionsEstablished: [],
    factors: { S: 0, P: 0, E: 0, D: 0 },
    provisional: 0,
    paths: { protected: 0, total: 0 },
    roles: rule.roles,
    notes: [],
  };

  const scope = ruleApplies(rule, input, facts);
  if (!scope.applies) return { ...base, notes: [scope.why] };

  const predicates = rule.required.map((p) => evaluatePredicate(p, facts));
  const disq = rule.disqualifiers.map((p) => evaluatePredicate(p, facts)).filter((r) => r.status === "VERIFIED");
  const verifiedPreds = predicates.filter((p) => p.status === "VERIFIED");
  const supportIds = new Set(verifiedPreds.flatMap((p) => p.factIds));
  const notes: string[] = [];

  const S = rule.required.length ? verifiedPreds.length / rule.required.length : 0;
  const cov = pathCoverage(rule, input.analysis.paths, supportIds, facts, S, cfg, notes);

  const bindsTag = cfg.scores.adverseTags.bindsFlagged;
  const E = facts.some((f) => isVerified(f) && supportIds.has(f.id) && tagsOf(f).includes(bindsTag)) ? 1 : 0;

  const prefix = cfg.scores.adverseTags.assumptionPrefix;
  const established = rule.assumptions
    .filter((a) => facts.some((f) => isVerified(f) && tagsOf(f).includes(`${prefix}${a.id}`)))
    .map((a) => a.id);
  const D = rule.assumptions.length === 0 || established.length === rule.assumptions.length ? 1 : 0;

  const missing = [
    ...predicates.filter((p) => p.status === "ABSENT").map((p) => `${p.id}: no fact shows "${p.description}"`),
    ...predicates
      .filter((p) => p.status === "UNVERIFIED_QUOTE")
      .map((p) => `${p.id}: cited quote not verified (${p.factIds.join(", ")})`),
    ...rule.assumptions.filter((a) => !established.includes(a.id)).map((a) => `assumption not established: ${a.text}`),
  ];
  if (!E && verifiedPreds.length) missing.push("control/exclusion not shown to bind to the exact flagged operation");

  let state: CheckOutcome["state"];
  if (disq.length) state = "CONTRADICTED";
  else if (S === 1 && cov.P === 1 && E === 1 && D === 1) state = "MATCHED";
  else if (verifiedPreds.length || predicates.some((p) => p.status === "UNVERIFIED_QUOTE")) state = "UNKNOWN";
  else state = "NOT_MATCHED";

  // A refuted candidate cannot support FP: its provisional weight is zero.
  const factors = state === "CONTRADICTED" || state === "NOT_MATCHED" ? { S: 0, P: 0, E: 0, D: 0 } : { S, P: cov.P, E, D };
  const provisional = w.S * factors.S + w.P * factors.P + w.E * factors.E + w.D * factors.D;

  return {
    ...base,
    state,
    supports: [...supportIds],
    contradicts: [...new Set(disq.flatMap((d) => d.factIds))],
    missing,
    predicates,
    disqualifiersFound: disq,
    assumptionsEstablished: established,
    factors,
    provisional,
    paths: { protected: cov.protected, total: cov.total },
    notes: [...notes, ...disq.map((d) => `refuted by ${d.id}: ${d.description}`)],
  };
}
