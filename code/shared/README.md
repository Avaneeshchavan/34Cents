# shared/: types every lane codes against

`src/index.ts` holds the hand-off types between stages (`CaseBundle` → `CodeIndex` → `AnalysisResult` → `EvidenceSet` → `Decision` → `LlmReport`, plus the review and API row types). Backend and frontend both import them from `@uc07/shared`.

It's types only, a first draft. Change whatever you need, but **post in the team chat first**, because a change here breaks someone else's lane.
