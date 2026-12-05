import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { evaluatePredicate, runCheck, runChecks, strongestCandidate } from "../../backend/src/rules/checks";
import { loadConfig } from "../../backend/src/rules/config";
import { authFilterProtectedPattern, fact, input, path, zipFinding } from "./fixtures";

const cfg = loadConfig();
const rule = (id: string) => cfg.rules.rules.find((r) => r.id === id)!;

describe("rule catalogue (backend/config/rules.json)", () => {
  it("has R01–R13 with unique ids and the PDF's seven families", () => {
    const ids = cfg.rules.rules.map((r) => r.id);
    expect(ids).toEqual(Array.from({ length: 13 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`));
    const families = new Set(cfg.rules.rules.map((r) => r.family[0]));
    expect([...families].sort()).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
  });

  it("weights add up to 100 for both scores", () => {
    const fp = Object.values(cfg.scores.fp.weights).reduce((a, b) => a + b, 0);
    const ref = Object.values(cfg.scores.reference.weights).reduce((a, b) => a + b, 0);
    expect([fp, ref]).toEqual([100, 100]);
  });

  it("every tag used by a rule is documented in FACT_TAGS.md", () => {
    const doc = readFileSync(
      fileURLToPath(new URL("../../backend/src/rules/checks/FACT_TAGS.md", import.meta.url)),
      "utf8",
    );
    const tags = new Set<string>();
    for (const r of cfg.rules.rules) {
      r.premiseTags.forEach((t) => tags.add(t));
      for (const p of [...r.required, ...r.disqualifiers]) for (const m of p.anyOf) (m.tags ?? []).forEach((t) => tags.add(t));
      r.assumptions.forEach((a) => tags.add(`assumption:${a.id}`));
    }
    Object.values(cfg.scores.adverseTags).filter((t) => t !== "assumption:").forEach((t) => tags.add(t));
    const undocumented = [...tags].filter((t) => !doc.includes(`\`${t}\``));
    expect(undocumented).toEqual([]);
  });
});

describe("predicates", () => {
  const spec = rule("R11").required[0];
  it("VERIFIED only from a verified quote", () => {
    expect(evaluatePredicate(spec, [fact("CONTROL_PRESENT", ["authn:registered"])]).status).toBe("VERIFIED");
  });
  it("UNVERIFIED_QUOTE when the matching fact's quote did not verify", () => {
    const f = fact("CONTROL_PRESENT", ["authn:registered"], { verified: false });
    expect(evaluatePredicate(spec, [f]).status).toBe("UNVERIFIED_QUOTE");
  });
  it("kind must match when the matcher names one", () => {
    expect(evaluatePredicate(spec, [fact("CONFIG", ["authn:registered"])]).status).toBe("ABSENT");
  });
});

describe("check states", () => {
  it("NOT_APPLICABLE outside the rule's CWEs", () => {
    const { finding, facts, paths } = authFilterProtectedPattern(zipFinding({ cwe: "89" }));
    expect(runCheck(rule("R11"), input(finding, facts, paths), cfg).state).toBe("NOT_APPLICABLE");
  });

  it("premise rules (R12, R13) stay NOT_APPLICABLE without their premise fact", () => {
    const { finding, facts, paths } = authFilterProtectedPattern();
    const out = runChecks(input(finding, facts, paths), cfg);
    expect(out.find((o) => o.ruleId === "R12")!.state).toBe("NOT_APPLICABLE");
    expect(out.find((o) => o.ruleId === "R13")!.state).toBe("NOT_APPLICABLE");
  });

  it("MATCHED when predicates, paths, binding and assumptions are all verified", () => {
    const { finding, facts, paths } = authFilterProtectedPattern();
    const o = runCheck(rule("R11"), input(finding, facts, paths), cfg);
    expect(o.state).toBe("MATCHED");
    expect(o.factors).toEqual({ S: 1, P: 1, E: 1, D: 1 });
    expect(o.provisional).toBe(100);
  });

  it("UNKNOWN when one route to the flagged code is not protected", () => {
    const p = authFilterProtectedPattern();
    const paths = [...p.paths, path("Other#call", true, true, [])];
    const o = runCheck(rule("R11"), input(p.finding, p.facts, paths), cfg);
    expect(o.state).toBe("UNKNOWN");
    expect(o.factors.P).toBe(0.5);
  });

  it("an unknown frontier (incomplete path) counts as uncovered", () => {
    const p = authFilterProtectedPattern();
    const paths = [...p.paths, path("Dynamic#entry", false, false, [])];
    expect(runCheck(rule("R11"), input(p.finding, p.facts, paths), cfg).factors.P).toBe(0.5);
  });

  it("CONTRADICTED (refuted) when a disqualifier is verified; refuted rules give zero weight", () => {
    const p = authFilterProtectedPattern();
    const permissive = fact("CONFIG", ["authn:permissive-chain"]);
    const o = runCheck(rule("R11"), input(p.finding, [...p.facts, permissive], p.paths), cfg);
    expect(o.state).toBe("CONTRADICTED");
    expect(o.contradicts).toContain(permissive.id);
    expect(o.provisional).toBe(0);
  });

  it("a properties class merely existing never supports the externalized-secret rule", () => {
    const f = zipFinding({ cwe: "798", scannerRuleId: "CWE-798-SYNTH" });
    const props = fact("CONFIG", [], { detail: "@ConfigurationProperties record present" });
    const o = runCheck(rule("R09"), input(f, [props]), cfg);
    expect(o.state).toBe("NOT_MATCHED");
    expect(o.supports).toEqual([]);
  });
});

describe("strongest candidate", () => {
  it("never picks a refuted rule and breaks ties by rule id", () => {
    const base = { family: "x", title: "x", supports: [], contradicts: [], assumptions: [], missing: [], predicates: [], disqualifiersFound: [], assumptionsEstablished: [], factors: { S: 1, P: 1, E: 1, D: 1 }, paths: { protected: 0, total: 0 }, roles: [], notes: [] };
    const picked = strongestCandidate([
      { ...base, ruleId: "R05", state: "UNKNOWN", provisional: 70 },
      { ...base, ruleId: "R03", state: "UNKNOWN", provisional: 70 },
      { ...base, ruleId: "R01", state: "CONTRADICTED", provisional: 100 },
    ]);
    expect(picked?.ruleId).toBe("R03");
  });
});
