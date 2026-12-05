# Evidence and decisions

Proposed rules below. Each signals a candidate until verified on all applicable entry-to-sink paths. Only evaluate rules relevant to the flagged operation. Log rule ID, support, disqualifiers, assumptions and unresolved evidence separately. Historical patterns are context only: compare deciding details to current quotes; record SUPPORTS, CONTRASTS or NOT_APPLICABLE with a reason. History contributes zero points.

|ID / family|CWEs|Required structural signal|Disqualifier|Assumption to verify / grounding|
|---|---|---|---|---|
|R01 a dead|Any|Constant-false branch encloses sink or exhaustive closed entry graph excludes method|Reachable branch/caller|No dynamic entry for graph proof; unknown roots block it|
|R02 b test|Any|Source-set declaration plus package exclusions remove flagged unit from deployed artifact|Production packaging includes it|Deployment selects inspected build; CWE-798-SYNTH misses fixture context|
|R03 c SQL|89|Each request term reaches bound parameter or finite server mapping; remaining builder fragments constant|Any raw dynamic value or unknown identifier source|Track each placeholder and identifier separately; CWE-89-SYNTH; HIST-002, HIST-006|
|R04 c path|22|Canonical target constrained beneath canonical base before open on all paths|Check before resolution, alternate unchecked read|Filesystem/link assumptions explicit; CWE-22-SYNTH; HIST-003|
|R05 c HTML|79|Every dynamic value encoded for actual output context through mapper/render path|Raw field, wrong context or opaque policy|Persisted content counts; CWE-79-SYNTH; HIST-004, HIST-012|
|R06 c redirect|601|Parsed destination restricted to allowed scheme and exact trusted host or verified local path|Prefix/substring check or unchecked fallback|Normalization and authority semantics resolved; CWE-601-SYNTH; HIST-007|
|R07 c upload|434|Content signature verified, generated safe name, storage outside served roots|Original name escapes storage or active content publicly served|Web mapping known; CWE-434-SYNTH; HIST-009|
|R08 c logging|532|Actual rendering path masks every sensitive value|Explicit raw getter or alternate encoder|Logger representation verified; CWE-532-SYNTH; HIST-005|
|R09 d secret|798|Trace runtime credential setter to external property/env binding|Literal/default reaches same setter|Binding selected at runtime; unused config irrelevant; CWE-798-SYNTH; HIST-008|
|R10 e authorization|862,285|Dominating fail-closed check binds authenticated subject, action and same resource through every caller|Bypass, mismatched identifier, mutable ownership between check and use|Resolve dispatch and transaction assumptions; CWE-862-SYNTH, CWE-285-SYNTH; HIST-001, HIST-011|
|R11 e authentication|306|Registered filter/chain matches exact route+verb, authenticates and rejects before handler|Permissive earlier chain, unmatched route or continuation after failure|Ordering and activation known; CWE-306-SYNTH; HIST-010|
|R12 f dependency|Any with version-specific premise|Complete resolved manifest excludes named dependency/version from deployed scope|Affected version resolves transitively or bundled copy present|Manifest coverage and advisory range supplied; missing import alone proves nothing|
|R13 g config|Any with conditional premise|Verified deployment selector activates protective branch and rules out permissive alternative|Conflicting setting, fallback or higher-priority override|Configuration precedence evidenced; CWE-306-SYNTH; HIST-010|

**Facts and aggregation.** Use strongest applicable FP explanation by provisional weighted sum (tie by rule ID); never pool halves of different explanations. Evaluate adverse facts across all rules. A refuted candidate cannot support FP. Evidence roles include support, defect-path, contradiction and context. Quote verification checks identity and literal inclusive lines, not semantic truth. Unresolved contradiction means incompatible evidence about the same feasible production path that cannot be ordered or reconciled. Missing evidence alone does not demonstrate a defect.

**Proposed FP score.** Define fractions on [0,1]. S = verified required predicate count / fixed required predicate count for candidate. P = fully protected relevant paths / enumerated paths, with each unresolved frontier counted as one uncovered path. For exclusion rules, paths are build/activation routes into the artifact. E = 1 if binding from cited control/exclusion to exact flagged operation proven, else 0. D = 1 if every declared rule assumption independently established, else 0. No supporting candidate gives four zeros. Compute 40S + 30P + 20E + 10D. Provenance deductions over seven items (repository identity, version, branch, commit, deployment profile, inventory join, scanner location where file/range identifies the actual operation): VERIFIED = 0; NOT_PROVIDED or not attestable from this dataset = 2 each, total capped at 8; CONTRADICTED by evidence (mismatched repo, version outside range, conflicting profile) = 5 each, total capped at 15. A repeated input assertion is not verification. [v1.1 change: v1 deducted 3 per unverified item uncapped, which made LIKELY_FALSE_POSITIVE unreachable on supplied-style data; see Reachability.] Unresolved contradiction caps at 45; verified concrete bypass caps at 20. Clamp [0,100], floor once.

**Reference score.** Calculate 30Q + 20L + 20C + 15A + 15V. Q = matched quotes / proposed citations (deduplicate identical items before verification, retain rejected count). L = mean of exact file identity and precise scanner operation/range flags. C = fully traced relevant routes / all routes including unknown frontiers, independent of protection. A = inspected and verified artifact roles / required roles fixed by applicable rule and scanner premise (at least source, caller/entry, deployment context). V = verified provenance checks / seven checks above. Empty denominator gives zero. Deduct 1 per missing PDF input field (max 8), 5 per distinct decision-critical missing artifact (max 15), 10 for a failed or unsupported provisional-FP probe. Clamp and floor. Hash config, normalized inputs, snapshot, inventory and engine version; same inputs reproduce both breakdowns.

```yaml
fp_min: 80
provenance_absent_penalty: 2
provenance_absent_cap: 8
provenance_contradicted_penalty: 5
provenance_contradicted_cap: 15
reference_fp_min: 75
valid_fp_max: 30
reference_valid_min: 60
contradiction_cap: 45
bypass_cap: 20
```
Ordered matrix: unresolved contradiction → NEEDS_MORE_EVIDENCE. FP ≥80, reference ≥75, all required predicates/paths/assumptions verified, no concrete bypass → LIKELY_FALSE_POSITIVE. FP ≤30, reference ≥60 and positive evidence of reachable unprotected operation under relevant conditions → LIKELY_VALID_DEFECT. All others (including high FP/low reference) → NEEDS_MORE_EVIDENCE. Display respectively “needs manual review”, “likely false positive”, “likely valid”. Every class awaits human action.

**Abstract example.** Complete structural exclusion; all four FP factors 1, unrelated branch and upstream commit not provided. FP = 40+30+20+10−4 = 96. Four of eight proposed citations verified, including every required exclusion citation; scanner coordinates exact, all routes resolved, two of three artifact roles verified, five provenance checks verified, four PDF fields absent, probe unsupported. Reference = floor(15+20+20+10+15×5/7−4−10) = 61. High FP and low reference → manual review; request missing artifact and verify rejected citations.

**Digest import triage.** Resolve local nested declarations before declaring missing: CASE-011 LineItem, CASE-015 SsoIdentity, CASE-019 Direction. CASE-010 requests entitlement implementation and action semantics; CASE-020 requests sanitizer implementation and active policy; CASE-018 requests datasource behavior only if setter semantics decide the result. Record unresolved symbol, caller quote, blocked predicate and requested artifact. Never import runtime dependencies from the network. An irrelevant unresolved import has no critical-artifact penalty.

**Reachability requirement (v1.1).** Supplied ZIP findings carry branch and commit only as unattested JSON strings, no affected version, no deployment profile and no config files, so at least four of the seven items are NOT_PROVIDED by construction. FP ceiling for a structurally complete exclusion (S=P=E=1), by number k of unverifiable items:

|k|v1 spec D=1|v1 spec D=0|v1.1 D=1|v1.1 D=0|
|---|---|---|---|---|
|0|100|90|100|90|
|4|88|78|92|82|
|6|82|72|92|82|
|7|79|69|92|82|

Under v1 (threshold 85) the class is unreachable from k=6 when D=1 and from k=2 when D=0; a typical supplied case (k of 4 or more, D=0) tops out at 78. Under v1.1 (threshold 80) it is reachable in every row. Required tests: (1) a structurally complete exclusion on a ZIP-shaped finding with all seven items NOT_PROVIDED must be classified LIKELY_FALSE_POSITIVE; (2) the same finding with any decisive predicate unverified must not be; (3) evaluation reports, per class, the share of supplied cases for which that class is reachable given provenance. Safety is preserved by the reference threshold (75), caps (45 contradiction, 20 bypass), the ordered gate and mandatory human action, not by starving the class.

**Idiom coverage (checked against supplied code, not predictions of any verdict).** Detectors must parse these Spring idioms: fluent DSL chains and lambda bodies such as securityMatcher(...).authorizeHttpRequests(auth -> auth.anyRequest().permitAll()) (CASE-016 FactoryFloorSecurityConfig); @ConditionalOnProperty(name, havingValue) activating mutually exclusive configurations selected by a property whose value is absent from the package (CASE-016 FactoryFloorSecurityConfig and MtlsProvisioningSecurityConfig; relevant to R11, R13, HIST-010); service-layer policy calls placed before the repository call, with the policy body read to confirm it throws (CASE-001 ReportService calls accessPolicy.assertCanView(user, header) before findReportById; relevant to R10, never trust the policy's name); @ConfigurationProperties records such as WarehouseCredentialsProperties (CASE-018) which exist alongside literal credential constants in the flagged config class, so the mere presence of a properties class is never support for R09 (HIST-008 pattern); @Value("${key:default}") defaults.

**Weight rationale.** FP prioritizes the rule predicates and coverage across routes (70 points combined); a nearby control alone cannot establish protection. Provenance penalties are small and capped because the dataset cannot attest most of them; they lower confidence (PDF Core Requirement 9) without removing the class. Reference gives 50 points to citation fidelity and precise location, reserving 50 for path, artifact and provenance coverage. Validate provisional weights on development groups. For R01, cite the entry-to-branch route and exclusion instead of requiring a feasible path into dead code.
