# analysis/: knowledge graph, data flow, dependencies, boundaries, facts

**Owner:** P3. Steps 2, 4, 5, 6, 7.

| Folder | Step | What goes in it | Output |
|---|---|---|---|
| `graph/` | 2 | Parse each case's `.java` files into a knowledge graph: classes, methods, annotations, calls, imports, line ranges. Calls you can't resolve stay unknown, never "unreachable". | `CodeIndex` |
| `dataflow/` | 4 | Every path from each entry point (controller, filter) to the flagged lines. Sources and sinks come from the scanner rule file. One finding can have several paths. | `FlowPath[]` |
| `dependencies/` | 5 | Imports not in the case (missing information); versions and upgrade suggestions where a manifest exists (team fixtures). | `DependencyObservation[]` |
| `boundaries/` | 6 | Security config in code (filters, `SecurityFilterChain`, `@ConditionalOnProperty`, `@Value`) versus the inventory's upstream/downstream. | `BoundaryObservation[]` |
| `evidence/` | 7 | Turn all of the above into **facts**: kind, file, line range, exact quote re-read from disk, file hash. Plus missing info and historical-case comparisons. | `EvidenceSet` |

`evidence/` is the hand-off point. P2's deterministic checks (`rules/`) and P4's LLM bundle (`llm/`) both read it. Types are in `shared/src/index.ts`.
