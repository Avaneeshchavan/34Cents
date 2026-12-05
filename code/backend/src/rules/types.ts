// Owner: P2. Types local to the rules lane. They extend the shared contracts
// additively, so nothing in code/shared/ changes until the team agrees.

import type {
  AnalysisResult,
  EvidenceSet,
  Fact,
  FactKind,
  Finding,
  MissingInfo,
  RuleResult,
} from "@uc07/shared";

/**
 * A fact as P3 may emit it: the shared Fact plus `tags` saying what it proves
 * (vocabulary in checks/FACT_TAGS.md). Untagged facts still count by `kind`.
 */
export type TaggedFact = Fact & { tags?: string[] };

/** MissingInfo plus an optional flag P3 sets when the gap blocks a decision. */
export type FlaggedMissing = MissingInfo & { critical?: boolean };

/** Everything a check needs for one finding. */
export interface CheckInput {
  finding: Finding;
  evidence: EvidenceSet;
  analysis: AnalysisResult;
}

// ───────────── config shapes (backend/config/*.json) ─────────────

export interface FactMatcher {
  kind?: FactKind;
  tags?: string[]; // all must be present on the fact
}

export interface PredicateSpec {
  id: string;
  description: string;
  anyOf: FactMatcher[];
}

export interface RuleSpec {
  id: string;
  family: string;
  title: string;
  cwes: string[]; // ["*"] = any CWE
  premiseTags: string[]; // rule applies only if a verified fact carries one of these
  pathMode: "flow" | "exclusion" | "none";
  required: PredicateSpec[];
  disqualifiers: PredicateSpec[];
  assumptions: { id: string; text: string }[];
  roles: string[];
  grounding: string;
}

export interface RulesConfig {
  version: string;
  rules: RuleSpec[];
}

export interface ScoresConfig {
  version: string;
  fp: {
    weights: { S: number; P: number; E: number; D: number };
    provenanceItems: string[];
    provenanceAbsentPenalty: number;
    provenanceAbsentCap: number;
    provenanceContradictedPenalty: number;
    provenanceContradictedCap: number;
    contradictionCap: number;
    bypassCap: number;
  };
  reference: {
    weights: { Q: number; L: number; C: number; A: number; V: number };
    baseRoles: string[];
    pdfFields: (keyof Finding)[];
    missingPdfFieldPenalty: number;
    missingPdfFieldCap: number;
    criticalArtifactPenalty: number;
    criticalArtifactCap: number;
    failedProbePenalty: number;
  };
  thresholds: { fpMin: number; referenceFpMin: number; validFpMax: number; referenceValidMin: number };
  display: Record<string, string>;
  adverseTags: {
    unresolvedContradiction: string;
    concreteBypass: string;
    reachableUnprotected: string;
    bindsFlagged: string;
    noRouteNeeded: string;
    assumptionPrefix: string;
  };
  roleByKind: Record<FactKind, string>;
}

export interface EngineConfig {
  rules: RulesConfig;
  scores: ScoresConfig;
  hash: string; // sha256 of both configs: same hash + same facts = same result
}

// ───────────── check output ─────────────

export interface PredicateResult {
  id: string;
  description: string;
  status: "VERIFIED" | "UNVERIFIED_QUOTE" | "ABSENT";
  factIds: string[];
}

/**
 * RuleResult (shared) plus the factors scoring needs. Assignable to RuleResult,
 * so Decision.ruleResults can hold it unchanged.
 */
export interface CheckOutcome extends RuleResult {
  title: string;
  predicates: PredicateResult[];
  disqualifiersFound: PredicateResult[];
  assumptionsEstablished: string[];
  factors: { S: number; P: number; E: number; D: number };
  provisional: number; // 40S + 30P + 20E + 10D, used to pick the strongest explanation
  paths: { protected: number; total: number };
  roles: string[];
  notes: string[];
}

/** Facts that matter across all rules (adverse evidence is never rule-local). */
export interface AdverseSignals {
  unresolvedContradiction: string[]; // fact ids
  concreteBypass: string[];
  reachableUnprotected: string[];
}
