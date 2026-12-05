# evidence/: step 7 (and what step 9 reuses)

This is the hub of the pipeline. Analysis writes **facts** here. `../rules/` reads them to decide, and `../llm/` packs the same facts into its context bundle. Build them once and use them in both places.

## What a fact is
One observation about the code, with a quote that can be checked:

```
{ id, kind, file, firstLine, lastLine, quote, verified, snapshotHash, producedBy }
```
`verified` is true only after the quote is re-read from disk and matches the file hash and the exact line range (AGENTS.md rule 7). Unverified facts are never shown as evidence.

## Fact kinds (match the Evidence Role values in the data package's Problem_Statement §4)

| Kind | Example | Produced by |
|---|---|---|
| `SCANNER_FLAGGED` | lines 27–44 of the flagged file | ingest + analysis |
| `ENTRY_POINT` | `@GetMapping` handler, filter | analysis |
| `DATA_FLOW` | request param → service → repository | analysis |
| `CONTROL_PRESENT` | validator, encoder or ownership check on every path | analysis |
| `CONTROL_MISSING` / `CONTROL_INSUFFICIENT` | check absent, or only on some paths | analysis |
| `CONFIG` | `@Value`, `@ConditionalOnProperty`, security chain | analysis |
| `EXTERNAL_DEPENDENCY` | import with no file in the case | analysis |
| `HISTORY` | HIST-xxx, same CWE: is its deciding detail present here? supports or contrasts | this folder |
| `PROVENANCE` | branch, commit, version, profile: VERIFIED / NOT_PROVIDED / CONTRADICTED | ingest |

Facts that can't be found are recorded as **missing information** (code, config, dependency or runtime context). Missing information is a result in its own right, and it drives "needs more evidence".

## Where the numbers come from
The scores count and weigh facts. They don't come from a model.
- **FP confidence** (how strong the false-positive case is): whether a rule's required facts are all present, the control is on every path, and contradicting facts are absent.
- **Reference score** (how good the evidence is): the share of facts with verified quotes, whether the entry→sink path is complete, and penalties for missing information and unverified provenance.

Weights and penalties live in `code/config/scores.yaml` (spec: `plan/02_RULES_AND_SCORING.md`).

## Plan files that live here
`Ledger.java` (T06: capture and re-check quotes), `Context.java` (T08: historical comparison, missing-import triage)
