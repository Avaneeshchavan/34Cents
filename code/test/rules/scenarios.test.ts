// End-to-end decisions on hand-made fact patterns (one per demo scenario).
// Patterns mirror idioms in the supplied code; verdicts come only from the facts.

import { describe, expect, it } from "vitest";
import { decide } from "../../backend/src/rules";
import { loadConfig } from "../../backend/src/rules/config";
import { authFilterProtectedPattern, fact, flaggedFact, input, path, zipFinding } from "./fixtures";

const cfg = loadConfig();

describe("scenarios", () => {
  it("likely FP: authentication filter verified on the only route", () => {
    const p = authFilterProtectedPattern();
    const d = decide(input(p.finding, p.facts, p.paths), cfg);
    expect(d.recommendation).toBe("LIKELY_FALSE_POSITIVE");
    expect(d.greyZone).toBe(false);
    expect(d.ruleResults.find((r) => r.ruleId === "R11")!.state).toBe("MATCHED");
  });

  it("likely valid: literal credential reaches the setter, unused properties class beside it", () => {
    const f = zipFinding({ cwe: "798", scannerRuleId: "CWE-798-SYNTH", file: "DataSourceConfig.java", startLine: 13, endLine: 14 });
    const facts = [
      flaggedFact(f, { file: "DataSourceConfig.java" }),
      fact("ENTRY_POINT", [], { detail: "@Bean factory method" }),
      fact("CONFIG", ["secret:setter-traced"], { detail: "setPassword(DB_PASSWORD)" }),
      fact("CONTROL_MISSING", ["secret:literal-reaches-setter", "defect:reachable-unprotected"], { detail: "literal constant passed to setter" }),
      fact("CONFIG", [], { detail: "@ConfigurationProperties record exists but is not used by the setter" }),
    ];
    const d = decide(input(f, facts, [path("Config#dataSource", true, true)]), cfg);
    expect(d.ruleResults.find((r) => r.ruleId === "R09")!.state).toBe("CONTRADICTED");
    expect(d.fpConfidence.score).toBe(0);
    expect(d.recommendation).toBe("LIKELY_VALID_DEFECT");
  });

  it("manual review: protective chain exists but the property selecting it is not provided", () => {
    const p = authFilterProtectedPattern();
    // same filter facts, but activation/ordering cannot be established
    const facts = p.facts.map((f) =>
      f.kind === "CONTROL_PRESENT" ? { ...f, tags: f.tags!.filter((t) => !t.startsWith("assumption:")) } : f,
    );
    facts.push(fact("CONFIG", ["premise:conditional-config"], { detail: "two mutually exclusive chains selected by a property" }));
    const missing = [{ kind: "CONFIG" as const, description: "value of the selecting property", critical: true }];
    const d = decide(input(p.finding, facts, p.paths, { missing }), cfg);
    expect(d.ruleResults.find((r) => r.ruleId === "R11")!.state).toBe("UNKNOWN");
    expect(d.ruleResults.find((r) => r.ruleId === "R13")!.state).toBe("NOT_MATCHED");
    expect(d.recommendation).toBe("NEEDS_MORE_EVIDENCE");
    expect(d.greyZone).toBe(true);
    expect(d.reasons.join(" ")).toMatch(/not verified on every predicate/);
  });

  it("unresolved contradiction always goes to manual review, FP capped at 45", () => {
    const p = authFilterProtectedPattern();
    const facts = [...p.facts, fact("CONFIG", ["contradiction:unresolved"])];
    const d = decide(input(p.finding, facts, p.paths), cfg);
    expect(d.fpConfidence.score).toBe(45);
    expect(d.recommendation).toBe("NEEDS_MORE_EVIDENCE");
  });

  it("verified bypass caps FP at 20", () => {
    const p = authFilterProtectedPattern();
    const facts = [...p.facts, fact("CONTROL_INSUFFICIENT", ["bypass:verified"])];
    expect(decide(input(p.finding, facts, p.paths), cfg).fpConfidence.score).toBe(20);
  });

  it("missing evidence alone never makes a finding likely valid", () => {
    const f = zipFinding({ cwe: "89", scannerRuleId: "CWE-89-SYNTH" });
    const d = decide(input(f, [flaggedFact(f)]), cfg);
    expect(d.fpConfidence.score).toBeLessThanOrEqual(cfg.scores.thresholds.validFpMax);
    expect(d.recommendation).toBe("NEEDS_MORE_EVIDENCE");
  });
});
