# analysis/: steps 2, 4 and 5

Reads the case's source files and works out how the code actually behaves around the flagged lines. Read-only: parse, never compile or run.

## Step 2: index the codebase
- Parse every `.java` in `03_source_code/<finding_id>/`: classes, methods, annotations, calls, imports and line ranges (plan: JDK parser trees).
- Supplied cases are flat folders and **not compilable**. A call that can't be resolved becomes an *unknown* edge. It never counts as proof that code is unreachable.

## Step 4: data flows (yes, there are several)
- Source and sink depend on the CWE. `05_scanner_rules/<rule>.json` lists `untrusted_sources` and `sinks` for each rule, so one tracer is driven by that config rather than written per CWE.
- One finding can have **several flows**: several entry points (controllers, filters, jobs) or several callers can reach the same flagged lines. Trace each path from entry point to the flagged lines and keep each one.
- A control (validator, encoder, ownership check) protects the finding only if it sits on **every** path. A control on some paths only is "control insufficient".
- Also record the observed side of step 6: `@Configuration` classes, `SecurityFilterChain`, `FilterRegistrationBean`, `@ConditionalOnProperty`, `@Value` defaults.

## Step 5: dependencies and upgrade suggestions
- The supplied cases contain **only `.java` files** (no `pom.xml`/Gradle). For them, this step means listing imports that have no matching file in the case. Each one is an *external dependency*, which goes into "missing information".
- Version checks and upgrade suggestions work only where a manifest exists: team fixtures in `data/team/` with a manifest, checked against a **local** advisory file (no network). Plan rule R12 covers the false-positive side ("the affected version is not actually deployed").
- An upgrade suggestion is advice shown to the reviewer. Nothing edits code or manifests.

## Output
Index, call graph, entry→sink paths, controls found or missing, config and dependency observations. All of it goes to `../evidence/` as facts with file and line ranges.

## Plan files that live here
`Index.java` (T05)
