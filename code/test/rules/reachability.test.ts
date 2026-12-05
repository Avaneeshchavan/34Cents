// Required by plan/02 v1.1 "Reachability requirement": the likely-FP class must be
// reachable on ZIP-shaped findings whose provenance can't be attested, and must not be
// reached when any decisive predicate is unverified.

import { describe, expect, it } from "vitest";
import { decide } from "../../backend/src/rules";
import { loadConfig } from "../../backend/src/rules/config";
import { authFilterProtectedPattern, input } from "./fixtures";

const cfg = loadConfig();

describe("reachability (plan/02 v1.1)", () => {
  it("(1) structurally complete exclusion, all seven provenance items NOT_PROVIDED → LIKELY_FALSE_POSITIVE", () => {
    const p = authFilterProtectedPattern();
    const d = decide(input(p.finding, p.facts, p.paths, { provenance: [] }), cfg);
    expect(d.fpConfidence.score).toBe(92); // 100 − 8 (cap)
    expect(d.reference.score).toBeGreaterThanOrEqual(cfg.scores.thresholds.referenceFpMin);
    expect(d.recommendation).toBe("LIKELY_FALSE_POSITIVE");
  });

  const decisive = ["authn:registered", "authn:route-verb-match", "authn:rejects-before-handler", "binds:flagged", "assumption:ordering-activation-known"];
  it.each(decisive)("(2) same finding with %s unverified → not LIKELY_FALSE_POSITIVE", (tag) => {
    const p = authFilterProtectedPattern();
    const facts = p.facts.map((f) => (f.tags?.includes(tag) ? { ...f, tags: f.tags.filter((t) => t !== tag) } : f));
    const d = decide(input(p.finding, facts, p.paths), cfg);
    expect(d.recommendation).not.toBe("LIKELY_FALSE_POSITIVE");
  });

  it("(2) same finding with the protecting route missing → not LIKELY_FALSE_POSITIVE", () => {
    const p = authFilterProtectedPattern();
    const d = decide(input(p.finding, p.facts, []), cfg);
    expect(d.recommendation).not.toBe("LIKELY_FALSE_POSITIVE");
  });
});
