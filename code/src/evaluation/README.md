# evaluation/: measuring the engine

Not on the team's step list, but required. The PDF's submission item 17 asks for an evaluation report, and "false-positive identification quality on the labelled test set" is 25% of the score.

- **Smoke run:** run all 20 supplied cases read-only. Expect no crashes; list parse errors; print each case's class, both scores and unknowns (no labels).
- **Blind labels:** two people label CASE-001…020 from the code *before* seeing engine output (`docs/TEAM_PLAYBOOK.md` §7). Labels go in `data/team/oracles/`.
- **Metrics:** 3×3 confusion, precision/recall with false positive as the positive class, manual-review share, and calibration bins for both scores.
- **Baselines:** severity-only and keyword baselines on the same cases, so the deck can show the lift.
- **Variants:** small mutations of fixtures (e.g. guard removed) with expected labels.

## Plan files that live here
`Smoke.java` (T16), `Variants.java` (T13), `Evaluate.java` (T14). The written report goes to `docs/evaluation.md`.
