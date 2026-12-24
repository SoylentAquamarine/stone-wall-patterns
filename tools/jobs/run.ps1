# Runs one of the scheduled jobs. See README.md here.
#   run.ps1 review claude    weekly review (best model)      run.ps1 review chatgpt
#   run.ps1 work claude      one to-do item (cheaper model)  run.ps1 work chatgpt
param([ValidateSet('review', 'work')][string]$Job = 'work', [ValidateSet('claude', 'chatgpt')][string]$Who = 'claude')
$ErrorActionPreference = 'Continue'
$repo = 'SoylentAquamarine/stone-wall-patterns'; $site = 'https://github.com/' + $repo
$set = @{ review = @{ model = @{ claude = 'opus'; chatgpt = 'gpt-6.3-astra' }[$Who]; effort = 'xhigh'; minutes = 60; only = '^((PLAN|TODO)\.md|data/site-candidates\.md|reports/(claude|chatgpt)/[\w-]+\.md)$'; max = 5 }
          work   = @{ model = @{ claude = 'sonnet'; chatgpt = 'gpt-6.2-sol' }[$Who]; effort = 'medium'; minutes = 25; only = '^(README\.md|PLAN\.md|TODO\.md|data/|docs/|tools/(?!jobs/))'; max = 8 } }[$Job]
$base = Join-Path $env:USERPROFILE '.stone-wall-job'; $copy = Join-Path $base 'repo'
New-Item -ItemType Directory -Force $base | Out-Null
function Log($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') ${Who} ${Job}: $m" | Tee-Object -FilePath (Join-Path $base 'log.txt') -Append }
if (Test-Path (Join-Path $base 'PAUSE')) { Log 'paused'; exit 0 }

# only one job at a time
$lock = New-Object Threading.Mutex($false, 'stone-wall-job')
try { $mine = $lock.WaitOne($(if ($Job -eq 'review') { 80 * 60000 } else { 30 * 60000 })) } catch [Threading.AbandonedMutexException] { $mine = $true }
if (-not $mine) { Log 'skipped: another job is still running'; exit 0 }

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

# Both can read and change files in this copy and search the web. Neither can use Git or push; this script does that.
$out = Join-Path $base "last-$Who-$Job.json"; $brief = Join-Path $base "brief-$Who-$Job.md"
$day = Get-Date -Format 'yyyy-MM-dd'; $name = @{ claude = 'Claude'; chatgpt = 'ChatGPT' }[$Who]
$text = [IO.File]::ReadAllText((Join-Path $PSScriptRoot "$Job.md")).Replace('{{who}}', $name).Replace('{{model}}', $set.model).Replace('{{report}}', "reports/$Who/$day-review.md")
[IO.File]::WriteAllText($brief, $text)
$say = Join-Path $base "last-$Who-$Job.txt"; Remove-Item $say, $out -EA 0
if ($Who -eq 'claude') {
  $exe = Join-Path $env:USERPROFILE '.local\bin\claude.exe'   # no shell, and nothing outside the copy
  $a = "-p --model $($set.model) --effort $($set.effort) --permission-mode dontAsk --setting-sources project --strict-mcp-config --tools `"Read,Grep,Glob,Edit,Write,WebSearch,WebFetch`" --allowedTools `"Edit(./**),WebSearch,WebFetch`" --output-format json"
} else {
  $exe = Join-Path $env:LOCALAPPDATA 'Programs\OpenAI\Codex\bin\codex.exe'   # Codex's own sandbox: writes only in the copy, commands have no network
  $a = "exec -s workspace-write -m $($set.model) -c model_reasoning_effort=$($set.effort) --color never --json -C `"$copy`" -o `"$say`" -"
}
$p = Start-Process $exe -ArgumentList $a -WorkingDirectory $copy -RedirectStandardInput $brief -RedirectStandardOutput $out -RedirectStandardError (Join-Path $base "last-$Who-$Job-error.txt") -NoNewWindow -PassThru
$null = $p.Handle
if (-not $p.WaitForExit($set.minutes * 60000)) { Stop-Process -Id $p.Id -Force; Log "stopped: took more than $($set.minutes) minutes"; exit 1 }
if ($Who -eq 'claude') { $r = Get-Content $out -Raw -Encoding UTF8 | ConvertFrom-Json; $failed = $p.ExitCode -or $r.is_error; $result = [string]$r.result }
else { $result = if (Test-Path $say) { [IO.File]::ReadAllText($say) } else { (Get-Content $out -Tail 3) -join ' ' }; $failed = $p.ExitCode -or -not (Test-Path $say) }
if ($failed) { Log "failed: $($result.Substring(0, [Math]::Min(300, $result.Length)))"; exit 1 }

git add -A; $files = @(git diff --cached --name-only)
if (-not $files) { Log 'nothing changed'; exit 0 }
$bad = @($files | Where-Object { $_ -notmatch $set.only })
if ($bad -or $files.Count -gt $set.max) { Log "thrown away: $($files.Count) files changed, not allowed: $($bad -join ', ')"; exit 1 }
# this repo is public: stop if anything personal slipped in
$leak = git diff --cached -U0 | Where-Object { $_ -match '^\+' -and $_ -notmatch 'users\.noreply\.github\.com' } | Select-String -Pattern ('\b' + [regex]::Escape($env:USERNAME) + '\b|C:\\Users\\|\b(10|192\.168)\.\d+\.\d+\.\d+|[\w.]+@(gmail|outlook|hotmail|yahoo)\.') | Select-Object -First 1
if ($leak) { Log 'thrown away: it contained something that looks personal'; exit 1 }
# rebuild the pages, but never run code that an AI changed and nobody has read
$code = @(git diff --cached --name-only origin/main | Where-Object { $_ -match '\.py$' })
if (-not $code) { python -X utf8 tools\build_site.py | Out-Null; if ($LASTEXITCODE) { git checkout -q -- docs photos; Log 'note: pages were not rebuilt'; $result += "`n`n**Warning:** the pages could not be rebuilt, so they are out of date in this change." }
  $check = python -X utf8 tools\check_site.py 2>&1 | Out-String; if ($LASTEXITCODE) { Log 'note: the site check found problems'; $result += "`n`n**Warning from the site check:**`n" + $check.Trim() }; git add -A }
else { $result += "`n`n**Note:** this changes code, so the pages were not rebuilt. Read the code first, then run ``python tools/build_site.py``." }
$title = (($result -split "`n")[0] -replace '[#*"`]', '').Trim(); if ($title.Length -gt 70 -or -not $title -or $Job -eq 'review') { $title = if ($Job -eq 'review') { "$name weekly review" } else { "$name worker: one item from the to-do list" } }
# paper trail: one line per run, kept with the project
$log = Join-Path $copy 'reports\LOG.md'; New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
if (-not (Test-Path $log)) { [IO.File]::WriteAllText($log, "# Log of the scheduled jobs`n`nOldest first. Details are in the commit with the same date and title, and in the pull request.`n`n| When (New York) | Who | Model | Job | What |`n|---|---|---|---|---|`n") }
[IO.File]::AppendAllText($log, "| $(Get-Date -Format 'yyyy-MM-dd HH:mm') | $name | $($set.model) | $Job | $($title -replace '\|', '/') |`n"); git add -A
$note = Join-Path $base 'note.md'; [IO.File]::WriteAllText($note, $title + "`n`n" + $result + "`n`nBy: $name ($($set.model)), scheduled $Job"); git commit -q --author="$Who-stevelaptop <181407763+SoylentAquamarine@users.noreply.github.com>" -F $note
git push -q origin $branch; if ($LASTEXITCODE) { Log 'stopped: push failed'; exit 1 }
if ($pr) {
  [IO.File]::WriteAllText($note, "**$title**`n_$name, $($set.model), ${Job}_`n`n" + $result); gh pr comment $pr.number --repo $repo --body-file $note | Out-Null; $url = $pr.url
} else {
  [IO.File]::WriteAllText($note, "Work from the scheduled Claude and ChatGPT jobs collects here until you merge it. Nothing is live before that. Each step is described in a comment or a commit.`n`n**$title**`n_$name, $($set.model), ${Job}_`n`n" + $result)
  $url = gh pr create --repo $repo --head $branch --base main --title "Scheduled work, started $(Get-Date -Format 'yyyy-MM-dd')" --body-file $note
}
Log "done: $title ($url)"
