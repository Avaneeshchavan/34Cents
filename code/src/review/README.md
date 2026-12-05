# review/: step 12 (backend)

The local API the UI talks to, reviewer decisions and the evidence report.

- **API:** loopback HTTP server. Routes are listed in `plan/01_ARCHITECTURE.md` (imports, contexts, runs, run events, findings, probe, reviews, report, evaluation). Bind `0.0.0.0` inside Docker (organiser requirement) and add `GET /health`.
- **Reviewer decisions:** accept, reject or edit the recommendation, with a note. Decisions are **appended**: the machine result and every revision are kept and attributed. A re-run creates a new pending review.
- **Status flow:** NOT_STARTED → IN_PROGRESS → ANALYZED → HUMAN_REVIEW_PENDING → reviewer action. **There is no "closed" state, and no route closes a finding.**
- **Evidence report:** JSON plus printable HTML. It contains the finding, the app context, inspected files, rule results, both score breakdowns, assumptions, missing information, the reviewer decision and the next action. Quotes are re-verified at export, and a changed quote is suppressed.

## Plan files that live here
`Server.java` (shared: T09/T11/T12/T14 add routes; Claude C's lane owns it), `Reviews.java` (T09), `Report.java` (T11)
