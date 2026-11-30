# Baseline run

Loaded by `atk:verify` under `--baseline <ref>`. It runs the same cases twice, first on a temporary
worktree at `<ref>` and then on the person's working tree, and reports each case as a pair: what the
original code did and what the change does. What a pair is, how it is shown, and how its data is
masked is `shared/before-after-evidence.md`; this file is how the two runs are made.

`<ref>` is a commit, a branch or a tag. Without one, it is the merge-base of the working tree with
the main branch, `git merge-base HEAD <main branch>`, and the report names the commit it resolved
to.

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
- **A migration between the two sides.** Where `git diff --name-only <ref>` shows a migration the
  working tree adds, the baseline running on the new schema can fail for a reason that is not the
  defect. The person chooses: drop the baseline and say so in the report, or point the baseline at a
  separate store they set up or ask this run to create, per The data store before anything starts in
  `references/runtime-checks.md`.
- **The log settings.** From the `Evidence log` line, or asked: the environment settings that make
  the log complete and machine-readable on both sides, such as a log level and a switch that turns
  pretty printing off.

A question that turns up later anyway is asked then, and the report says it was missed here.

## 2. A temporary worktree

- **Its directory is ignored first.** The worktree goes to
  `<docs root>/derived/verify/<run-id>/baseline/`. Before `git worktree add`, the run creates
  `<docs root>/derived/verify/<run-id>/.gitignore` holding `*` with the harness's file write, then
  runs `git check-ignore -v` on the worktree path. Where it fails, the run stops before building,
  and says why.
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

Both sides start the same way: the profile's `Start` command in the form that runs a build rather
than a watcher, since a watcher leaves child processes and differs between the two trees, with the
`Evidence log` settings applied to both, so the two logs carry the same fields. A package script is
preferred over a path into build output, which some machines refuse to run and which differs between
build tools.

## 4. One side at a time

Where the defect shows on a screen, both sides are recorded the same way, per Recording a screen
defect in `references/ui-checks.md`.

The port, the database and the queue are shared, so the two sides never run at once:

1. Inventory, per `## Process management` in `SKILL.md`, then start the baseline, wait for the
   readiness signal, run the cases, stop it, and confirm the inventory is back where it started.
2. Then the same for the working tree.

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

The commit of each side is recorded. At least one case differs between them; a build cache that
served the baseline is fine, but the behaviour is the proof that the old code ran. Where every case
reads the same on both sides, the run says so and does not claim a baseline.

## 7. Score

| On the baseline | On the working tree | Verdict |
|-----------------|---------------------|---------|
| Wrong | Right | Proves the fix |
| Right | Right | A control, or proves nothing about the change; listed apart |
| Any | Wrong | A failure: step 4 of `SKILL.md` takes it, with its round ceiling |

At least one control is in the table, per `shared/before-after-evidence.md`.

## 8. Security

A baseline of a security defect reproduces the vulnerability on purpose. That is why the
local-only check of step 2 runs inside the worktree, and why every value is synthetic: a reproduced
leak shows a made-up email, never a real one. The output is masked before it is written anywhere a
person reads.

## 9. Cleanup, verified

After both sides, and on any stop after the worktree exists, a stop between the two sides included:

1. Stop by process group, so a child the start command spawned stops with it.
2. Take the inventory of the port again.
3. `git worktree remove <path>`, never with `--force`. A refusal means something untracked is left
   in it: name it, and ask.
4. Confirm the copied files are gone with the worktree.
5. `git status` on the person's tree, which must show nothing the run changed.

All five outputs go in the report.
