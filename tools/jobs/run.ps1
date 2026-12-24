# Weekly job: Claude Code fixes one small item from PLAN.md and opens a pull request. See README.md here.
param([switch]$DryRun)   # -DryRun does everything except push and open the pull request
$ErrorActionPreference = 'Continue'
$repo = 'SoylentAquamarine/stone-wall-patterns'
$base = Join-Path $env:LOCALAPPDATA 'stone-wall-job'; $copy = Join-Path $base 'repo'
New-Item -ItemType Directory -Force $base | Out-Null
function Log($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $m" | Tee-Object -FilePath (Join-Path $base 'log.txt') -Append }
if (Test-Path (Join-Path $base 'PAUSE')) { Log 'paused'; exit 0 }
$claude = Join-Path $env:USERPROFILE '.local\bin\claude.exe'
$open = gh pr list --repo $repo --state open --json headRefName | Out-String
if ($LASTEXITCODE) { Log 'stopped: could not reach GitHub'; exit 1 }
if ($open -match 'weekly/' -and -not $DryRun) { Log 'skipped: an earlier pull request is still open'; exit 0 }
if (-not (Test-Path (Join-Path $copy '.git'))) { git clone -q --depth 1 "https://github.com/$repo.git" $copy }
Set-Location $copy; if ((Get-Location).Path -ne (Get-Item $copy).FullName) { Log 'stopped: no copy of the repo'; exit 1 }
# this copy belongs to the job alone, so clearing it out is safe
git fetch -q --depth 1 origin main; git checkout -q --force -B main origin/main; git clean -fdq
$branch = 'weekly/' + (Get-Date -Format 'yyyy-MM-dd-HHmm'); git checkout -q -b $branch
$out = Join-Path $base 'last-run.json'
$a = '-p --model opus --permission-mode dontAsk --tools "Read,Grep,Glob,Edit,Write" --allowedTools "Read,Grep,Glob,Edit,Write" --strict-mcp-config --output-format json'
$p = Start-Process $claude -ArgumentList $a -RedirectStandardInput (Join-Path $copy 'tools\jobs\brief.md') -RedirectStandardOutput $out -RedirectStandardError (Join-Path $base 'last-error.txt') -NoNewWindow -PassThru
$null = $p.Handle
if (-not $p.WaitForExit(25 * 60000)) { Stop-Process -Id $p.Id -Force; Log 'stopped: took more than 25 minutes'; exit 1 }
$r = Get-Content $out -Raw -Encoding UTF8 | ConvertFrom-Json
if ($p.ExitCode -or $r.is_error) { Log "failed: $($r.result)"; exit 1 }
git add -A; $files = @(git diff --cached --name-only)
# rebuild the pages, but never run code that Claude just changed and nobody has read
if ($files -and -not ($files -match '\.py$')) { python -X utf8 tools\build_site.py | Out-Null; git add -A; $files = @(git diff --cached --name-only | Where-Object { $_ -notmatch '^(docs/[a-z]+\.html|photos/CREDITS\.md)$' }) }
if (-not $files) { Log 'nothing to change'; exit 0 }
if ($files.Count -gt 6 -or ($files -match '^(photos/|data/catalog\.json|tools/jobs/(run\.ps1|brief\.md)|\.github/|wrangler)')) { Log "stopped: touched files it shouldn't: $($files -join ', ')"; exit 1 }
$body = Join-Path $base 'pr.md'; [IO.File]::WriteAllText($body, $r.result + "`n`nMade by the scheduled Claude Code job. Nothing is live until you merge this.")
git -c user.name=SoylentAquamarine -c user.email=181407763+SoylentAquamarine@users.noreply.github.com commit -q -m 'Weekly job: one small fix from the plan'
if ($DryRun) { Log "dry run OK: $($files -join ', ')"; git show --stat --patch HEAD; $r.result; exit 0 }
git push -q origin $branch; if ($LASTEXITCODE) { Log 'stopped: push failed'; exit 1 }
$url = gh pr create --repo $repo --head $branch --base main --title 'Weekly job: one small fix from the plan' --body-file $body
Log "opened $url"
