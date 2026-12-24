# The scheduled jobs

Windows Task Scheduler runs two Claude Code jobs on the owner's computer.

| Job | When | Model | What it does |
|---|---|---|---|
| Stone walls weekly review | Sundays, 10:20 AM | Opus | Reviews the whole project, then updates `PLAN.md` and `TODO.md` |
| Stone walls worker | Every 3 hours | Sonnet | Does the next item in `TODO.md` |

The reviewer checks finished work and plans the next. The worker only does the item in front of it, and leaves questions under "Notes for the reviewer" in `TODO.md`.

Both add to one open pull request. Nothing reaches `main` or the website until a person merges it. After that, the next run starts a new one.

- **Pause both:** create an empty file called `PAUSE` in `%USERPROFILE%\.stone-wall-job`. Delete it to start again.
- **Turn one off:** disable it in Task Scheduler.
- **See what they did:** `log.txt` in the same folder has one line per run.
- **Refuse an item:** delete it from `TODO.md` on `main`, then close the pull request.
- **Limits:** one job at a time, 60 minutes for the review and 25 for the worker. The worker doesn't call Claude when its list is empty.

Claude can read and change files in a separate copy of the repo, and search the web. It has no shell and can't use Git; the script does that part.
