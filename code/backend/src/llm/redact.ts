// Owner: P4. Masks secret-looking values before any text leaves the process.
// Runs on every quote and string in the bundle, for every provider (even the stub).

const RULES: { re: RegExp; replace: string | ((...m: string[]) => string) }[] = [
  // credential-named assignment with a string literal: password = "…", DB_PASSWORD = "…"
  {
    re: /((?:\b\w*(?:password|passwd|pwd|secret|token|api_?key|credential|private_?key)\w*\b)\s*[:=]\s*)(["'])([^"'\n]{3,})\2/gi,
    replace: (_m, lhs: string, q: string) => `${lhs}${q}[REDACTED]${q}`,
  },
  // setter / call with a literal: setPassword("…"), withToken('…')
  {
    re: /(\b(?:set|with)\w*(?:password|secret|token|key|credential)\w*\s*\(\s*)(["'])([^"'\n]{3,})\2/gi,
    replace: (_m, lhs: string, q: string) => `${lhs}${q}[REDACTED]${q}`,
  },
  // bearer / basic auth values
  { re: /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/g, replace: "$1 [REDACTED]" },
  // well-known key prefixes
  { re: /\b(?:gsk|sk|pk|rk|ghp|gho|github_pat|xox[abp]|AKIA)[-_][A-Za-z0-9_-]{8,}/g, replace: "[REDACTED_KEY]" },
  // JWTs
  { re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, replace: "[REDACTED_JWT]" },
  // long hex / base64 runs (hashes are kept out of the bundle, so these are likely secrets)
  { re: /\b[A-Fa-f0-9]{40,}\b/g, replace: "[REDACTED_HEX]" },
  { re: /\b[A-Za-z0-9+/]{40,}={0,2}(?![A-Za-z0-9+/])/g, replace: "[REDACTED_B64]" },
];

export function redact(text: string): { text: string; count: number } {
  let count = 0;
  let out = text;
  for (const { re, replace } of RULES) {
    out = out.replace(re, (...m: string[]) => {
      count += 1;
      return typeof replace === "string"
        ? replace.replace(/\$(\d)/g, (_s, i: string) => m[Number(i)] ?? "")
        : replace(...m);
    });
  }
  return { text: out, count };
}

/** Deep-redact every string in a JSON-like value. */
export function redactDeep<T>(value: T, counter = { count: 0 }): T {
  if (typeof value === "string") {
    const r = redact(value);
    counter.count += r.count;
    return r.text as T;
  }
  if (Array.isArray(value)) return value.map((v) => redactDeep(v, counter)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, redactDeep(v, counter)]),
    ) as T;
  }
  return value;
}
