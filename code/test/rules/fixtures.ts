// Hand-made fact fixtures for the rules lane (P2). They stand in for P3's EvidenceSet
// until analysis/evidence/ exists. Names describe patterns, never case IDs.

import type { AnalysisResult, EvidenceSet, FactKind, Finding, FlowPath, ProvenanceItem } from "@uc07/shared";
import type { CheckInput, FlaggedMissing, TaggedFact } from "../../backend/src/rules/types";

/** Shaped like a finding from the supplied ZIP: no component, scan type, description, version or remediation. */
export function zipFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    id: "FIXTURE-1",
    appId: "sample-service",
    componentId: null,
    scanType: null,
    cwe: "306",
    cweName: "Missing Authentication for Critical Function",
    category: "Authentication",
    title: "Externally reachable state-changing endpoint declares no authentication requirement.",
    description: null,
    severity: "HIGH",
    scannerConfidence: "high",
    scannerRuleId: "CWE-306-SYNTH",
    file: "Handler.java",
    startLine: 22,
    endLine: 26,
    affectedVersion: null,
    remediation: null,
    repository: "sample-service",
    repoUrl: "https://example.invalid/sample-service.git",
    branch: "training/sample",
    commit: "0".repeat(40),
    sourceFolder: "03_source_code/FIXTURE-1",
    raw: {},
    ...overrides,
  };
}

let seq = 0;
export function fact(
  kind: FactKind,
  tags: string[] = [],
  opts: Partial<TaggedFact> = {},
): TaggedFact {
  seq += 1;
  return {
    id: opts.id ?? `F${seq}`,
    kind,
    file: "Handler.java",
    startLine: 10,
    endLine: 12,
    quote: "// quoted lines",
    verified: true,
    sha256: "a".repeat(64),
    detail: `${kind} ${tags.join(" ")}`.trim(),
    producedBy: "test/fixtures",
    tags,
    ...opts,
  };
}

export const flaggedFact = (f: Finding, opts: Partial<TaggedFact> = {}) =>
  fact("SCANNER_FLAGGED", [], { file: f.file, startLine: f.startLine, endLine: f.endLine, ...opts });

export function path(entry: string, reachesFlagged: boolean, complete: boolean, controlFactIds: string[] = []): FlowPath {
  return { id: `P-${entry}`, entryMethodId: entry, steps: [], reachesFlagged, complete, controlFactIds };
}

export function provenance(state: ProvenanceItem["state"], names: ProvenanceItem["name"][] = []): ProvenanceItem[] {
  return names.map((name) => ({ name, state, basis: "fixture" }));
}

export function input(
  finding: Finding,
  facts: TaggedFact[],
  paths: FlowPath[] = [],
  extra: { missing?: FlaggedMissing[]; provenance?: ProvenanceItem[] } = {},
): CheckInput {
  const evidence: EvidenceSet = {
    findingId: finding.id,
    facts,
    missing: extra.missing ?? [],
    provenance: extra.provenance ?? [],
    history: [],
  };
  const analysis: AnalysisResult = { paths, dependencies: [], boundaries: [] };
  return { finding, evidence, analysis };
}

// ───────────── reusable patterns ─────────────

/** Authentication filter registered on the handler's exact route, rejecting before it runs. */
export function authFilterProtectedPattern(finding = zipFinding()) {
  const flagged = flaggedFact(finding);
  const entry = fact("ENTRY_POINT", [], { detail: "@PostMapping handler" });
  const filter = fact("CONTROL_PRESENT", [
    "authn:registered",
    "authn:route-verb-match",
    "authn:rejects-before-handler",
    "binds:flagged",
    "assumption:ordering-activation-known",
  ]);
  const registration = fact("CONFIG", [], { detail: "FilterRegistrationBean url pattern" });
  const facts = [flagged, entry, filter, registration];
  const paths = [path("Handler#ingest", true, true, [filter.id])];
  return { finding, facts, paths, ids: { flagged, entry, filter, registration } };
}
