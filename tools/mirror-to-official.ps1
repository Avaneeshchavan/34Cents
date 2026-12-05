# Copies the team's work from this repo (34Cents) into the official submission repo
# (ewfx/codeiton26-uc07-t34). Run from anywhere:
#
#   powershell -ExecutionPolicy Bypass -File tools\mirror-to-official.ps1
#   powershell -ExecutionPolicy Bypass -File tools\mirror-to-official.ps1 -Target "D:\path\to\codeiton26-uc07-t34"
#
# It NEVER touches the organisers' files in the official repo:
#   submission.yaml, USE_CASE.md, access.md, .github/, docs/Data and FAQs/, docs/Use case/,
#   docs/Presentation template/, docs/README.md
# It does not copy 34Cents' data/Campus_Grad_* copy: the official repo keeps that data in docs/.
# It never copies .env, node_modules or build output. It does not commit or push: you review
# `git status` in the official repo and commit yourself.

param(
  [string]$Target = (Join-Path $env:USERPROFILE "codeiton26-uc07-t34")
)

$ErrorActionPreference = "Stop"
$Source = Split-Path -Parent $PSScriptRoot

if (-not (Test-Path (Join-Path $Target "submission.yaml")) -or -not (Test-Path (Join-Path $Target ".git"))) {
  throw "Target '$Target' does not look like the official repo (no submission.yaml or .git)."
}
if (-not (Test-Path (Join-Path $Source "code\package.json"))) {
  throw "Source '$Source' does not look like 34Cents (no code\package.json)."
}

Write-Host "Source: $Source"
Write-Host "Target: $Target`n"

$excludeDirs = @("node_modules", ".next", "dist", "out", ".runtime")
$excludeFiles = @(".env", ".env.local", "*.log", "*.tsbuildinfo")

function Mirror-Dir([string]$rel) {
  $src = Join-Path $Source $rel
  if (-not (Test-Path $src)) { Write-Host "  skip $rel (not in source)"; return }
  $dst = Join-Path $Target $rel
  # /MIR makes the target folder an exact copy (removes files that no longer exist in 34Cents).
  robocopy $src $dst /MIR /XD $excludeDirs /XF $excludeFiles /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "robocopy failed for $rel (exit $LASTEXITCODE)" }
  Write-Host "  mirrored $rel"
}

function Copy-One([string]$rel) {
  $src = Join-Path $Source $rel
  if (-not (Test-Path $src)) { Write-Host "  skip $rel (not in source)"; return }
  $dst = Join-Path $Target $rel
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dst) | Out-Null
  Copy-Item -LiteralPath $src -Destination $dst -Force
  Write-Host "  copied  $rel"
}

Write-Host "Folders:"
"code", "plan", "tools", "docker", "artifacts", "data\team", "docs\usage" | ForEach-Object { Mirror-Dir $_ }

Write-Host "`nFiles:"
"Dockerfile", ".dockerignore", ".gitattributes", "README.md", "AGENTS.md", "CLAUDE.md", ".env.example", ".gitignore", "docs\TEAM_PLAYBOOK.md" |
  ForEach-Object { Copy-One $_ }

# The team deck (docs/CodeItOn_LT_Demo_UC07_Team34_2026.pptx), when it exists
Get-ChildItem -Path (Join-Path $Source "docs") -Filter "CodeItOn_LT_Demo_*.pptx" -ErrorAction SilentlyContinue |
  ForEach-Object { Copy-One ("docs\" + $_.Name) }

Write-Host "`nDone. Now, in the official repo:"
Write-Host "  cd `"$Target`""
Write-Host "  git status        # review"
Write-Host "  cd code; npm ci; npm test; cd .."
Write-Host "  git add -A; git commit -m `"Sync team work from 34Cents`"; git push"
Push-Location $Target
git status --short | Select-Object -First 40
Pop-Location
