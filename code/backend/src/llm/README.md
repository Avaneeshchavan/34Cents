# llm/: Steps 8–11: LLM grey zone

**Owner:** P4

- **8:** only for findings the rules leave in manual review or with contradictions.
- **9–10:** build the context bundle from earlier outputs: finding, scanner rule, verified facts, rule results, history, missing info.
- **11:** call the model. Notes must cite fact IDs; drop any note that doesn't.
- Provider is off by default, and tests use a stub (organiser tests run with no internet). See AGENTS.md rule 8 on what the model may decide.
- Output: `LlmReport`.
