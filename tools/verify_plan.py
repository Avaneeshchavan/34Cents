#!/usr/bin/env python3
"""Zero-token hallucination check for Astra's plan pack.

Usage (from repo root):
  python3 tools/verify_plan.py data/Campus_Grad_AI_Vulnerability_Investigator plan AGENTS.md

Checks every markdown file given (files or folders; plan/inputs is skipped):
  1. CASE-nnn / HIST-nnn IDs exist in the data package.
  2. CWE-nn-SYNTH rule IDs exist.
  3. Java filenames mentioned (Foo.java) exist somewhere in the package, unless the
     line also contains one of: team-created, planned, new, proposed, create, synthetic, [S].
  4. 'Weights sum to 100' style tables: reports any weight table whose numbers do not sum to 100
     (heuristic: looks for lines containing 'weight' headers and integer cells).
  5. Per-file word ceilings from the prompt.
  6. Forbidden patterns: per-case hard-coding ("if CASE-", "case_id ==").
Exit code 1 if any hard problem is found. Warnings do not fail.
"""
import os, re, sys, glob

CEIL = {"01_ARCHITECTURE.md": 900, "02_RULES_AND_SCORING.md": 1400, "03_NOVELTY.md": 700,
        "04_BUILD_PLAN.md": 1500, "05_TASK_PROMPTS.md": 1800, "06_RISKS_ASSUMPTIONS.md": 600}
OK_WORDS = ("team-created", "planned", "new ", "proposed", "create", "synthetic", "[s]", "will ", "e.g.", "example", "such as")

def main():
    root, *targets = sys.argv[1:]
    cases = {os.path.basename(p)[:-5] for p in glob.glob(f"{root}/02_current_vulnerabilities/*.json")}
    hist = {os.path.basename(p)[:-5] for p in glob.glob(f"{root}/04_historical_cases/*.json")}
    rules = {os.path.basename(p)[:-5] for p in glob.glob(f"{root}/05_scanner_rules/*.json")}
    java = {os.path.basename(p) for p in glob.glob(f"{root}/03_source_code/**/*.java", recursive=True)}
    files = []
    for t in targets:
        if os.path.isdir(t):
            files += [p for p in glob.glob(f"{t}/**/*.md", recursive=True) if "/inputs/" not in p.replace("\\", "/")]
        elif os.path.exists(t):
            files.append(t)
        else:
            print(f"MISSING deliverable: {t}")
    bad = 0; warn = 0
    for f in sorted(files):
        txt = open(f, encoding="utf-8").read()
        name = os.path.basename(f)
        words = len(txt.split())
        if name in CEIL and words > CEIL[name] * 1.15:
            print(f"WARN {name}: {words} words exceeds ceiling {CEIL[name]} (+15% tolerance)"); warn += 1
        for i, line in enumerate(txt.splitlines(), 1):
            low = line.lower()
            for m in re.finditer(r"\bCASE-(\d{3})\b", line):
                if m.group(0) not in cases:
                    print(f"BAD  {name}:{i} unknown {m.group(0)}"); bad += 1
            for m in re.finditer(r"\bHIST-(\d{3})\b", line):
                if m.group(0) not in hist:
                    print(f"BAD  {name}:{i} unknown {m.group(0)}"); bad += 1
            for m in re.finditer(r"\b(?:W(\d+)|AD(\d+))\b", line):
                n = int(m.group(1) or m.group(2))
                if (m.group(1) and not 1 <= n <= 8) or (m.group(2) and not 1 <= n <= 6):
                    print(f"BAD  {name}:{i} unknown reference item {m.group(0)}"); bad += 1
            for m in re.finditer(r"\bCWE-\d+-SYNTH\b", line):
                if m.group(0) not in rules:
                    print(f"BAD  {name}:{i} unknown rule {m.group(0)}"); bad += 1
            for m in re.finditer(r"\b([A-Z][A-Za-z0-9]+)\.java\b", line):
                if m.group(0) not in java and not any(w in low for w in OK_WORDS):
                    print(f"WARN {name}:{i} {m.group(0)} not in package (ok only if team-created)"); warn += 1
            if re.search(r"if\s+case[_ ]?id\s*==|if\s+CASE-\d{3}|case_id\s*==\s*['\"]CASE", line, re.I):
                print(f"BAD  {name}:{i} per-case hard-coding pattern"); bad += 1
        # weight tables: find blocks where a header row mentions 'weight'
        lines = txt.splitlines()
        for i, line in enumerate(lines):
            if line.startswith("|") and "weight" in line.lower():
                cols = [c.strip().lower() for c in line.strip("|").split("|")]
                widx = next(k for k, c in enumerate(cols) if "weight" in c)
                total = 0; n = 0; j = i + 2
                while j < len(lines) and lines[j].startswith("|"):
                    cells = [c.strip() for c in lines[j].strip("|").split("|")]
                    if widx < len(cells):
                        m = re.match(r"^(\d+(?:\.\d+)?)\s*%?$", cells[widx])
                        if m: total += float(m.group(1)); n += 1
                    j += 1
                if n >= 3 and abs(total - 100) > 0.01:
                    print(f"WARN {name}:{i+1} weight column sums to {total}, expected 100"); warn += 1
    print(f"checked {len(files)} files: {bad} problems, {warn} warnings")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
