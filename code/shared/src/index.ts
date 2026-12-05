/**
 * Contracts between pipeline stages, shared by backend and frontend.
 *
 * Each person codes against these types, so lanes can work in parallel.
 * Changing a type changes someone else's lane: post in the team chat before
 * you edit this file, and keep changes additive where you can.
 *
 * Convention: null means "not provided". Never guess a value to fill it.
 */

// ───────────────────────── Step 1: ingestion (P1) ─────────────────────────

export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ScannerConfidence = "low" | "medium" | "high";

/** One scanner finding, normalized from the supplied JSON or the PDF's CSV/JSON shape. */
export interface Finding {
  id: string; // finding_id, e.g. CASE-007
  appId: string | null; // PDF "application ID"; supplied data: repository_name
  componentId: string | null;
  scanType: string | null;
  cwe: string; // "89"
  cweName: string | null;
  category: string | null;
  title: string | null; // scanner_message for supplied data
  description: string | null;
  severity: Severity | null;
  scannerConfidence: ScannerConfidence | null;
  scannerRuleId: string | null;
  file: string | null; // flagged file, relative to the case's source folder
  startLine: number | null; // 1-based, inclusive
  endLine: number | null; // inclusive
  affectedVersion: string | null;
  remediation: string | null;
  repository: string | null;
  repoUrl: string | null; // display only: never fetched
  branch: string | null; // declared by the scanner, not verified
  commit: string | null; // declared by the scanner, not verified
  sourceFolder: string | null; // relative to the data root, e.g. 03_source_code/CASE-007
  raw: Record<string, unknown>; // the original row, untouched
}

/** 05_scanner_rules/<rule_id>.json */
export interface ScannerRule {
  ruleId: string;
  ruleName: string;
  cwe: string;
  cweName: string;
  category: string;
  cweDescription: string;
  severity: Severity | null;
  whatTheRuleDetects: string;
  untrustedSources: string[];
  sinks: string[];
  confidenceLevels: Partial<Record<ScannerConfidence, string>>;
  knownLimitations: string[];
}

/** 04_historical_cases/HIST-xxx.json. Context only: never a label. */
export interface HistoricalCase {
  id: string;
  cwe: string;
  cweName: string;
  findingSummary: string;
  evidence: { file: string; code: string; explanation: string }[];
  investigationSummary: string;
  relevantPattern: string;
  historicalDisposition: Recommendation;
}

/** Application context. Not in the supplied package: team-made under data/team/. */
export interface InventoryRecord {
  appId: string;
  repository: string | null;
  appType: string | null;
  internetExposure: string | null;
  hostingZone: string | null;
  techStack: string[];
  authPattern: string | null;
  dataClassification: string | null;
  upstream: string[];
  downstream: string[];
}

export interface SourceFile {
  path: string; // relative to the case folder, e.g. OrderHistoryRepository.java
  content: string;
  sha256: string;
}

/** Everything ingestion hands to the rest of the pipeline for one finding. */
export interface CaseBundle {
  finding: Finding;
  scannerRule: ScannerRule | null;
  history: HistoricalCase[]; // same CWE only
  inventory: InventoryRecord | null;
  sourceFiles: SourceFile[];
  problems: string[]; // ingestion problems worth showing the reviewer
}

// ─────────────── Step 2: knowledge graph / code index (P3) ───────────────

export interface ClassNode {
  id: string; // e.g. "OrderHistoryRepository"
  name: string;
  file: string;
  startLine: number;
  endLine: number;
  kind: "class" | "interface" | "enum" | "record";
  annotations: string[]; // e.g. ["@RestController"]
}

export interface MethodNode {
  id: string; // e.g. "OrderHistoryRepository#findOrders(2)"
  classId: string;
  name: string;
  file: string;
  startLine: number;
  endLine: number;
  annotations: string[];
  params: { name: string; type: string; annotations: string[] }[];
}

export interface CallEdge {
  from: string; // MethodNode.id
  to: string | null; // null = could not resolve (unknown edge, never proof of unreachability)
  calleeName: string;
  file: string;
  line: number;
}

export interface ImportRef {
  file: string;
  name: string; // fully qualified import
  resolvedFile: string | null; // null = not in this case (external dependency)
}

export interface CodeIndex {
  files: string[];
  classes: ClassNode[];
  methods: MethodNode[];
  calls: CallEdge[];
  imports: ImportRef[];
  parseErrors: { file: string; message: string }[];
}

// ───────────── Steps 4–6: data flow, dependencies, boundaries (P3) ─────────────

export interface FlowPath {
  id: string;
  entryMethodId: string; // controller / filter / job
  steps: { methodId: string; file: string; line: number }[];
  reachesFlagged: boolean;
  complete: boolean; // false if an unknown edge was crossed
  controlFactIds: string[]; // controls seen on this path
}

export interface DependencyObservation {
  name: string;
  kind: "UNRESOLVED_IMPORT" | "MANIFEST";
  version: string | null;
  inAffectedRange: boolean | null; // null = cannot tell
  suggestion: string | null; // upgrade advice for the reviewer; nothing is edited
}

export interface BoundaryObservation {
  side: "DECLARED" | "OBSERVED"; // inventory vs code
  description: string;
  factIds: string[];
}

export interface AnalysisResult {
  paths: FlowPath[];
  dependencies: DependencyObservation[];
  boundaries: BoundaryObservation[];
}

// ───────────── Step 7: evidence / facts (P3). Steps 3 and 9 read these. ─────────────

export type FactKind =
  | "SCANNER_FLAGGED"
  | "ENTRY_POINT"
  | "DATA_FLOW"
  | "CONTROL_PRESENT"
  | "CONTROL_MISSING"
  | "CONTROL_INSUFFICIENT"
  | "CONFIG"
  | "EXTERNAL_DEPENDENCY"
  | "DEAD_CODE"
  | "TEST_ONLY";

export interface Fact {
  id: string; // stable within a run, e.g. "F1"
  kind: FactKind;
  file: string | null;
  startLine: number | null;
  endLine: number | null;
  quote: string | null; // exact lines from disk
  verified: boolean; // quote re-read from disk and matches sha256 + line range
  sha256: string | null; // hash of the whole file the quote came from
  detail: string; // one line: why this fact matters
  producedBy: string; // module that produced it, e.g. "analysis/dataflow"
}

export interface MissingInfo {
  kind: "CODE" | "CONFIG" | "DEPENDENCY" | "RUNTIME";
  description: string;
}

export interface ProvenanceItem {
  name: "branch" | "commit" | "version" | "deploymentProfile" | "inventory" | "scannerLocation";
  state: "VERIFIED" | "NOT_PROVIDED" | "CONTRADICTED";
  basis: string;
}

export interface HistoryComparison {
  caseId: string; // HIST-xxx
  relation: "SUPPORTS" | "CONTRASTS" | "NOT_APPLICABLE";
  reason: string; // is the deciding detail present here?
  factIds: string[];
}

export interface EvidenceSet {
  findingId: string;
  facts: Fact[];
  missing: MissingInfo[];
  provenance: ProvenanceItem[];
  history: HistoryComparison[];
}

// ───────────── Step 3: deterministic checks + scoring (P2) ─────────────

export type Recommendation = "LIKELY_FALSE_POSITIVE" | "NEEDS_MORE_EVIDENCE" | "LIKELY_VALID_DEFECT";

export interface RuleResult {
  ruleId: string; // R01…R13, from backend/config/rules.yaml
  family: string;
  state: "MATCHED" | "NOT_MATCHED" | "CONTRADICTED" | "NOT_APPLICABLE" | "UNKNOWN";
  supports: string[]; // Fact ids
  contradicts: string[]; // Fact ids
  assumptions: string[];
  missing: string[];
}

export interface ScoreFactor {
  name: string;
  weight: number; // from config
  value: number; // 0..1
  contribution: number; // weight * value
}

export interface ScoreBreakdown {
  score: number; // 0..100
  factors: ScoreFactor[];
  penalties: { name: string; points: number }[];
  configHash: string;
}

export interface Decision {
  findingId: string;
  ruleResults: RuleResult[];
  fpConfidence: ScoreBreakdown; // strength of the false-positive case
  reference: ScoreBreakdown; // quality and completeness of the evidence
  recommendation: Recommendation;
  reasons: string[];
  greyZone: boolean; // true → the LLM stage looks at it
}

// ───────────── Steps 8–11: LLM grey zone (P4). Advisory only. ─────────────

export interface ContextBundle {
  finding: Finding;
  scannerRule: ScannerRule | null;
  facts: Fact[]; // verified facts only
  ruleResults: RuleResult[];
  history: HistoryComparison[];
  missing: MissingInfo[];
  recommendation: Recommendation;
}

export interface LlmNote {
  text: string;
  citedFactIds: string[]; // notes citing no verified fact are dropped
}

export interface LlmReport {
  provider: string; // "off" when disabled
  notes: LlmNote[];
  droppedClaims: number;
}

// ───────────── Step 12: investigation, review, report (P1 API, P5 UI) ─────────────

export type InvestigationStatus = "NOT_STARTED" | "IN_PROGRESS" | "ANALYZED" | "HUMAN_REVIEW_PENDING";

export type ReviewAction = "ACCEPT" | "OVERRIDE" | "NEEDS_FURTHER_REVIEW";

export interface ReviewDecision {
  findingId: string;
  revision: number; // 1, 2, 3… appended, never overwritten
  action: ReviewAction;
  finalDisposition: Recommendation | "NEEDS_FURTHER_REVIEW";
  note: string;
  actor: string;
  time: string; // ISO 8601
}

export interface Investigation {
  finding: Finding;
  scannerRule: ScannerRule | null;
  inventory: InventoryRecord | null;
  sourceFiles: { path: string; sha256: string; lines: number }[];
  index: CodeIndex;
  analysis: AnalysisResult;
  evidence: EvidenceSet;
  decision: Decision;
  llm: LlmReport | null;
  problems: string[];
  ranAt: string; // ISO 8601
}

/** One row on the Findings Dashboard. */
export interface FindingRow {
  finding: Finding;
  status: InvestigationStatus;
  recommendation: Recommendation | null;
  finalDisposition: ReviewDecision["finalDisposition"] | null;
}

/** GET /api/findings/:id */
export interface FindingDetail extends FindingRow {
  investigation: Investigation | null;
  reviews: ReviewDecision[];
}
