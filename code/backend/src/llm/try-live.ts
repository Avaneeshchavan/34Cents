// Owner: P4. Manual smoke test of the live LLM path (not part of npm test).
//
//   cd code
//   npx tsx backend/src/llm/try-live.ts
//
// Builds one synthetic grey-zone case (an authentication filter whose activation depends on
// a property that is not provided), runs P2's rules, then explainGreyZone() with the
// settings from the repo-root .env. Prints which provider answered and the notes.
// Never prints the API key.

import type { Finding } from "@uc07/shared";
import { decide } from "../rules";
import type { CheckInput, TaggedFact } from "../rules/types";
import { explainGreyZone, readLlmConfig } from "./index";

const finding: Finding = {
  id: "SMOKE-1", appId: "device-provisioning-sample", componentId: null, scanType: null,
  cwe: "306", cweName: "Missing Authentication for Critical Function", category: "Authentication",
  title: "Externally reachable state-changing endpoint declares no authentication requirement.",
  description: null, severity: "CRITICAL", scannerConfidence: "medium", scannerRuleId: "CWE-306-SYNTH",
  file: "ProvisioningController.java", startLine: 23, endLine: 27, affectedVersion: null, remediation: null,
  repository: "device-provisioning-sample", repoUrl: null, branch: null, commit: null, sourceFolder: null, raw: {},
};

const f = (id: string, kind: TaggedFact["kind"], file: string, start: number, end: number, quote: string, detail: string, tags: string[] = []): TaggedFact => ({
  id, kind, file, startLine: start, endLine: end, quote, verified: true, sha256: null, detail, producedBy: "try-live", tags,
});

const facts: TaggedFact[] = [
  f("F1", "SCANNER_FLAGGED", "ProvisioningController.java", 23, 27,
    '@PostMapping("/devices/{serial}/activate")\npublic ActivationResult activate(@PathVariable String serial, @RequestBody ActivationRequest req) {',
    "Handler flagged by the scanner"),
  f("F2", "ENTRY_POINT", "ProvisioningController.java", 14, 15,
    '@RequestMapping("/api/provisioning")\npublic class ProvisioningController {', "Controller base route"),
  f("F3", "CONTROL_PRESENT", "MtlsProvisioningSecurityConfig.java", 10, 21,
    '@ConditionalOnProperty(name = "provisioning.security.mode", havingValue = "mtls")\n... .authorizeHttpRequests(auth -> auth.anyRequest().hasRole("PROVISIONER")).x509(...)',
    "mTLS chain requiring PROVISIONER on /api/provisioning/**, active only when mode=mtls",
    ["authn:registered", "authn:route-verb-match", "authn:rejects-before-handler", "binds:flagged"]),
  f("F4", "CONFIG", "FactoryFloorSecurityConfig.java", 13, 24,
    '@ConditionalOnProperty(name = "provisioning.security.mode", havingValue = "factory-floor")\n... .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())',
    "Alternative chain permitting everything, active only when mode=factory-floor",
    ["premise:conditional-config"]),
];

const input: CheckInput = {
  finding,
  evidence: {
    findingId: finding.id,
    facts,
    missing: [{ kind: "CONFIG", description: "value of provisioning.security.mode in the deployed environment" }],
    provenance: [],
    history: [],
  },
  analysis: {
    paths: [{ id: "P1", entryMethodId: "ProvisioningController#activate", steps: [], reachesFlagged: true, complete: true, controlFactIds: ["F3"] }],
    dependencies: [],
    boundaries: [],
  },
};

async function main() {
  const cfg = readLlmConfig();
  console.log("Settings:", {
    provider: cfg.provider, baseUrl: cfg.baseUrl, model: cfg.model,
    apiKey: cfg.apiKey ? "set (hidden)" : "missing", timeoutMs: cfg.timeoutMs,
  });

  const decision = decide(input);
  console.log(`\nRules: ${decision.recommendation}  FP ${decision.fpConfidence.score}  reference ${decision.reference.score}  greyZone=${decision.greyZone}`);

  const started = Date.now();
  const report = await explainGreyZone({ finding, scannerRule: null, evidence: input.evidence, decision }, { config: cfg });
  console.log(`\nAnswered by: ${report?.provider}  (${Date.now() - started} ms, dropped claims: ${report?.droppedClaims})`);
  for (const n of report?.notes ?? []) console.log(`- ${n.text}  [${n.citedFactIds.join(", ")}]`);

  if (report && !report.provider.startsWith("http:")) {
    console.log("\nNot a live model answer. Check LLM_PROVIDER=http, LLM_BASE_URL, LLM_MODEL and LLM_API_KEY in the repo-root .env.");
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
