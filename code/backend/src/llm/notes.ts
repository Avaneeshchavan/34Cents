// Owner: P4. Turns raw model output into LlmNotes, dropping every claim that does not
// cite verified facts or that tries to decide the finding (AGENTS.md rule 8).

import type { LlmNote } from "@uc07/shared";
import type { LlmBundle } from "./bundle";
import { redact } from "./redact";

const VERDICT_PATTERNS = [
  /\bLIKELY_(FALSE_POSITIVE|VALID_DEFECT)\b/i,
  /\bNEEDS_MORE_EVIDENCE\b/i,
  /\b(should|must|can|recommend(?:ed)? to)\s+(be\s+)?(closed?|dismiss(?:ed)?|accept(?:ed)?|reject(?:ed)?|suppress(?:ed)?)\b/i,
  /\b(mark|classify|treat)\s+(it|this|the finding)?\s*as\s+(a\s+)?(false positive|valid|true positive)\b/i,
  /\b(is|is definitely|is clearly)\s+(a\s+)?(false positive|true positive|real vulnerability)\b/i,
];
const HISTORY_RE = /\b(historical|precedent|past (case|investigation)s?|previous (case|finding)s?|HIST-\d+)\b/i;
const MAX_NOTES = 6;
const MAX_CHARS = 600;

/** Extract the first JSON object from a reply (models sometimes wrap it in prose or fences). */
function parseJson(raw: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
  const text = fenced ? fenced[1] : raw;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("no JSON object in reply");
  return JSON.parse(text.slice(start, end + 1));
}

export function filterNotes(raw: string, bundle: LlmBundle): { notes: LlmNote[]; dropped: number } {
  const parsed = parseJson(raw) as { notes?: unknown };
  if (!parsed || !Array.isArray(parsed.notes)) throw new Error('reply has no "notes" array');
  const verified = new Set(bundle.facts.map((f) => f.id));
  const notes: LlmNote[] = [];
  let dropped = 0;
  for (const item of parsed.notes) {
    const n = item as { text?: unknown; citedFactIds?: unknown };
    const text = typeof n.text === "string" ? n.text.trim() : "";
    const ids = Array.isArray(n.citedFactIds) ? n.citedFactIds.filter((x): x is string => typeof x === "string") : [];
    const valid = text.length > 0 && ids.length > 0 && ids.every((id) => verified.has(id));
    const decides = VERDICT_PATTERNS.some((re) => re.test(text));
    // History may only be discussed when the bundle has it, and only the cases it has.
    const histIds = new Set(bundle.history.map((h) => h.caseId));
    const citedHist = text.match(/HIST-\d+/gi) ?? [];
    const inventsHistory =
      (bundle.history.length === 0 && HISTORY_RE.test(text)) || citedHist.some((h) => !histIds.has(h.toUpperCase()));
    if (!valid || decides || inventsHistory || notes.length >= MAX_NOTES) {
      dropped += 1;
      continue;
    }
    notes.push({ text: redact(text.slice(0, MAX_CHARS)).text, citedFactIds: [...new Set(ids)] });
  }
  return { notes, dropped };
}
