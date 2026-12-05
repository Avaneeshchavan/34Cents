# code/: the investigator

All app code lives here, following the organisers' template: source in `src/`, rules and weights in `config/`, tests in `test/`. Supplied and team-made data stay in `/data`. `Build.java` and `lib/` stay at the repo root (AGENTS.md rule 11).

## Pipeline

Steps 1–13 below refer to the team's working pipeline list.

```
findings JSON/CSV ─┐
scanner rules ─────┤
history cases ─────┼─► ingest ──► analysis ──► evidence ──┬─► rules ──────────────┬─► review + ui ─► evidence report
inventory ─────────┘   (1, 6)     (2, 4, 5)     (7)       │   (3 + both scores)   │      (12)
                                                          └─► llm ────────────────┘
                                                              (8–11, grey zone only)
```

| Folder | Steps | Takes | Produces |
|---|---|---|---|
| `src/ingest/` | 1 ingestion, 6 boundaries (declared side) | finding files, scanner rules, historical cases, inventory | one normalized Finding + app context, duplicate clusters |
| `src/analysis/` | 2 indexing, 4 data flows, 5 dependencies | the Finding + its case's `.java` files | symbol index, call graph, every entry→sink path, imports and manifests |
| `src/evidence/` | 7 gather facts (9 reuses them) | analysis output | one verified fact list per finding |
| `src/rules/` | 3 deterministic rules + scoring | fact list + `config/` | rule results, FP confidence, reference score, recommendation |
| `src/llm/` | 8–11 grey zone | fact list + rule results | context bundle → model notes that cite fact IDs |
| `src/review/` | 12 (backend) | all of the above | local API, reviewer decisions, audit log, evidence report |
| `src/ui/` | 12 (frontend) | the API | dashboard + finding walkthrough |
| `src/evaluation/` | not on the list; the PDF requires it | engine output + blind labels | precision/recall, calibration, baselines |
| `config/` | 3 | n/a | `rules.yaml`, `scores.yaml` |
| `test/` | n/a | n/a | offline tests and fixtures |

Step 13 (demo video): put the link in `/artifacts/demo/DEMO.md`.

## How steps 3, 7, 9 and 10 fit together

Analysis does not hand its output straight to the rules. It writes a **fact list** (`src/evidence/`). The rules read the facts. The LLM context bundle is the same facts plus the rule results. So "the information gathered for deterministic rules" (step 7) and "the context bundle for the LLM" (steps 9–10) are the same thing, built once. See `src/evidence/README.md`.

## Ground rules (from AGENTS.md)

- Read-only: never run scanned code, never fetch repo URLs, no network needed.
- A language model may write narrative only. It never sets facts, scores or the recommendation (rule 8).
- No shortcuts keyed on case IDs, file names or class names (rule 6).
- Nothing closes a finding. A human makes every final call (rule 5).

AGENTS.md rule 9 maps the plan's file names (e.g. `engine/Index.java`) to these folders.
