---
name: verify
description: >
  Confirm a change works by running the real thing: start the app the way the project starts it,
  exercise it with real requests or an app on an Android device, assert the side effect in the data
  rather than the status code, compare the screen against the design when asked, and stop after
  three rounds with a named person rather than patching indefinitely. With `--env`, reproduces one
  ticket, or checks a developer's own fix before QA gets it, on a deployed development or staging
  environment, starting nothing and changing nothing. Checking a fixed bug again and recording the
  result on its issue is `atk:qa`. Use when the suite is green and nobody has yet seen the feature
  work, before handing a ticket to QA, before a release goes out, or to reproduce a reported defect
  on a shared environment. Triggers on: "verify", "verify this works", "verify the mobile app
  change", "reproduce this ticket on the dev environment", "check this fix on staging",
  "/atk:verify".
argument-hint: "[module|paths|ticket|pr] [--env <name|url>] [--ui] [--baseline [ref|report]] [--report-only] [--out <path>]"
---

# Verify on the Running System (`atk:verify`)

Runs the thing and looks. A green suite proves that the checks somebody wrote still pass; it does
not prove that the record was written, that the job reached the queue, or that the screen renders
what the design says. This skill closes that distance, on the real application, with the commands
the project itself uses.

It has one built-in limit. After three rounds of fix and retry it stops and hands the problem to a
person by name: a failure that survives three fixes is usually a design question in a bug's clothes.

## Scope

Handles: starting the application the way `.atk/profile.md` says to start it, waiting for the
readiness signal, exercising the change with real requests or real interaction, in a browser or in an app on a device it boots, builds and installs when the change touches the profile's `App` line, asserting the side
effect in data, queue, and logs, comparing screens against the design under `--ui`, retrying at most
three times, escalating by name past that, and stopping every process it started. Under `--env`,
checking or reproducing one ticket on a deployed environment that is not production, starting
nothing there and writing a verification report rather than a run record.

Does NOT handle: writing the test plan or the test cases, which is `atk:qa`; proving the cause of a defect (`atk:fix`); building the change
(`atk:implement`), whose layer verification runs the suite rather than the application; approving a
release (`atk:release`); executing an approved cases file and recording the run for the QA lead,
which is `atk:run-cases`; or signing off that a feature is accepted, which is QA's word and never this skill's.

The boundary with `atk:qa` is worth stating plainly, because both talk about testing. `atk:qa`
decides what should be checked and writes it down. This skill takes what is already agreed, runs it
against the running system, and reports what happened. A gap discovered here that nobody had thought
to check goes back to `atk:qa` as a new case, not into this report as a passing line. Retesting a
bug QA tracks, once its fix is deployed, and recording the retest on the issue is `atk:qa --retest`;
this skill checks the developer's own fix, under `--env`, before it is handed to QA.

The boundary with `atk:run-cases` is not the environment but the input and the output: that skill
executes an approved cases file and writes a run record for the QA lead, and this one checks or
reproduces one ticket, locally or under `--env` on a deployed environment, and writes a verification
report.

## Roles

Dev runs this, on the local stack before the change goes to review, or under `--env` on a deployed
one to check or reproduce a ticket, and owns the evidence. The reviewer of the change accepts the report, reading it as input rather than as a verdict. Tech Lead is the name the ceiling escalates to, and the person who
answers when the failure turns out to be a design question. SRE owns the environment when the run
turns out not to be pointed at a local one. Under `--env`, the environment owner, the row's
`Provided by` or the person the target question named, is the person every stop names. See
`shared/team-roles.md`.

## Invocation

```bash
/atk:verify <module>         # Verify one module or feature by name
/atk:verify <paths>          # Verify what the given files affect
/atk:verify <ticket>         # Verify against the criteria on a ticket in the detected tracker
/atk:verify <pr>             # Verify against the criteria in a pull request and the issue it links
/atk:verify --ui             # Also compare the screens against the design
/atk:verify --baseline [ref] # Run the same cases on <ref> first, then on the working tree, and pair them
/atk:verify --report-only    # Run and report, change no file but the run trace, even when a fix is obvious
/atk:verify --out <path>     # Override the default output path
/atk:verify <ticket> --env <name|url>   # Check or reproduce one ticket on a deployed non-production environment
```

`--env` implies `--report-only`: no round of fix and retry runs, since a fix is only visible on the
environment once the team deploys it. It combines with `--ui`, and with `--baseline`, whose before
side is then an earlier `--env` report rather than a ref. `references/deployed-env.md` holds the
procedure, and every step below that it changes points to it.

`.atk/profile.md` is required, and specifically its `Verify` section. The file alone is not enough:
this skill needs the start command, the readiness signal, where the logs go, the read-only data
check, the cleanup command, and the local-only test. Without them it would be guessing at how to
start somebody else's application, and a guessed start command that happens to exit zero is the
worst evidence this skill can produce.

Stop when either is missing, and use the matching sentence from `shared/project-profile.md`: the
first one when there is no profile, the second when the profile is there but its `Verify` section is
absent or still `TBD`. Change nothing, start nothing.

Under `--env` none of that applies, since nothing is started: the skill is Required-soft, reads the
Team section and, on a device client, the `App` line, and states in its report when no profile was
found, per step 1 of `references/deployed-env.md`.

Where the shape names member repositories, the section's `Runs from` field says which repository each
block belongs to, and every command in that block runs from that repository's path. A block with no
`Runs from` in such a project is the same hole as a missing command: stop and send the user to
`/atk:init --audit`, because a start command run from the wrong directory fails in a way that reads
like the application being broken.

The `Commands` and `Layers` sections are read too, for the suite commands a retry re-runs and for
the names the report uses.

`--baseline` shows what the change did rather than only that it works: the same cases run first on
a temporary worktree at `<ref>`, then on the working tree, one side at a time, and each case is reported as a pair, per
`shared/before-after-evidence.md`. `references/baseline-run.md` holds the procedure. It reads two
optional lines of the Verify section, `Start needs` and `Evidence log`, and asks for each once, at
the start, where it is missing. It never checks out over the person's tree, and the baseline's
worktree sits beside the repository, never inside it. The ref and its default are there
too. The closing message quotes one verbatim pair.

## Workflow

```
[1. Preflight] -> [2. Start and wait] -> [3. Exercise and assert] -> [4. Fix and retry, at most 3]
  -> [5. Clean up and report]
```

Before step 1, read `.atk/overrides/verify.md` when it exists, per rule 7 of `shared/team-roles.md`.
Then, before anything else, create this run's trace, `<docs root>/derived/traces/verify/<run-id>.md`:
read the kit's `shared/run-trace.md` and do what it says before the file, at each step, and at the close.
Then read the progress log, per The progress log in `references/runtime-checks.md`.

### 1. Preflight

Read the profile once. Establish what is being verified and against which acceptance criteria: the
ticket, the pull request's body and the issue it links, the plan, the implementation record, or the
criteria given in the prompt. Verification with no stated criteria degrades into clicking around and
reporting that nothing looked wrong. A pull request is read per `shared/ticket-adapters.md`, and a
working tree not at its head is asked about, never checked out: the application runs from that tree.

Then the local-only check, before anything is started: the profile's `Local only` command, which
may read an environment file under rule 9 of `shared/team-roles.md` and prints the host alone. One
that would print more is not run; ask for it narrowed. A host that is not this machine stops the
run: this skill sends real requests and writes real side effects, and doing that to a shared
environment is a real outage rather than a failed test. Say what was found, and hand it to the
person the `Team` section names for the environment. A role with no name attached reaches nobody,
and a team that has no SRE deletes that row from its profile, so "tell SRE" can resolve to no one. A change under the app's directory in the profile's `App` line settles the device client here too, per The build's backend, on a device in `references/runtime-checks.md`.

Then the data store, per The data store before anything starts in `references/runtime-checks.md`:
the read-only check from the profile's `Prepare` line tells whether the store matches the branch.
A mismatch stops the run and is put to the user, every time, with the options that section lists.
It never migrates or seeds on its own judgement, never offers a migrate over a diverged history,
and backs up a store it did not create before any preparation writes to it.

Take the process inventory here as well, per `## Process management` below, and the entry listing of
every store the profile's `Shared stores` line names.

Under `--baseline`, ask the questions of step 1 of `references/baseline-run.md` here, all of them,
before anything is built. Under `--env --baseline` none of them is asked: Under `--env` in that file
says what is.

Under `--env`, the target, its confirmation and its refusals come from `shared/environment-safety.md`
through step 1 of `references/deployed-env.md`, with the availability window, the video question and
the browser and display of a headed run settled in the same turn. The local-only check, the data
store check and the process inventory are skipped, and the report says why. The case as run and its
precondition are settled by step 2 of that file before the first request.

### 2. Start and wait

`references/runtime-checks.md` holds the order: what to start, how to know it is ready, and how to
capture the logs from the first line rather than from the moment somebody thinks to look.

Under `--baseline`, nothing starts here: step 4 of `references/baseline-run.md` starts each side in
turn, the baseline first. Under `--env`, nothing starts at all: the environment is already running,
and this skill never deploys.

Never treat a start command that returned as a ready application. Wait for the readiness signal the
profile names, with a stated timeout, and report a timeout as a failure of this run rather than
retrying silently. A start that exits early for missing configuration stops the run with a question,
per Knowing it is ready in `references/runtime-checks.md`; the run never fills in values itself. An
assertion against an application still starting fails in a way that costs an hour to understand.

### 3. Exercise and assert

Send the real request, or perform the real interaction. Then assert, and the assertion is the point
of the skill.

Every case carries at least one side-effect assertion: the row that should exist, the job that
should be queued, the file that should be written, the log line that should or should not appear. A
status code is not an assertion, it is the transport agreeing to talk. Where a case genuinely has no
observable side effect, the report says which case and why, rather than letting a `200` stand in.

The three assertion shapes, with what each proves and how each is read out of a running system, are
in `references/runtime-checks.md`. Data checks use the read-only command from the profile. This
skill never writes to data by hand to make an assertion pass. A fixture a case needs, data the change
only reads, is setup rather than that, when it is written before the first request, into a store the
run may write, and listed in the report; a fixture for a shared database waits for the question
asked before any fixture; Fixtures for one case in `references/runtime-checks.md`
draws the line. A write after a request, to change what an assertion sees, is never setup.

Under `--baseline`, the cases run on the baseline worktree first and then on the working tree, one
side at a time with the inventory and cleanup of `## Process management` around each, per
`references/baseline-run.md`, and are scored there: a case wrong on the baseline and right now
proves the change, a case right on both is a control, and a case wrong now is a failure that step 4
takes like any other.

A defect that shows as steps on a screen is recorded per Recording a screen defect in
`references/ui-checks.md`, with or without `--ui`.

Under `--env`, step 3 of `references/deployed-env.md` replaces the stores of the local stack: a data,
queue or log assertion runs only through read access the person grants for this run, and a case
without it lists its side effect in Not verified. No fixture is written; a step only a person can take
waits for that person's signal, per `shared/environment-safety.md`.

Under `--ui`, `references/ui-checks.md` adds the screen comparison: the widths to check, how to
compare against the design, what counts as a difference and what does not, and the console errors to
capture while doing it. The same three-round ceiling covers the whole run, not one ceiling per mode.

### 4. Fix and retry, at most three rounds

A failed assertion may be fixed and retried. Three rounds, counted across the whole run and every
session that resumed it, and the count goes in the report whether or not it was reached.

Each round: one change addressing one identified cause, re-run the narrowest thing that covers it
per `shared/layer-verification.md`, then re-run the failed case in full. A round that changes several
things at once destroys the evidence about which one mattered.

Code a round changed is code like any other, so the gate applies to it too, per The gate, not only
the command in `shared/layer-verification.md`: name the CI job that judges the layer the round
touched, and record what the local re-run did not cover. Once, at the end, over everything the rounds
changed, rather than inside each round.

Past the third round the run stops. The escalation carries four things and is not complete without
the fourth:

1. What was tried, round by round, and what changed each time.
2. What still fails, with the assertion and its output verbatim.
3. The evidence: the logs, the data check result, the screenshot.
4. The name of the person who has to look, from the `Team` section of `.atk/profile.md`.

"Needs further investigation" is not an escalation. Rule 1 in `shared/team-roles.md` applies here as
everywhere: an owner is a person.

Under `--report-only` no round runs at all. The first failure is reported as found, no source file is
touched, and `git status` proves it. The report itself is still written: that is the flag's output,
not a change to the thing under verification. `--env` implies it, per step 4 of
`references/deployed-env.md`.

### 5. Clean up and report

Stop every process this run started, in the reverse order it started them, using the cleanup command
from the profile, then clean up the shared stores and what the run created, per Cleaning up in
`references/runtime-checks.md`: a mail catcher is left as it is. A saved login state a recording
used is deleted from the media path, per `references/ui-checks.md`. Then confirm the result rather than
assuming the command worked. Cleanup is
part of done, not an optional last step: see `## Process management`.

Under `--env`, step 5 of `references/deployed-env.md` replaces the cleanup command: what the run
itself started is stopped by its PID, the client session closed, and the files and data it made
removed or kept with a reason. The outcome may be `fix not deployed`, when the environment's build
lacks the fix being checked, or `blocked: environment unavailable`; neither concludes anything about
the product. No run record is written.

Write the report from `references/report-template.md`. It is the same report whether the run passed,
failed, or escalated. A run that found nothing still records what was exercised and what was not,
because that is what the next person needs in order to trust it.

Where a round changed code, tidy it first, with the host's code clean-up capability, `/simplify` in
Claude Code, per `shared/host-capabilities.md`. It covers only what the rounds changed, and the case
that was failing is re-run after it, on a device per Starting in `references/runtime-checks.md`: a
clean-up that turns that case red again is reverted, not debugged, and the report says so. A run whose rounds changed nothing skips this.

Then close it by handing off to `atk:git`, like any other change the kit makes: the reference
documents the change owes, the branch, the commit, and the consent line that everything past the
commit has to cross, all of it the contract in `shared/finalize-steps.md`. A
verification that ends with edited files sitting in the working tree and no decision about them is
how a fix made at six o'clock gets committed by somebody else tomorrow, inside a commit about
something else. A run that changed no code still hands over the report: it is a record, which is
committed per Persistence in `shared/artifact-paths.md`, so the commit carries the report alone.

Every commit of this run goes through `atk:git`, in a later turn too: the yes that comes after the
run closed, a commit of the report alone, a correction. Where that skill is missing, the `staged`
scan of `shared/secret-scan.md` runs after the last `git add` and before each commit.

## Process management

This skill starts long-running processes, which makes it one of the two skills in the kit, with
`atk:orchestrate`, that can leave a machine worse than it found it. These rules are binding rather than advisory.

**Work out the port before starting.** The profile does not carry one, on purpose: a port is a value
copied out of the application's own configuration, and a copy drifts. Read it from where the
application reads it, which is the `Start` command, the `Ready when` signal when that names a port,
or the configuration those two load, a file rule 9 of `shared/team-roles.md` names only on the
person's word. Put it in the report, so the next run recognises what this one left behind.

**Take an inventory before starting.** Check whether something is already listening on that port,
with `lsof -i :PORT` or `ss -ltnp` on macOS and Linux, `netstat -ano` on Windows. An occupied port is
answered by identifying and stopping the stale owner, or by reusing it when it is the same
application. It is never answered by letting the application pick another port: that is how a machine
ends up with six copies of one application and no way to tell which one the client is talking to.

Where the application chooses a port at random and nothing fixes it, say so in the report and
inventory by process instead. A port that changes every run cannot be used to recognise a leftover,
and pretending otherwise produces a check that always passes.

**Record what was started.** Command, PID, and port, for every process, in the report. A process
nobody wrote down is a process nobody will stop. An emulator the run booted is such a process. A resource the run created that is not a process, a
database, a container, a bucket, a port reverse on a device, is recorded the same way with the command that removes it.

**A shared store is treated like a port.** A cache or bucket another session reads gets an
inventory before the first request, and at cleanup exactly the entries this run added are removed
and the inventory is taken again. A database another session reads cannot be inventoried that way,
so a case that writes to one waits for an answer asked once, before any fixture or request. The rule
for evidence, that data stays where it was written, covers only a store this run alone uses.
A mail catcher, or any channel a login code arrives through, is shared whether the line names it or
not: it is listed before the request that sends the code, read from the message that arrived after
it, and never emptied. `references/runtime-checks.md` holds all four, under Cleaning up.

**Stop cleanly.** The profile's cleanup command first, then `SIGTERM`, and only then a hard kill.
Stop only what this run started. Anything else on the machine belongs to the user or to another
session, and this skill does not get to decide that it is stale. A process is stopped by the PID
recorded when it started, after `ps` shows that PID still runs that command, never by a pattern: a
`pkill -f` pattern can match the run's own shell.

**Under `--env`**, no application is started, so the inventory is the statement of what the run did
start, a browser, a recording script, the local page of a credential form, each with its command and
PID, and that each was stopped, per step 5 of `references/deployed-env.md`.

**Under `--baseline`**, the same inventory and cleanup run around each side, and the baseline's
worktree is listed and removed like a process, per `references/baseline-run.md`.

**Confirm.** After cleanup, run the inventory again and put the result in the report. "Cleanup ran"
and "nothing is left" are different claims, and only the second one is worth writing down.

## Output

Written to `docs/records/verification/<YYMMDD-HHMM>-<ticket>-<slug>.md` per
`shared/artifact-paths.md`, opening with the shared front matter block. With no ticket, `<ticket>-`
is left out, never written as `none`; the slug is six words at most. `--out` overrides the path.
Check the file's own path first, with `git check-ignore -q <file>` per Persistence in
`shared/artifact-paths.md`, and say so then.

The report holds: what was verified and against which criteria; the local-only check and its result;
the processes started, with command, PID, and port; per case, what was sent, what was asserted, and
the evidence; the side-effect assertion for every case, or the reason a case has none; the retry
count and what each round changed; what could not be verified and why; and the cleanup confirmation.
`references/report-template.md` has the sections and the reason each one exists.

## Ticket

Follow `shared/ticket-adapters.md`. The report is offered as the comment on the ticket, shown first
and posted on a yes, per the consent line in `shared/finalize-steps.md`. From a pull request, it is
offered on that pull request first, where its reviewer reads it, and on the linked issue second.
Do not move the ticket to done or to any accepted state. This skill produces evidence; accepting it
is the reviewer's act, and the distance between those two is the whole reason the kit separates the roles.

## Definition of done

- [ ] The `Verify` section of `.atk/profile.md` was present and complete, and the run stopped when it
      was not.
- [ ] The local-only check ran before anything was started, and its result is in the report.
- [ ] Every command that started, queried, prepared, or stopped anything came from the profile,
      apart from fixtures, a resource a person asked the run to create, and a command a person
      gave, each listed in the report with its reason.
- [ ] The data store's state was checked before anything started, and a mismatch stopped the run
      and was put to the user, or the report says the profile has no `Prepare` line. A store not
      created by this run was backed up before any preparation, its restore command in the report.
- [ ] Every entry the run wrote into a shared cache or bucket was removed and the listing after
      shows it, nothing was deleted from a mail catcher or any channel a code was read from, no
      case or fixture wrote to a shared database before the user answered, a profile
      with no `Shared stores` line was asked about each database instead, and every resource the
      run created was removed or left with its removal command.
- [ ] The readiness signal was waited for, not assumed from the start command returning.
- [ ] Every case has at least one side-effect assertion, or a stated reason why it has none.
- [ ] No status code is reported as an assertion on its own.
- [ ] The retry count is recorded, and no run exceeded three rounds.
- [ ] Where a round changed code, the CI gate for each layer it touched is named, and a local
      command weaker than it left the difference recorded as unverified.
- [ ] A run that hit the ceiling escalated with all four parts, including a person's name.
- [ ] Code changed during a round was tidied per `shared/host-capabilities.md`, with the failing case
      re-run afterwards, and the report says what the host's capability changed, or that the
      harness ships none and the pass was run by hand per `shared/tidy-pass.md`.
- [ ] Code changed during a round went through `shared/finalize-steps.md`, and a run that changed
      nothing says so.
- [ ] A round that changed a public contract carried its reference document and left it true, per
      `shared/spec-docs.md`.
- [ ] Under `--report-only`, `git status` shows no source file touched.
- [ ] Every process this run started is stopped, and the post-run inventory confirming it is in the
      report.
- [ ] The report names what could not be verified and why, at a path checked first.
- [ ] Under `--baseline`, the person's tree was never checked out over, the local-only check ran in
      the worktree before its side started, the two sides never ran at once, and the report holds
      both commits, each pair with its verbatim lines, at least one control, and the cleanup outputs.

Under `--env`, the items on the `Verify` section, the local-only check, the data store, the shared
stores, the readiness signal, rounds and the code they changed do not apply, since nothing is started
and nothing is fixed; the report says so once. In their place:

- [ ] The target came from `shared/environment-safety.md`, was confirmed with its kind, URL, owner
      and availability window, and no refusal of that file was skipped.
- [ ] Nothing was started but what the report lists with its PID, and each of those was stopped by
      that PID.
- [ ] No round ran, and `git status` shows nothing touched but the report and the run trace.
- [ ] Every side effect was asserted through read access the person granted, named with who
      granted it, or is listed in Not verified.
- [ ] Every step a person took names the person, the step, the backup and the restore line for a
      write, and the time the run resumed after their signal.
- [ ] No data the run did not create was changed, no wrong credential was submitted, and no
      credential was written anywhere.
- [ ] The outcome is reproduced, not reproduced, `fix not deployed`, or
      `blocked: environment unavailable`, and no run record was written.
