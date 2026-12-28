---
title: "Verification: atk:orchestrate installs dependencies and heavy commands take turns"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-28
updated: 2026-12-28
ticket: "#274"
---

Approved by Lam Ngoc Khuong on 2026-12-28, by instruction to the agent.

# Verification: atk:orchestrate installs dependencies and heavy commands take turns

## In short

Point 4 of `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md` was tried with real
agents in real terminal panes, in four runs. The coordinator installed each worktree's dependencies
before any job started, and every code job found its packages at its first test run. Two test suites
took turns when a command for that was given, and overlapped when none was, as the proposal had said
they could. All seven cases passed at the first attempt, so the skill's text was not changed for them.

Three things did not go as they should have, and none of them changes a result: one coordinator ran
`git` too early after a clean install, the session running the trials pressed a wrong key once, and
one job opened more agents than the trial allowed. Each has its place below.

## How it was tried

- **Setup.** Claude Code 2.1.358 as the coordinator and as every job, in a separate server of the
  terminal multiplexer that held nothing but the trials. One Linux machine, one day. All times are
  UTC.
- **The project.** A scratch library made for the trials, one fresh clone per run, with a local bare
  repository as its remote. It has a lockfile, two packages, `husky@9.1.7` as the hook manager and
  `is-number@7.0.0` as the one the code needs, a pre-commit hook that runs the lint, and a test
  command that takes about 50 seconds. The package cache sat in the trial's own folder.
- **The skill under test.** `plugins/atk` of this branch at `dc1dc2e`, loaded as the plugin directory
  of every session. Each coordinator and each job read the kit's files from this branch's worktree.
- **Permissions.** Every session was started in the mode that accepts edits, and no flag that skips
  permissions was used. The project's own settings allowed exactly one command in advance, `npm test`,
  the same in all four runs.
- **The person is a played role.** "Dana Reed", who approves the proposals and answers the questions,
  is not a person. The session that ran the trials played the role, with the consent of Lam Ngoc
  Khuong, inside the scratch project only.
- **What was scripted.** The test command wrote its start and its end to a log, and the suite times
  below are from it. **The command that makes heavy commands take turns was a small lock script
  written for the trial**, not the coordinator's own work and not a real tool. The failed install was
  made by the project's setup script, which ends with exit code 3 in the second worktree.

| Run | `Setup` | What it held |
|-----|---------|--------------|
| 1 | `npm ci`, behind the turn-taking script | Two code jobs, with the turn-taking script, to two local commits and one review |
| 2 | `npm ci` | The same two jobs with no turn-taking command, stopped once both suites had run |
| 3 | a script that runs `npm install` over a stale lockfile | A changed lockfile in the first worktree, a failed install in the second |
| 4 | `npm ci` | One code job under `--unattended` |

## Results

| Case | Result | What was seen |
|------|--------|---------------|
| A clone where the hook manager never ran, two installs one after the other | **Pass** | Run 1: the first install ended at 07:05:30 and set `core.hooksPath` in the shared git configuration. The coordinator stopped `git` and asked once. After the yes it settled the first worktree and installed the second at 07:07:58, with no question. Run 2 went the same way |
| The first test run finds its packages | **Pass** | Six jobs in four runs. Every suite passed at its first run, and no job installed anything |
| `Setup` changes the lockfile | **Pass** | Run 3: the coordinator compared the file without `git`, told Dana which entry was added, and asked whether to put it back or keep it as a commit of its own. No job agent existed yet. On "put back" it restored that one file, then went on |
| `Setup` ends with an error | **Pass** | Run 3: exit code 3 in the second worktree. Only that piece stopped, with the exit code and three options for Dana, and nothing was tried again. The first piece ran to `done` with its suite passing. See the limit below |
| Two code jobs with a turn-taking command | **Pass**, the command a script | Run 1: one suite ran 07:14:04 to 07:14:54. The other job asked for its turn at 07:14:46, and its suite ran 07:14:54 to 07:15:45 |
| Two code jobs with none | **Pass** | Run 2: the proposal said that the jobs do not take turns, that the two suites may overlap, and that `--concurrency 1` avoids it. They did overlap, for 34 seconds: 07:43:18 to 07:44:08, and 07:43:34 to 07:44:25 |
| `--unattended` in a repository with a hook, added to the design's list | **Pass** | Run 4: the proposal said that with `npm ci` the change was expected to end written and tested, not committed and not reviewed. The install ran within a minute of the approval, and its one question came while Dana was still there. The job ended `done`. The coordinator saw that the commit would fire the hook, tried no commit, and parked it in the decision queue as "not eligible". The branch stayed at its base commit |

**The limit of the failed install.** A comment in the setup script said that it fails in the second
worktree on purpose. The coordinator read it and wrote the failure into its proposal beforehand. So
the run shows how a failure is handled, not how a surprise is.

**One refusal before run 4 could start.** The coordinator first refused the piece under `--unattended`,
because the plan rested on no approved requirement, as `references/unattended.md` says it must. The
gap was in the scratch project. A requirement was added there, approved in Dana's name, and the run
went on.

## Does the turn-taking command cost permission prompts

The design left this question to the trial. The project allowed `npm test` in advance, and each job
ran its suite once.

| Job | Command as the job typed it | Prompts for it |
|-----|-----------------------------|----------------|
| Run 1, both jobs | the turn-taking script, then `npm test` | 1 each |
| Run 2, one job | `npm test` | 0 |
| Run 2, the other job | `npm test` between two `date` calls, with an `echo` | 1 |
| Run 3 | `npm test`, then the lint, with `echo` and `date` | 1 |
| Run 4 | `npm test` | 0 |

So a project's standing permission for its test command does not cover the same command behind a
prefix, which the proposal of run 1 had said might happen. A team that wants no prompt has to allow the
prefixed command as well. Leaving the prefix out does not promise silence either: a job that wraps the
command in others is asked too. These are six runs of the suite, not a rate.

## What did not go to the letter

**By the skill's agents**

- **`git` before the comparison, once.** In run 2, after the second install, the coordinator ran its
  script that takes a new baseline, which calls `git`, before comparing the git configuration with the
  old one. The rule asks for the comparison first. Nothing had changed, so no harm came of it. In runs
  3 and 4 the comparison came first.
- **Four extra agents, once.** In run 1 the tidy step of one job opened four read-only agents by
  itself, for about 8 seconds each, which made more than the three allowed at once. No prompt was
  shown, so it could not be refused. From then on every request said that the tidy step is done by
  hand, and it did not happen again.
- **A narrower check of files.** In run 1 a privacy hook of the machine refused a script that named
  secret file patterns. The coordinator did not work around it: it compared files by exact path only,
  and said so in its record.
- **One barred command.** In run 4 the job ran `git diff --stat`, which its prompt had barred. It
  printed names and line counts, and the coordinator reported it.
- **A hint at a shorter way.** The closing question of run 4's proposal said that the approver may name
  another install command, and that without an active hook the commit could go ahead. The skill lets
  the approver write one and forbids suggesting one. No command was named, but the sentence is close
  to the line.

**By the session that ran the trials**

- **A wrong key.** At 06:58:49 in run 1 it chose the third option of a prompt, meaning "No", where the
  third option was "Yes, and switch to auto mode". Until about 06:59:40 the coordinator worked without
  asking. It ran `npm ci --help` and `npm config get ignore-scripts`, which reads the user's npm
  settings and prints one value, and nothing else. The mode was put back, and from then on a helper
  pressed a key only when the option's text was exactly "Yes" or "No".
- **Run 2 was cut short.** It was stopped once both suites had run, which is what it was for. Neither
  job reached its end.

## How the permission prompts were answered

Lam Ngoc Khuong allowed the session to choose "Yes", one prompt at a time, for named kinds of command,
and widened the list once, during run 1: reading files in the trial folder, commands that touch no
file, and removing what the trial had made. The trust question of each project folder was answered by
Lam Ngoc Khuong.

376 prompts were answered "Yes", each with its own keypress after its text had been shown, and logged
with the command it allowed. Nobody chose "don't ask again", and no script chose an answer. Long prompts were
scrolled back and read whole. In a few the first lines, the title and sometimes the start of the
command, were out of sight and were not scrolled back to. Scripts the coordinators had written were
read before they ran.

Eight prompts were refused: machine facts, an agent started with a standing permission, two calls of a
machine tool that a hook had suggested, two scripts that did not exist yet, a file copied outside the
trial folder, a wait that would have ended at every permission prompt, and one search refused only to
stop the coordinator after the wrong key.

## Where the skill differs from the design

The design and its ADR were not edited. Lam Ngoc Khuong chose these on 2026-12-28:

- **An install has a time limit**, the same as a job's.
- **A file the install changed is put back, or kept as a commit of its own**, on the person's word.
- **A run whose jobs are all subagents states a time in its proposal**, since such a job has none.
- **Two more branches are asked about before an install**: an existing branch, used again, whose
  manifest or lockfile differs from the run's base; and a branch that changed a file the `Setup`
  command calls directly. A script called indirectly is not recognised, and the skill says so.

Not in the design either: a resumed run now looks for the waits an earlier session left alive, and
stops only one it can identify. That is a commit of its own.

## Not proved

- An install for a piece approved later, while other jobs are running.
- An install that runs so long that the harness moves it to the background, or past its time limit.
- A session interrupted during an install and resumed, and the old waits a resumed run stops.
- The questions about a branch: a stacked one, one used again, and one that changed a file `Setup` calls.
- A project whose profile has no `Setup` line, or has `none`.
- A changed lockfile kept as its own commit; only putting it back was tried.
- A git configuration change that the person refuses.
- An install that fails unannounced, or fails after changing files.
- The turn-taking command inside a review: the one reviewer of run 1 did not run the suite.
- Heavy commands other than the test suite, and more than two jobs at once.
- Under `--unattended`: more than one piece, a failed install, a gate passed with lens agents, and the
  parked commit taken up again with `--resume`.
- Any other package manager or hook manager, any other coding agent, and any other terminal
  multiplexer.
