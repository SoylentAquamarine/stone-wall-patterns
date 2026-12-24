# The scheduled job

Once a week Windows Task Scheduler runs `run.ps1`. It asks Claude Code to fix one small open item from `PLAN.md` in a separate copy of the repo, then opens a pull request. It never merges, and never pushes to `main`.

- **Pause it:** create an empty file called `PAUSE` in `%LOCALAPPDATA%\stone-wall-job`. Delete the file to start again.
- **Turn it off:** disable "Stone walls weekly job" in Task Scheduler.
- **See what it did:** `log.txt` in the same folder, one line per run.
- **Limits:** one run a week, 25 minutes at most, and it waits if an earlier pull request is still open.

Claude can only read, search and edit files in that copy. The script, not Claude, does the Git work.
