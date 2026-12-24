# Runs one of the two scheduled Claude Code jobs. See README.md here.
#   run.ps1 review   the weekly review (best model)
#   run.ps1 work     one to-do item (cheaper model)
param([ValidateSet('review', 'work')][string]$Job = 'work')
$ErrorActionPreference = 'Continue'
$repo = 'SoylentAquamarine/stone-wall-patterns'; $site = 'https://github.com/' + $repo
$set = @{ review = @{ model = 'opus'; effort = 'xhigh'; minutes = 60; only = '^(PLAN|TODO)\.md$'; max = 2 }
          work   = @{ model = 'sonnet'; effort = 'medium'; minutes = 25; only = '^(README\.md|PLAN\.md|TODO\.md|data/|docs/|tools/(?!jobs/))'; max = 8 } }[$Job]
$base = Join-Path $env:USERPROFILE '.stone-wall-job'; $copy = Join-Path $base 'repo'
New-Item -ItemType Directory -Force $base | Out-Null
function Log($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') ${Job}: $m" | Tee-Object -FilePath (Join-Path $base 'log.txt') -Append }
if (Test-Path (Join-Path $base 'PAUSE')) { Log 'paused'; exit 0 }

# only one job at a time
$lock = New-Object Threading.Mutex($false, 'stone-wall-job')
try { $mine = $lock.WaitOne($(if ($Job -eq 'review') { 40 * 60000 } else { 0 })) } catch [Threading.AbandonedMutexException] { $mine = $true }
if (-not $mine) { Log 'skipped: the other job is running'; exit 0 }

$json = gh pr list --repo $repo --state open --json number,headRefName,url | Out-String
if ($LASTEXITCODE) { Log 'stopped: could not reach GitHub'; exit 1 }
$pr = $json | ConvertFrom-Json | ForEach-Object { $_ } | Where-Object { $_.headRefName -like 'auto/*' } | Select-Object -First 1

# this copy belongs to the jobs alone, so clearing it out is safe
if (-not (Test-Path (Join-Path $copy '.git'))) { git clone -q "$site.git" $copy }
Set-Location $copy; if (-not (Test-Path '.git')) { Log 'stopped: no copy of the repo'; exit 1 }
git config user.name SoylentAquamarine; git config user.email 181407763+SoylentAquamarine@users.noreply.github.com; git config core.quotepath false
git merge --abort 2>$null; git fetch -q origin; if ($LASTEXITCODE) { Log 'stopped: fetch failed'; exit 1 }
# keep adding to the open pull request; start a new one after it is merged or closed
if ($pr) { $branch = $pr.headRefName; $from = "origin/$branch" } else { $branch = 'auto/' + (Get-Date -Format 'yyyy-MM-dd-HHmm'); $from = 'origin/main' }
git checkout -q --force -B $branch $from; if ($LASTEXITCODE) { Log 'stopped: checkout failed'; exit 1 }
git clean -fdq
if ($pr) { git merge -q --no-edit origin/main | Out-Null; if ($LASTEXITCODE) { git merge --abort; Log 'note: could not mix in the latest main, carrying on without it' } }
$start = git rev-parse HEAD
if ($Job -eq 'work') {
  $todo = if (Test-Path TODO.md) { [IO.File]::ReadAllText((Join-Path $copy 'TODO.md')) } else { '' }
  if (($todo -split '(?m)^## ' | Where-Object { $_ -like 'For the worker*' }) -notmatch '(?m)^- \[ \]') { Log 'nothing left on the list'; exit 0 }
}

# Claude can read and change files in this copy and search the web. No shell, no Git, nothing outside the copy.
$out = Join-Path $base "last-$Job.json"; $brief = Join-Path $base "brief-$Job.md"
Copy-Item (Join-Path $PSScriptRoot "$Job.md") $brief -Force   # a copy, so the original isn't locked while Claude runs
$a = "-p --model $($set.model) --effort $($set.effort) --permission-mode dontAsk --setting-sources project --strict-mcp-config --tools `"Read,Grep,Glob,Edit,Write,WebSearch,WebFetch`" --allowedTools `"Edit(./**),Write(./**),WebSearch,WebFetch`" --output-format json"
$p = Start-Process (Join-Path $env:USERPROFILE '.local\bin\claude.exe') -ArgumentList $a -WorkingDirectory $copy -RedirectStandardInput $brief -RedirectStandardOutput $out -RedirectStandardError (Join-Path $base "last-$Job-error.txt") -NoNewWindow -PassThru
$null = $p.Handle
if (-not $p.WaitForExit($set.minutes * 60000)) { Stop-Process -Id $p.Id -Force; Log "stopped: took more than $($set.minutes) minutes"; exit 1 }
$r = Get-Content $out -Raw -Encoding UTF8 | ConvertFrom-Json
if ($p.ExitCode -or $r.is_error) { Log "failed: $($r.result)"; exit 1 }

git add -A; $files = @(git diff --cached --name-only)
if (-not $files) { Log 'nothing changed'; exit 0 }
$bad = @($files | Where-Object { $_ -notmatch $set.only })
if ($bad -or $files.Count -gt $set.max) { Log "thrown away: $($files.Count) files changed, not allowed: $($bad -join ', ')"; exit 1 }
# rebuild the pages, but never run code that Claude changed and nobody has read
$code = @(git diff --cached --name-only origin/main | Where-Object { $_ -match '\.py$' })
if (-not $code) { python -X utf8 tools\build_site.py | Out-Null; if ($LASTEXITCODE) { git checkout -q -- docs photos; Log 'note: pages were not rebuilt' }; git add -A }
$title = (($r.result -split "`n")[0] -replace '[#*"`]', '').Trim(); if ($title.Length -gt 70 -or -not $title -or $Job -eq 'review') { $title = if ($Job -eq 'review') { 'Weekly review: update the plan and to-do list' } else { 'Worker: one item from the to-do list' } }
$note = Join-Path $base 'note.md'; [IO.File]::WriteAllText($note, $title + "`n`n" + $r.result); git commit -q -F $note
git push -q origin $branch; if ($LASTEXITCODE) { Log 'stopped: push failed'; exit 1 }
if ($pr) {
  [IO.File]::WriteAllText($note, "**$title**`n`n" + $r.result); gh pr comment $pr.number --repo $repo --body-file $note | Out-Null; $url = $pr.url
} else {
  [IO.File]::WriteAllText($note, "Work from the scheduled Claude Code jobs collects here until you merge it. Nothing is live before that. Each step is described in a comment or a commit.`n`n**$title**`n`n" + $r.result)
  $url = gh pr create --repo $repo --head $branch --base main --title "Scheduled work, started $(Get-Date -Format 'yyyy-MM-dd')" --body-file $note
}
Log "done: $title ($url)"
