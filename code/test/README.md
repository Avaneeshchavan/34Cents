# test/: offline tests

The organisers run tests inside our Docker image **with no internet**. Their "tests_present" check scores zero if this folder holds only a README, so real tests have to land here.

- One test area per pipeline folder (`ingest`, `analysis`, `evidence`, `rules`, `llm`, `review`, `evaluation`).
- `fixtures/`: small hand-written inputs and expected outputs (plan T00: `sample_run.json`, `sample_finding.json`).
- The LLM provider is always stubbed in tests.
- Runner: `Check.java` (plan T01), started by `java Build.java test` from the repo root.
