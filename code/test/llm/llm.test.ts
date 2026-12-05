// P4 tests. Offline: no real network. Decisions come from P2's real engine on hand-made facts.

import { describe, expect, it } from "vitest";
import type { LlmReport } from "@uc07/shared";
import { explainGreyZone, httpProvider, readLlmConfig, redact, stubProvider } from "../../backend/src/llm";
import { buildBundle, type ExplainInput } from "../../backend/src/llm/bundle";
import type { ChatMessage } from "../../backend/src/llm/prompt";
import type { FetchLike } from "../../backend/src/llm/providers";
import { decide } from "../../backend/src/rules";
import { authFilterProtectedPattern, fact, flaggedFact, input, zipFinding } from "../rules/fixtures";

/** Grey-zone case: protective filter, but activation can't be established; a literal secret quoted. */
function greyCase(): ExplainInput {
  const p = authFilterProtectedPattern();
  const facts = p.facts.map((f) =>
    f.kind === "CONTROL_PRESENT" ? { ...f, tags: f.tags!.filter((t) => !t.startsWith("assumption:")) } : f,
  );
  facts.push(
    fact("CONFIG", ["premise:conditional-config"], {
      id: "FCFG",
      quote: 'private static final String DB_PASSWORD = "Wh5ync!Synthetic-Only-2026";',
    }),
    fact("CONFIG", [], { id: "FUNVERIFIED", verified: false, quote: "not re-read" }),
  );
  const ci = input(p.finding, facts, p.paths, { missing: [{ kind: "CONFIG", description: "value of the selecting property" }] });
  const decision = decide(ci);
  return { finding: p.finding, scannerRule: null, evidence: ci.evidence, decision };
}

// Built once: the fixture helper numbers facts sequentially, so two builds differ in ids.
const GREY = greyCase();
const grey = (): ExplainInput => structuredClone(GREY);
const offConfig = readLlmConfig({ LLM_PROVIDER: "off" });
const fresh = () => new Map<string, LlmReport>();

describe("when the LLM runs", () => {
  it("returns null outside the grey zone and never calls the provider", async () => {
    const p = authFilterProtectedPattern();
    const ci = input(p.finding, p.facts, p.paths);
    const decision = decide(ci);
    expect(decision.greyZone).toBe(false);
    let called = false;
    const provider = stubProvider(() => ((called = true), "{}"));
    const r = await explainGreyZone({ finding: p.finding, scannerRule: null, evidence: ci.evidence, decision }, { provider, cache: fresh() });
    expect(r).toBeNull();
    expect(called).toBe(false);
  });

  it("the grey-zone fixture really is grey", () => {
    expect(grey().decision.greyZone).toBe(true);
  });
});

describe("provider off (default)", () => {
  it("gives deterministic template notes, each citing verified facts", async () => {
    const a = await explainGreyZone(grey(), { config: offConfig, cache: fresh() });
    const b = await explainGreyZone(grey(), { config: offConfig, cache: fresh() });
    expect(a!.provider).toBe("off");
    expect(a!.notes.length).toBeGreaterThan(0);
    expect(a).toEqual(b);
    const verified = new Set(grey().evidence.facts.filter((f) => f.verified).map((f) => f.id));
    for (const n of a!.notes) {
      expect(n.citedFactIds.length).toBeGreaterThan(0);
      n.citedFactIds.forEach((id) => expect(verified.has(id)).toBe(true));
    }
  });

  it("the default config is off", () => {
    expect(readLlmConfig({}).provider).toBe("off");
  });
});

describe("citation and decision guards", () => {
  it("keeps cited notes; drops uncited, unverified-cited, unknown-cited and verdict-deciding notes", async () => {
    const reply = JSON.stringify({
      notes: [
        { text: "Check the filter registration before the handler.", citedFactIds: ["FCFG"] },
        { text: "No citation here.", citedFactIds: [] },
        { text: "Cites an unverified quote.", citedFactIds: ["FUNVERIFIED"] },
        { text: "Cites a fact that does not exist.", citedFactIds: ["F999"] },
        { text: "This is clearly a false positive and should be closed.", citedFactIds: ["FCFG"] },
        { text: "Treat this as LIKELY_FALSE_POSITIVE.", citedFactIds: ["FCFG"] },
      ],
    });
    const r = await explainGreyZone(grey(), { provider: stubProvider(reply), cache: fresh() });
    expect(r!.provider).toBe("stub");
    expect(r!.notes.map((n) => n.text)).toEqual(["Check the filter registration before the handler."]);
    expect(r!.droppedClaims).toBe(5);
  });

  it("drops notes that invent historical cases", async () => {
    const reply = JSON.stringify({
      notes: [
        { text: "Historical CWE-306 cases were resolved by confirming activation.", citedFactIds: ["FCFG"] },
        { text: "HIST-010 shows the same pattern.", citedFactIds: ["FCFG"] },
        { text: "Retrieve the deployed selector value.", citedFactIds: ["FCFG"] },
      ],
    });
    const r = await explainGreyZone(grey(), { provider: stubProvider(reply), cache: fresh() });
    expect(r!.notes.map((n) => n.text)).toEqual(["Retrieve the deployed selector value."]);
    expect(r!.droppedClaims).toBe(2);
  });

  it("keeps notes about historical cases that are in the bundle", async () => {
    const c = grey();
    c.evidence.history = [{ caseId: "HIST-010", relation: "SUPPORTS", reason: "same filter idiom", factIds: ["FCFG"] }];
    const reply = JSON.stringify({ notes: [{ text: "HIST-010 shares the deciding filter detail.", citedFactIds: ["FCFG"] }] });
    const r = await explainGreyZone(c, { provider: stubProvider(reply), cache: fresh() });
    expect(r!.notes).toHaveLength(1);
  });

  it("accepts JSON wrapped in prose or code fences", async () => {
    const reply = 'Sure!\n```json\n{"notes":[{"text":"Look at the chain order.","citedFactIds":["FCFG"]}]}\n```';
    const r = await explainGreyZone(grey(), { provider: stubProvider(reply), cache: fresh() });
    expect(r!.notes).toHaveLength(1);
  });

  it("falls back to the template on unusable output", async () => {
    const r = await explainGreyZone(grey(), { provider: stubProvider("I cannot help"), cache: fresh() });
    expect(r!.provider).toMatch(/^template \(stub failed/);
    expect(r!.notes.length).toBeGreaterThan(0);
  });

  it("falls back to the template when every note is dropped", async () => {
    const reply = JSON.stringify({ notes: [{ text: "uncited", citedFactIds: [] }] });
    const r = await explainGreyZone(grey(), { provider: stubProvider(reply), cache: fresh() });
    expect(r!.provider).toMatch(/gave no usable notes/);
    expect(r!.droppedClaims).toBe(1);
  });

  it("never changes the decision", async () => {
    const c = grey();
    const before = JSON.parse(JSON.stringify(c.decision));
    await explainGreyZone(c, { provider: stubProvider('{"notes":[]}'), cache: fresh() });
    expect(c.decision).toEqual(before);
  });
});

describe("what the model sees", () => {
  it("only verified facts, with secrets redacted, before any provider call", async () => {
    let seen: ChatMessage[] = [];
    const provider = stubProvider((m) => {
      seen = m;
      return '{"notes":[{"text":"ok","citedFactIds":["FCFG"]}]}';
    });
    await explainGreyZone(grey(), { provider, cache: fresh() });
    const sent = seen.map((m) => m.content).join("\n");
    expect(sent).not.toContain("Wh5ync!Synthetic-Only-2026");
    expect(sent).toContain("[REDACTED]");
    expect(sent).not.toContain("FUNVERIFIED");
    expect(sent).not.toContain("a".repeat(64)); // file hashes are not sent
  });

  it("bundle carries the score breakdowns and reasons", () => {
    const { bundle } = buildBundle(grey());
    expect(bundle.scores.fpConfidence.factors).toHaveLength(4);
    expect(bundle.reasons.length).toBeGreaterThan(0);
    expect(bundle.ruleResults.every((r) => r.state !== "NOT_APPLICABLE")).toBe(true);
  });

  it("redactor masks common secret shapes", () => {
    const s = [
      'String password = "hunter2pass";',
      'ds.setPassword("S3cret!");',
      "Authorization: Bearer abcdefghijklmnop",
      "key gsk_ABCDEFGHIJKLMNOP1234",
    ].join("\n");
    const out = redact(s).text;
    for (const leak of ["hunter2pass", "S3cret!", "abcdefghijklmnop", "gsk_ABCDEFGHIJKLMNOP1234"]) expect(out).not.toContain(leak);
  });
});

describe("http provider (fake fetch, no network)", () => {
  const cfg = readLlmConfig({
    LLM_PROVIDER: "http",
    LLM_BASE_URL: "https://llm.example.invalid/openai/v1/",
    LLM_MODEL: "test-model",
    LLM_API_KEY: "test-key",
    LLM_TIMEOUT_MS: "50",
  });

  it("posts an OpenAI-style chat request with temperature 0 and the bearer key", async () => {
    let captured: { url: string; headers: Record<string, string>; body: string } | null = null;
    const fake: FetchLike = async (url, init) => {
      captured = { url, headers: init.headers, body: init.body };
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: '{"notes":[{"text":"x","citedFactIds":["FCFG"]}]}' } }] }) };
    };
    const r = await explainGreyZone(grey(), { provider: httpProvider(cfg, fake), cache: fresh() });
    expect(r!.provider).toBe("http:test-model");
    expect(captured!.url).toBe("https://llm.example.invalid/openai/v1/chat/completions");
    expect(captured!.headers.Authorization).toBe("Bearer test-key");
    const body = JSON.parse(captured!.body);
    expect(body).toMatchObject({ model: "test-model", temperature: 0 });
  });

  it("times out and falls back to the template", async () => {
    const hang: FetchLike = (_url, init) =>
      new Promise((_res, rej) => init.signal.addEventListener("abort", () => rej(new Error("aborted"))));
    const r = await explainGreyZone(grey(), { provider: httpProvider(cfg, hang), cache: fresh() });
    expect(r!.provider).toMatch(/timed out after 50 ms/);
    expect(r!.notes.length).toBeGreaterThan(0);
  });

  it("HTTP errors fall back to the template and never expose the key", async () => {
    const fail: FetchLike = async () => ({ ok: false, status: 429, json: async () => ({}) });
    const r = await explainGreyZone(grey(), { provider: httpProvider(cfg, fail), cache: fresh() });
    expect(r!.provider).toMatch(/LLM HTTP 429/);
    expect(JSON.stringify(r)).not.toContain("test-key");
  });

  it("http without base URL or model is treated as not configured", async () => {
    const bad = readLlmConfig({ LLM_PROVIDER: "http" });
    const r = await explainGreyZone(grey(), { config: bad, cache: fresh() });
    expect(r!.provider).toBe("template (provider not configured)");
  });
});

describe("cache", () => {
  it("same input → provider called once, identical report", async () => {
    let calls = 0;
    const provider = stubProvider(() => (calls++, '{"notes":[{"text":"ok","citedFactIds":["FCFG"]}]}'));
    const cache = fresh();
    const a = await explainGreyZone(grey(), { provider, cache });
    const b = await explainGreyZone(grey(), { provider, cache });
    expect(calls).toBe(1);
    expect(a).toEqual(b);
  });
});
