# v1.1 delta (applied to the first plan; no Codex quota used)

|#|Change|Where|Why|
|---|---|---|---|
|1|Provenance penalty: 2 per not-provided item (cap 8), 5 per contradicted item (cap 15); fp_min 85 to 80; abstract FP example 94 to 96|02, 05 T03/T07|Under v1, supplied-style findings (branch/commit unattested, no version, no profile, no config) topped out at 88, or 78 when a runtime assumption cannot be proven, so likely-FP was almost unreachable. That hits the 25% FP-quality criterion. Safety kept by reference threshold 75, caps, gate and human action|
|2|Reachability tests: complete exclusion with all provenance NOT_PROVIDED must reach likely-FP; reachable-class share reported|02, T07, T16|Prevents the same failure recurring after tuning|
|3|No bundled JDK in git; full JDK 21 on PATH checked at H0; vendored small jars; optional kit zip outside git|01, 04, 05 T01, 06, AGENTS|A JDK per platform breaks the 25 MB per-file note and risks T01 blocking everything|
|4|Idiom coverage from real supplied code (Spring security DSL lambdas, @ConditionalOnProperty, @Value defaults, @ConfigurationProperties, service-layer policy calls)|02, T05, T08|v1 designed detectors from the digest only; its six source files were unavailable|
|5|T16 supplied-case smoke run on all 20 folders, no labels|04, 05, 06|v1 never ran the engine on the supplied cases before evaluation|
|6|T17 duplicate clustering|01, 04, 05|PDF says the dump contains duplicates|
|7|Baselines (severity-only, keyword) in evaluation; lift on value slide|04, T14, T15|Gives baseline, sample size and method for the deck|
|8|Named stage tracker, event log, GET /runs/{id}/events, measured-only tiles, timeboxed 90 min|01, 04, T09, T10|UX 10% idea adopted from the reference project|
|9|T18 optional narrative provider (stretch): redactor, citation filter, off by default|01, 04, 05|Answers "is it AI-assisted" without letting a model decide anything|
|10|Differentiation table and AI-visibility note|03|Rubric-weighted comparison with a scanner-to-LLM entry|
|11|Labelling fallback if fewer than two reviewers|04, 06|Team size unknown|
