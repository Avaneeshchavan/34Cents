# llm/: steps 8–11 (grey zone)

Optional AI notes for findings the rules can't settle. The deterministic result is always computed first and stays the result.

## Step 8: which findings go to the model
Only the grey zone: findings `../rules/` puts in manual review, findings with contradicting facts, and findings with missing information. Clear-cut findings skip the model.

## Steps 9–10: the context bundle
Built from what earlier stages already produced. No new code reading happens here.
1. Finding fields (CWE, flagged file and lines, scanner message)
2. Scanner rule: `what_the_rule_detects`, `known_limitations`
3. Verified facts from `../evidence/` (quotes only, not whole files)
4. Rule results, including contradictions and assumptions
5. Historical cases with the same CWE, plus whether their deciding detail is present here
6. The missing-information list

Redact token-like strings before anything leaves the process. Cap the size.

## Step 11: the model call
- The model returns notes that **must cite fact IDs**. Any claim or quote that doesn't match a verified fact is dropped.
- The UI shows the notes next to the deterministic result, labelled as AI notes.

## Limits (AGENTS.md)
- Rule 8: the model may phrase narrative only. It never chooses facts, scores or the recommendation. **If the team wants the model to change grey-zone recommendations, agree on that and update rule 8 first.**
- Rule 4: no hosted inference required. The provider is **off by default** and plain template text is used when it's off. Tests use a stub, since the organisers run tests with no internet.

## Plan files that live here
`Narrative.java` (T18), plus the bundle builder and provider interface
