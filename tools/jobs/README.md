# The scheduled jobs

Windows Task Scheduler runs four jobs on the owner's computer. Claude and ChatGPT each have a weekly reviewer. ChatGPT does both worker jobs.

| Job | When (New York time) | Model | What it does |
|---|---|---|---|
| Stone walls weekly review | Sundays, 10:20 AM | Claude Opus | Checks finished work, writes a report, plans, and decides on new sites |
| Stone walls ChatGPT weekly review | Sundays, 12:10 PM | ChatGPT, gpt-6.3-astra | The same, as a second opinion |
| Stone walls worker | Every 3 hours, from 12:40 AM | ChatGPT, gpt-6.2-sol (Claude Sonnet until 25 December 2026) | Does the next item in `TODO.md` |
| Stone walls ChatGPT worker | Every 3 hours, from 2:10 AM | ChatGPT, gpt-6.2-sol | Does the next item in `TODO.md` |

They take turns and share one list, one lock and one open pull request, so they never do the same item. Nothing reaches `main` or the website until a person merges that pull request. After that, the next run starts a new one.

## The paper trail

- `reports/LOG.md`: one line per finished run, with who, which model and what.
- `reports/claude/` and `reports/chatgpt/`: the weekly reports.
- `data/site-candidates.md`: every place considered, with the verdict and the reason.
- `TODO.md`: finished items, with who did them and whether a reviewer has checked them.
- Git: each run is one commit, signed with the name of whoever did it, and one comment on the pull request.
- `log.txt` in `%USERPROFILE%\.stone-wall-job`: every run, including skipped and failed ones.

## Controls

- **Pause everything:** create an empty file called `PAUSE` in `%USERPROFILE%\.stone-wall-job`. Delete it to start again.
- **Turn one off:** disable it in Task Scheduler.
- **Refuse an item:** delete it from `TODO.md` on `main`, then close the pull request.
- **Limits:** 60 minutes for a review and 25 for a worker. Workers don't start when the list is empty. Each run uses the owner's own Claude or ChatGPT plan.

They work in a separate copy of the repo. Claude has no shell. ChatGPT runs in Codex's sandbox, which can write only in that copy. Neither can push: the script does that, and it throws away changes to files they aren't allowed to touch, or anything that looks personal.
