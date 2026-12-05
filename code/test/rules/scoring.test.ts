import { describe, expect, it } from "vitest";
import { decide } from "../../backend/src/rules";
import { loadConfig, makeConfig } from "../../backend/src/rules/config";
import { fpConfidence } from "../../backend/src/rules/scoring";
import type { CheckOutcome } from "../../backend/src/rules/types";
import { authFilterProtectedPattern, fact, input, provenance, zipFinding } from "./fixtures";

const cfg = loadConfig();
const none = { unresolvedContradiction: [], concreteBypass: [], reachableUnprotected: [] };

function outcome(factors: CheckOutcome["factors"]): CheckOutcome {
  return {
    ruleId: "R99", family: "x", title: "x", state: "MATCHED", supports: [], contradicts: [], assumptions: [], missing: [],
    predicates: [], disqualifiersFound: [], assumptionsEstablished: [], factors, provisional: 0,
    paths: { protected: 0, total: 0 }, roles: [], notes: [],
  };
}

describe("FP confidence", () => {
  const ev = (prov = provenance("VERIFIED", ["version", "branch", "commit", "deploymentProfile", "inventory", "scannerLocation"])) =>
    input(zipFinding(), [], [], { provenance: prov }).evidence;

  it("plan/02 abstract example: complete exclusion, two items not provided → 96", () => {
    const prov = provenance("VERIFIED", ["version", "commit", "deploymentProfile", "inventory", "scannerLocation"]);
    // repository is not in the shared ProvenanceItem union yet → NOT_PROVIDED; branch not provided
    expect(fpConfidence(outcome({ S: 1, P: 1, E: 1, D: 1 }), ev(prov), none, cfg).score).toBe(96);
  });

  it("40S + 30P + 20E + 10D, floored once", () => {
    const b = fpConfidence(outcome({ S: 2 / 3, P: 0.5, E: 0, D: 1 }), ev(), none, cfg);
    // 26.67 + 15 + 0 + 10 − 2 (repository not provided) = 49.67 → 49
    expect(b.score).toBe(49);
    expect(b.factors.map((f) => f.weight)).toEqual([40, 30, 20, 10]);
  });

  it("not-provided provenance costs 2 each, capped at 8; contradicted costs 5 each, capped at 15", () => {
    expect(fpConfidence(outcome({ S: 1, P: 1, E: 1, D: 1 }), ev([]), none, cfg).score).toBe(92);
    const contradicted = provenance("CONTRADICTED", ["version", "branch", "commit", "deploymentProfile"]);
    expect(fpConfidence(outcome({ S: 1, P: 1, E: 1, D: 1 }), ev(contradicted), none, cfg).score).toBe(100 - 6 - 15);
  });

  it("caps: unresolved contradiction 45, verified bypass 20", () => {
    const full = outcome({ S: 1, P: 1, E: 1, D: 1 });
    expect(fpConfidence(full, ev(), { ...none, unresolvedContradiction: ["F1"] }, cfg).score).toBe(45);
    expect(fpConfidence(full, ev(), { ...none, concreteBypass: ["F1"] }, cfg).score).toBe(20);
  });

  it("no supporting candidate gives four zeros", () => {
    expect(fpConfidence(null, ev(), none, cfg).factors.every((f) => f.value === 0)).toBe(true);
  });
});

describe("reference score", () => {
  it("rewards verified citations, exact location, traced routes and artifact roles", () => {
    const p = authFilterProtectedPattern();
    const d = decide(input(p.finding, p.facts, p.paths), cfg);
    const v = Object.fromEntries(d.reference.factors.map((f) => [f.name[0], f.value]));
    expect(v).toMatchObject({ Q: 1, L: 1, C: 1, A: 1, V: 0 });
    // 85 − 5 missing PDF fields (componentId, scanType, description, affectedVersion, remediation)
    expect(d.reference.score).toBe(80);
  });

  it("a wrong scanner range halves L", () => {
    const p = authFilterProtectedPattern();
    const facts = p.facts.map((f) => (f.kind === "SCANNER_FLAGGED" ? { ...f, startLine: 21 } : f));
    const d = decide(input(p.finding, facts, p.paths), cfg);
    expect(d.reference.factors.find((f) => f.name.startsWith("L"))!.value).toBe(0.5);
  });

  it("decision-critical missing artifacts cost 5 each (cap 15); irrelevant gaps cost nothing", () => {
    const p = authFilterProtectedPattern();
    const missing = [
      { kind: "CONFIG" as const, description: "a", critical: true },
      { kind: "CODE" as const, description: "b", critical: true },
      { kind: "DEPENDENCY" as const, description: "c", critical: true },
      { kind: "DEPENDENCY" as const, description: "d", critical: true },
      { kind: "DEPENDENCY" as const, description: "irrelevant import" },
    ];
    const d = decide(input(p.finding, p.facts, p.paths, { missing }), cfg);
    expect(d.reference.score).toBe(80 - 15);
  });

  it("a candidate citing unverified quotes fails the probe (−10)", () => {
    const p = authFilterProtectedPattern();
    const facts = p.facts.map((f) => (f.kind === "CONTROL_PRESENT" ? { ...f, verified: false } : f));
    const d = decide(input(p.finding, facts, p.paths), cfg);
    expect(d.reference.penalties.some((x) => x.points === -10)).toBe(true);
  });

  it("missing PDF fields cost 1 each, capped at 8", () => {
    const p = authFilterProtectedPattern(
      zipFinding({ appId: null, title: null, severity: null, scannerConfidence: null, startLine: 22 }),
    );
    const d = decide(input(p.finding, p.facts, p.paths), cfg);
    expect(d.reference.penalties.find((x) => x.name.startsWith("missing PDF"))!.points).toBe(-8);
  });
});

describe("reproducibility", () => {
  it("same facts + same config → identical decision, with the config hash attached", () => {
    const p = authFilterProtectedPattern();
    const a = decide(input(p.finding, p.facts, p.paths), cfg);
    const b = decide(input(p.finding, p.facts, p.paths), cfg);
    expect(a).toEqual(b);
    expect(a.fpConfidence.configHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("changing a weight changes the config hash", () => {
    const changed = makeConfig(cfg.rules, { ...cfg.scores, thresholds: { ...cfg.scores.thresholds, fpMin: 81 } });
    expect(changed.hash).not.toBe(cfg.hash);
  });

  it("no case-ID, path or class-name shortcuts: renaming everything changes nothing", () => {
    const p = authFilterProtectedPattern();
    const renamed = { ...p.finding, id: "CASE-001", file: "Other.java", repository: "x", appId: "x" };
    const facts = p.facts.map((f) => ({ ...f, file: "Other.java" }));
    const a = decide(input(p.finding, p.facts, p.paths), cfg);
    const b = decide(input(renamed, facts, p.paths), cfg);
    expect([b.recommendation, b.fpConfidence.score, b.reference.score]).toEqual([
      a.recommendation, a.fpConfidence.score, a.reference.score,
    ]);
  });

  it("unverified facts never count as evidence", () => {
    const p = authFilterProtectedPattern();
    const facts = p.facts.map((f) => ({ ...f, verified: false }));
    const d = decide(input(p.finding, facts, p.paths), cfg);
    expect(d.recommendation).toBe("NEEDS_MORE_EVIDENCE");
    expect(d.fpConfidence.score).toBeLessThan(cfg.scores.thresholds.fpMin);
    expect(fact).toBeDefined();
  });
});
