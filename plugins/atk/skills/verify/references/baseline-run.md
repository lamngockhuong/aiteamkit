# Baseline run

Loaded by `atk:verify` under `--baseline <ref>`. It runs the same cases twice, first on a temporary
worktree at `<ref>` and then on the person's working tree, and reports each case as a pair: what the
original code did and what the change does. What a pair is, how it is shown, and how its data is
masked is `shared/before-after-evidence.md`; this file is how the two runs are made.

## The ref

`<ref>` is a commit, a branch or a tag. A token after `--baseline` is taken as the ref only when
`git rev-parse --verify -q <token>^{commit}` resolves it; otherwise it is the run's target and the
ref takes its default. A token that resolves as a commit and also names a module, a path or a ticket
is asked about.

The default depends on who asked. Where `atk:fix` preselected `--baseline`, the ref is the commit its
progress log records as `start`, the commit the fix began from, so a defect the branch itself
introduced is in the baseline. Otherwise it is the merge-base of the working tree with the main
branch, `git merge-base HEAD <main branch>`. The report names the commit it resolved to.

Under `--env`, neither paragraph above applies: the token after `--baseline` is a path to an earlier
verification report of the same ticket on the same environment, per Under `--env` below, and no ref
is resolved. With no path after it, the person is asked which report, with the `--env` reports of
that ticket listed.

The obvious way, checking out the old commit, running it, and checking out the change again, writes
over the person's working tree, which step 1 of `SKILL.md` promises never to do. Everything below
exists so that the person's tree and their shared data are never touched by the baseline.

## 1. Questions first, once

Before any build, everything the run would otherwise stop to ask in the middle, asked in one turn
per `shared/host-capabilities.md`:

- **The ignored files the start command needs.** From the `Start needs` line of the Verify section
  of `.atk/profile.md`, or asked where it is missing. A worktree carries no file git ignores, so a
  start command that reads an environment file fails there. The answer is a list of paths.
- **The yes to copy them.** Each file is copied into the worktree by path, never opened, read or
  printed, per rule 9 of `shared/team-roles.md`.
- **A migration between the two sides.** Where `git diff --name-only <ref>` or
  `git ls-files --others --exclude-standard` shows a migration the working tree adds, committed or
  not yet, the baseline running on the new schema can fail for a reason that is not the defect. The
  person chooses: drop the baseline and say so in the report, or point the baseline at a separate
  store they set up or ask this run to create, per The data store before anything starts in
  `references/runtime-checks.md`.
- **The start command for both sides.** Where the profile's `Start` runs a watcher, `npm run dev`
  and its kind, the command that builds and starts without one, from a package script where there is
  one. A watcher leaves child processes and differs between the two trees, and a start command the
  run made up is the guess step 1 of `SKILL.md` refuses.
- **The log settings.** From the `Evidence log` line, or asked: the environment settings that make
  the log complete and machine-readable on both sides, such as a log level and a switch that turns
  pretty printing off.
- **What the baseline will run.** `git worktree add` runs the repository's `post-checkout` hook
  and any checkout filter, and the frozen install runs the install scripts of the dependencies
  `<ref>` pinned, a version the branch removed among them. The question names the hooks and filters
  `git config --get-regexp '^(core\.hookspath|filter\.)'` and the hooks directory show, the install
  command, and whether `git diff --name-only <ref>` shows a lockfile, and nothing runs before the
  yes.
- **A process of the person's on the port.** Where the inventory finds the application already
  listening, started by the person rather than by this run, whether to stop it for the run and who
  restarts it afterwards. Under `--baseline` it is never reused: it serves the working tree, and a
  baseline case sent to it would measure the change twice.

A question that turns up later anyway is asked then, and the report says it was missed here.
Step 1 also keeps `git status --porcelain` of the person's tree, for step 9 to compare against.

## 2. A temporary worktree

- **Beside the repository, never inside it.** The worktree goes to
  `<repository>/../<repository name>-verify/<run-id>/baseline`, for the repository the Verify
  block's `Runs from` names, as `atk:orchestrate` places its worktrees. Inside the working tree,
  the person's watcher, test runner or type check would see a second copy of the sources; inside
  the git directory, bundlers that skip every path under `.git/` would see none of it. Where that
  directory cannot be created or already exists, the run names the path and asks; it never falls
  back to a place inside the tree. Writing beside the repository may ask the person for each write.
- **Recorded before it exists.** Its path goes into the progress log as a labelled entry, per
  Progress log in `shared/artifact-paths.md`, before `git worktree add`, so a resumed run or the
  next `--baseline` run finds a worktree a dead session left, in `git worktree list`, and asks before
  removing it.
- **`git worktree add --detach <path> <ref>`**, never a checkout over the person's tree, and the
  commit it resolved to is recorded.
- **Dependencies installed with the lockfile frozen**, the install command from the profile's
  `Setup` line or the package manager's frozen form, so the baseline runs the dependencies `<ref>`
  pinned.
- **Copied files.** A file from step 1 is copied only after `git check-ignore -q` run inside the
  worktree confirms the worktree's own `.gitignore`, as of `<ref>`, ignores that path. A file
  ignored there goes away with `git worktree remove`; one not ignored would make it refuse, so it is
  asked about instead of copied.
- **The local-only check, inside the worktree.** After the copy and before its side starts, the
  profile's `Local only` command runs in the worktree, on every baseline run and not only for a
  security defect: the configuration at `<ref>` may point somewhere the branch no longer does. A
  host that is not this machine stops the run, as step 1 of `SKILL.md` says.

## 3. Same mode, same log, both sides

Both sides start with the command step 1 settled, with the `Evidence log` settings applied to both,
so the two logs carry the same fields. A package script is preferred over a path into build output,
which some machines refuse to run and which differs between build tools.

## 4. One side at a time

Where the defect shows on a screen, both sides are recorded the same way, per Recording a screen
defect in `references/ui-checks.md`.

The port, the database and the queue are shared, so the two sides never run at once:

1. Inventory, per `## Process management` in `SKILL.md`, then start the baseline, wait for the
   readiness signal, run the cases, stop it, and confirm the inventory is back where it started.
   Then remove the worktree, per step 9, before the working tree builds.
2. Then the same for the working tree. A retry round of step 4 of `SKILL.md` re-runs this side
   alone: the baseline does not change between rounds.

Each side is its own `step` line of the run trace, per `shared/run-trace.md`, so a reader can tell
which side ran and which failed.

## 5. One case script, one extraction script

The cases are written once, as a script at the run's media path per
`shared/before-after-evidence.md`, and run unchanged on both sides. The table is built from the
output of a second script that extracts the lines each case produced, never copied by hand.

The key that joins a request to its log line is never the behaviour under test. When the defect is
in the request id, a case is found by a header it sent, not by the id the server logged.

A path that writes to a store another session reads is avoided before a fixture is considered: a
request that fails validation after the log line is written often shows the defect and changes
nothing. Every value in a case is synthetic.

## 6. Prove each side is what it claims

- **The commits.** The commit of each side is recorded.
- **The baseline came up.** A baseline that never reached the readiness signal, or answered a case
  with a refused connection or a server error the defect does not explain, was not obtained: no pair
  is scored, and the report says why.
- **The controls agree.** Every control reads the same on both sides before any pair is claimed. A
  control that differs means the two sides differ by more than the change, a missing configuration
  file, an empty store, another schema, and no pair is scored until that is explained.
- **One case differs.** At least one case differs between them; a build cache that served the
  baseline is fine, but the behaviour is the proof that the old code ran. Where every case reads the
  same on both sides, the run says so and does not claim a baseline.

## 7. Score

Only once step 6 holds:

| On the baseline | On the working tree | Verdict |
|-----------------|---------------------|---------|
| Wrong | Right | Proves the fix |
| Right | Right | A control, or proves nothing about the change; listed apart |
| Any | Wrong | A failure: step 4 of `SKILL.md` takes it, with its round ceiling |

At least one control is in the table, per `shared/before-after-evidence.md`.

## 8. Security

A baseline of a security defect reproduces the vulnerability on purpose. That is why the
local-only check of step 2 runs inside the worktree, and why every value is synthetic: a reproduced
leak shows a made-up email, never a real one. The output is masked before it leaves the media path.

## 9. Cleanup, verified

After the baseline side, and on any stop after the worktree exists, a stop between the two sides
included:

1. Stop by process group, `kill -TERM -<pgid>` on macOS and Linux, `taskkill /T /PID <pid>` on
   Windows, so a child the start command spawned stops with it.
2. Take the inventory of the port again.
3. `git worktree remove <path>`, never with `--force`. A refusal means files there are untracked or
   modified, or a submodule is checked out: show what `git status` in the worktree names, and ask.
4. Confirm the copied files are gone with the worktree, and `git worktree list` no longer names it.
5. `git status --porcelain` on the person's tree, compared with the one taken in step 1 before
   anything was created: the person's own uncommitted work is in both, and only a difference is the
   baseline's.

All five outputs go in the report. A process of the person's that step 1 agreed to stop is named in
the closing message, with who restarts it.

## Under `--env`

A deployed environment cannot run an earlier commit, and this skill never deploys one. So under
`--env` the before side is not a worktree but an earlier verification report of the same ticket on
the same environment, written by `atk:verify --env`, usually the reproduction that `atk:fix` started
from. None of the steps above runs: no worktree is made, nothing is copied, nothing is started.

- **The report given.** `--baseline <path>` names it. A report that is not an `--env` report, or one
  of another ticket, is refused with the reason; one that ran on another environment is asked about,
  since two environments compared in one run are out of this skill's scope.
- **The environment matches.** The run confirms the target as step 1 of
  `references/deployed-env.md` does, and checks that its name, kind and URL are the earlier report's;
where the earlier report redacted its host, the person confirms that it is the same environment, and
the report says the match rests on their word.
  It names both builds, the earlier report's and the one the environment shows now; the same build
  on both sides means the fix is not deployed yet, and the run says so before any case.
- **The before side is reused, verbatim.** The earlier report's case as run, its evidence and its
  verbatim lines are the before side, quoted and never re-run. The after side runs the same case as
  run, the same steps on the same precondition, per steps 2 and 3 of `references/deployed-env.md`.
- **The pair** is shown per `shared/before-after-evidence.md`, one row per case, with its verdict:
  reproduced before and not after proves the fix; the same on both sides is a control or a failure,
  as step 7 above scores it.
