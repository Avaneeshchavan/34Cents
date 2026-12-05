# ui/: step 12 (frontend)

Static HTML/CSS/JS served by `../review/`. No build step.

Views the two problem statements ask for:
- **PDF:** vulnerability upload, application-context view, repository selection, analysis progress (named stages + event log), finding workbench, summary dashboard.
- **Data package, Problem_Statement §4:**
  - **Findings Dashboard:** all findings, an Analyze button per row, status, recommendation and final disposition.
  - **Investigation Walkthrough:** metadata, highlighted code, related files, evidence table, execution path, historical context, missing information, both score panels, and reviewer controls (Accept / Override / Needs Further Review) with a note.
- Print/export of the evidence report.

AI notes from `../llm/`, when present, are shown labelled and apart from the deterministic result.

## Plan files that live here
`index.html`, `app.js`, `style.css` (T10)
