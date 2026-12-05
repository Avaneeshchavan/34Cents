// Runs every supplied finding through P2's real engine. Offline, read-only.
// Until P3's analysis exists, the only fact is the scanner-flagged range re-read from disk,
// so these tests pin the invariants that must hold on the real data:
//   - every finding produces a valid Decision, identical on repeat (byte for byte)
//   - the flagged file and lines exist and verify (reference L = 1)
//   - without analysis facts nothing is auto-classified: all stay in manual review
// The data is located where it sits in either repo; the suite skips if it is absent.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Finding } from "@uc07/shared";
import { explainGreyZone, readLlmConfig } from "../../backend/src/llm";
import { decide } from "../../backend/src/rules";
import type { CheckInput, TaggedFact } from "../../backend/src/rules/types";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const PACKAGE = "Campus_Grad_AI_Vulnerability_Investigator";
const candidates = [
  process.env.UC07_DATA_ROOT,
  join(repoRoot, "data", PACKAGE),
  join(repoRoot, "docs", "Data and FAQs", `${PACKAGE}_upload`, PACKAGE),
].filter((p): p is string => Boolean(p));
const dataRoot = candidates.find((p) => existsSync(join(p, "02_current_vulnerabilities")));

type RawFinding = Record<string, string | number>;

/** Minimal mapping of a supplied finding JSON onto the shared Finding (P1's ingest will own this). */
function toFinding(r: RawFinding): Finding {
  const s = (k: string) => (r[k] === undefined || r[k] === "" ? null : String(r[k]));
  return {
    id: String(r.finding_id), appId: s("repository_name"), componentId: null, scanType: null,
    cwe: String(r.primary_cwe), cweName: s("cwe_name"), category: s("category_name"),
    title: s("scanner_message"), description: null,
    severity: s("scanner_severity") as Finding["severity"],
    scannerConfidence: s("scanner_confidence") as Finding["scannerConfidence"],
    scannerRuleId: s("scanner_rule_id"), file: s("file_name"),
    startLine: Number(r.start_line), endLine: Number(r.end_line),
    affectedVersion: null, remediation: null, repository: s("repository_name"), repoUrl: s("repo_url"),
    branch: s("branch_name"), commit: s("commit_hash"), sourceFolder: s("source_code_folder"), raw: r,
  };
}

/** The one fact available without analysis: the flagged range, re-read and hashed. */
function flaggedFact(root: string, f: Finding): TaggedFact[] {
  const path = join(root, f.sourceFolder ?? "", f.file ?? "");
  if (!existsSync(path)) return [];
  const text = readFileSync(path, "utf8");
  const lines = text.split(/\r?\n/);
  if (!f.startLine || !f.endLine || f.endLine > lines.length) return [];
  return [{
    id: "F1", kind: "SCANNER_FLAGGED", file: f.file, startLine: f.startLine, endLine: f.endLine,
    quote: lines.slice(f.startLine - 1, f.endLine).join("\n"), verified: true,
    sha256: createHash("sha256").update(text).digest("hex"),
    detail: "scanner-flagged range re-read from disk", producedBy: "test/supplied-cases",
  }];
}

function load(root: string): { finding: Finding; input: CheckInput }[] {
  const dir = join(root, "02_current_vulnerabilities");
  return readdirSync(dir)
    .filter((n) => n.endsWith(".json"))
    .sort()
    .map((n) => {
      const finding = toFinding(JSON.parse(readFileSync(join(dir, n), "utf8")));
      const input: CheckInput = {
        finding,
        evidence: { findingId: finding.id, facts: flaggedFact(root, finding), missing: [], provenance: [], history: [] },
        analysis: { paths: [], dependencies: [], boundaries: [] },
      };
      return { finding, input };
    });
}

describe.skipIf(!dataRoot)("supplied cases (rules engine on real findings)", () => {
  const cases = dataRoot ? load(dataRoot) : [];

  it("finds all 20 supplied findings", () => {
    expect(cases).toHaveLength(20);
  });

  it("every finding yields a valid Decision", () => {
    for (const { finding, input } of cases) {
      const d = decide(input);
      expect(d.findingId).toBe(finding.id);
      expect(d.ruleResults).toHaveLength(13);
      for (const s of [d.fpConfidence.score, d.reference.score]) {
        expect(Number.isInteger(s)).toBe(true);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(100);
      }
    }
  });

  it("flagged file and lines exist and verify for every finding (reference L = 1)", () => {
    for (const { finding, input } of cases) {
      expect(input.evidence.facts, finding.id).toHaveLength(1);
      const L = decide(input).reference.factors.find((f) => f.name.startsWith("L"))!;
      expect(L.value, finding.id).toBe(1);
    }
  });

  it("is deterministic: same input twice gives byte-identical output", () => {
    const run = () => JSON.stringify(cases.map(({ input }) => decide(input)));
    expect(run()).toBe(run());
  });

  it("without analysis facts nothing is auto-classified (all stay in manual review)", () => {
    for (const { finding, input } of cases) {
      const d = decide(input);
      expect(d.recommendation, finding.id).toBe("NEEDS_MORE_EVIDENCE");
      expect(d.greyZone).toBe(true);
    }
  });

  it("the applicable rule for each CWE is evaluated, not skipped", () => {
    const expected: Record<string, string> = {
      "89": "R03", "22": "R04", "79": "R05", "601": "R06", "434": "R07",
      "532": "R08", "798": "R09", "862": "R10", "285": "R10", "306": "R11",
    };
    for (const { finding, input } of cases) {
      const rule = expected[finding.cwe];
      expect(rule, `no rule mapped for CWE-${finding.cwe}`).toBeDefined();
      const r = decide(input).ruleResults.find((x) => x.ruleId === rule)!;
      expect(r.state, finding.id).not.toBe("NOT_APPLICABLE");
    }
  });
});

describe.skipIf(!dataRoot)("LLM stays offline by default on real findings", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("with no LLM settings the provider is off and the network is never touched", async () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error("network must not be used")));
    vi.stubGlobal("fetch", fetchSpy);
    const { finding, input } = load(dataRoot!)[0];
    const decision = decide(input);
    const report = await explainGreyZone(
      { finding, scannerRule: null, evidence: input.evidence, decision },
      { config: readLlmConfig({}) },
    );
    expect(report?.provider).toBe("off");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
