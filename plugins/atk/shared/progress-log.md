# Progress log

`atk:fix`, `atk:verify`, `atk:implement` and `atk:orchestrate` write one as the run goes, so a session
that is compacted or ends resumes from disk instead of repeating what it had already ruled out. A run
that only has to keep a log out of a commit needs Path alone. `shared/progress-log.md` is
`../../shared/progress-log.md` relative to a skill file.

Where another file says a skill that keeps a progress log, or one this file names, it means those four, never `atk:run-cases`,
whose run log keeps its own shape and rules, in `skills/run-cases/references/execution.md`. The log is
not the run trace: a skill that writes one writes a trace as well.

## Path

`docs/derived/<skill>/<run-id>/progress.md`, `<run-id>` per Naming in `shared/artifact-paths.md`, with
the next free suffix when that directory already exists, so two runs never share one.

- **Held out of git.** Creating it, the run adds `/<docs root>/derived/<skill>/*/progress.md` to the
  local exclude file of the repository that holds the docs root, `git rev-parse --git-path info/exclude`
  run there, creating its `info/` directory where the clone has none, once, unless the line is already
  there. So a `git add .` in a project that commits `docs/derived/` cannot stage a log, and a finished
  one is not counted as untracked work by `atk:git`.
- **Checked.** Then `git check-ignore -q <log path>` confirms it: a negation in the project's
  `.gitignore`, such as `!docs/derived/**`, takes precedence over the exclude file, and where the check
  fails the run says so before its first step. The run's closing message names the line it added, since
  it changed a file of the person's clone.
- **`atk:orchestrate`** uses an ignore file holding `*` in `docs/derived/orchestrate/` instead, since
  the line above names `progress.md` alone, checked with `git check-ignore -q` as `shared/run-trace.md`
  does for traces, in its own tree and in every worktree a job writes in. It keeps the job result files
  in a directory of the same path inside each job's worktree, copied into its own before a worktree is
  removed.
- **Never staged**, nor anything else in its run directory, whatever the project does with
  `docs/derived/`: it is one person's working state in one working copy, not a record. A run in another
  worktree or clone finds nothing and starts fresh, and the skill says that rather than promising more.
  Deleting one costs the ruled-out work, which the next run does again from zero.

## What it holds

- **First line.** The subject, the branch, and the commit the run started from:
  `subject: <ticket key, pull request number, plan path, or the slug of a description> | branch: <name> | start: <short sha>`.
  A pull request number is written in its host's form, `#<n>` on GitHub and `!<n>` on GitLab, where
  merge requests are numbered apart from issues. A later run finds its log by that subject, written the
  same way. The branch is what `git symbolic-ref --short HEAD` prints, even before its first commit, or
  `(detached)` where it prints nothing. In a repository with no commit yet the start is `(none)`.
- **One entry per unit of work**, with its time and its result in a line or two: a hypothesis proved or
  ruled out, a round of fix and retry, a review round, the closing read after the last one, a step of
  work done without a plan. A review round's entry also names its report's path and the files its fixes
  touched, which the next call has to name, per `shared/review-fix-loop.md`; the closing read's names
  its report's path.
- **Masked**, under rule 9 of `shared/team-roles.md`: a secret value as in any artifact, and a real
  person's data and an internal host too, as `<redacted: kind>`, by the list in The data a record must
  not carry in `skills/qa/references/test-run.md`. A response body or a command's output is summarised
  by its status and the lines that matter, never pasted whole.
- **Last line.** The path of the artifact the run wrote, or `no artifact:` and why. Only the closing
  step writes a bare path. A path recorded before then, a draft report or a plan, is an entry with its
  label, `<time> draft report: <path>`, so a log that stops right after it still reads as unfinished.

## Taking up an unfinished log

A log whose last line is neither is a run that stopped before it finished, or one another session is
still writing. A later run of the same skill on the same subject reads the newest such log, by its
`<run-id>`, before its first step and offers it, naming the time of its last entry so the person can
tell a run that stopped from one still going. It never resumes without the answer, one of three:

- **Resume** it, which carries its counts over: hypotheses in `atk:fix`, rounds in `atk:verify`, review
  rounds and the closing read in `atk:implement`, `atk:fix` and `atk:orchestrate`. They carry over only
  on a resume, so a resumed run cannot reset its own ceiling.
- **Start fresh**: a new log counting from zero, and the old log's last line becomes
  `no artifact: superseded by <run-id>`, so it is not offered again.
- **Stop**, because the run is still going in another session. This run ends there and writes no log:
  two live runs on one subject in one tree would edit the same files, and under `atk:verify` start the
  same processes on the same ports.

**When it looks stale**, the offer also names the test that failed: its branch is not the current
branch, or its start commit is no longer an ancestor of `HEAD`
(`git merge-base --is-ancestor <start> HEAD` fails). Only what both sides hold is compared: when either
side is `(detached)`, by start commit alone, and when either start is `(none)`, or the repository still
has no commit, by branch alone.

**`atk:orchestrate`** offers its unfinished logs whatever the inputs, since one run carries several
pieces and its log stays open while chains wait on people, or while an entry of its decision queue under
`--unattended` is unanswered: the newest alone, or where there are several, each with its pieces and the
people its chains wait on, for the person to pick one. A fourth answer, **Run separately**, leaves them
as they are, waiting chains included, and starts this run with a `<run-id>` of its own.
