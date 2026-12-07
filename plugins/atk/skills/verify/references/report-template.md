# Verification report template

Loaded by `atk:verify` in step 5. The reader is the reviewer of the change, or the person who picks this up
next week: someone who was not watching the screen while the run happened and has to decide how much
of it to believe. Every section exists so they can check a claim rather than trust one.

The same template is used whether the run passed, failed, or hit the ceiling. A report that only
appears when something went wrong turns its own existence into the finding.

## Front matter

The shared block from `shared/artifact-paths.md`, with the values this skill fills in:

```yaml
---
title: "Verified: <what was verified, not what was fixed>"
status: IN REVIEW
owner: <the person who ran it>
approver: <the reviewer of the change, who accepts it, or "TBD (ask <person>)">
created: YYYY-MM-DD
updated: YYYY-MM-DD
ticket: <id or URL, or none>
---
```

The approver is a person, taken from the `Team` section of `.atk/profile.md` or asked for; when
neither gives one, `TBD` naming who can assign them, per `shared/team-roles.md`. Writing `reviewer` there
is writing a role, and a role approves nothing.

`status` opens at `IN REVIEW` and never at `APPROVED`. This skill produces evidence; approving it is
somebody else's act. Where the run escalated, the status is `DRAFT` instead, because the work is not
finished and a reader who sees `IN REVIEW` will assume it is.

## In short

Before section 1, the summary from The opening summary in `shared/plain-writing.md`: what was
exercised, with the cases counted, what passed and what did not, anything done to a shared store,
what was not verified, and who acts next. A run that escalated says so in its first sentence.

The prose of every section below follows the same file. What was sent, what came back, and each
command's output stay verbatim.

Under `--baseline`, one representative verbatim pair from section 3 follows the sentences as a code
block, baseline then working tree, per `shared/before-after-evidence.md`.

## 1. What was verified, and against what

The change or feature, and the criteria it was checked against, quoted rather than referenced:
acceptance criteria from the ticket, the plan, or the implementation record. Where the criteria were
given in the prompt and exist nowhere else, say that, because it tells the reader that this list was
not reviewed by anybody before the run.

Anything in scope that was deliberately not verified goes here too, with the reason, rather than in
section 6. Something excluded on purpose is different from something that could not be checked.

## 2. Environment

The result of the local-only check from step 1, with the command and its output. This is first
because it is the section that stops a reader worrying that these assertions were made against a
shared environment.

Then the data store: the `Prepare` check and its output, and, where it found a mismatch, whether
the store lagged or had diverged, with any foreign migration named, what the user chose and each
command that followed. Before any write to a store the run did not create, the backup's path and the
command that restores it; after it, the check run as the application's own connection, and any
environment repair it led to. Where the profile has no `Prepare` line, say so here and
again in section 6.

Then the processes started, one row each: command, PID, port, and what the readiness signal was and
how long it took. Resources the run created that are not processes follow, each with the command
that removes it, and the fixtures written before the first request, each with its command and the
case that needs it.

Where the client was an app on a device: the platform, its OS version, the device kind, and the
device itself, recorded per Two IDs per device in `shared/device-sessions.md`, the progress log
standing for the run log; then the automation's telemetry
setting as the person reported it. Then the build: the install command, the commit it was built from, its version
with the source that version came from, and the check of its backend with the source that check
rests on, the repository or the person's confirmation, per The build's backend, on a device in `references/runtime-checks.md`. An emulator this
run booted is one of the processes above; a port reverse, or the stack listening on the host's LAN
address for a real device, written by that kind and never the address, is one of the resources.

### Under `--env`

In place of the local-only check, the data store and the processes started:

- **The target.** The test plan's row by name, or the answers given for name, kind, URL and owner
  and who gave them; the kind, the URL as What leaves the run in step 5 of
  `references/deployed-env.md` allows it, the owner, and the availability window with who gave it;
  who confirmed the target; the mode, reproduce or check, and the answer to the trace question.
- **The build.** What the environment itself shows of its version, and where it was read, or what
  the person said; on a device client, the build installed on the device, per
  `shared/environment-safety.md`.
- **Read access.** What the person granted for this run, a query, a log viewer, a read-only
  connection, and who granted it; or that none was granted.
- **Steps a person took.** Each one: the person, the step, for a write the backup query and the
  restore statement with its values redacted, the signal they gave, the time the run resumed, and
  whether the restore was run or the change kept, and why.
- **What the run started.** `nothing started`, or each browser or script with its command and PID.
- **The profile.** Where none was found, that line, since the run continued without one.

## 3. Cases

One block per case. Each block holds:

- **Sent**: the request or the interaction, in full.
- **Received**: the response, including the status, or the screen.
- **Asserted**: the side-effect assertion, its shape from `references/runtime-checks.md`, and its
  before and after where the shape is data.
- **Result**: pass or fail, and for a fail, what the difference was.

Under `--env`, two blocks come before the cases. **The case as run**: the precondition, the steps,
the current behaviour and the expected one, quoted from the defect report or the ticket, so a reader
sees what was run before any result. **How the precondition was met**: the query or the path through
the screens, the account by role, and who ran or granted what. Each case's **Result** is reproduced
or not reproduced (verified or failed), or `blocked: environment unavailable` with the owner named.
Every value in The case as run, Sent, Received and Asserted passes What leaves the run in step 5 of
`references/deployed-env.md` before it is written: an `Authorization`, `Cookie` or `Set-Cookie`
header and any token as `<redacted: kind>`, and a person's data masked.

A case with no side-effect assertion says so in its own **Asserted** line, with the reason. This is
the line the whole report is built to make visible: a case whose evidence is a status code is either
a read, or it is unverified and pretending otherwise.

### Under `--baseline`

The cases take the paired form of `shared/before-after-evidence.md`, built from the extraction
script of `references/baseline-run.md` rather than copied by hand. First the summary table, one row
per case with its input, the baseline's output, the working tree's output, the status on each side,
and the verdict from that file's step 7: proves the fix, control, or failure, the controls listed
apart. Then per case:

- **Sent**: once, since both sides received the same request.
- **Received** and **Asserted**: for the baseline, then for the working tree.
- **Verbatim**: the lines each side printed for the case, before then after, in one block, masked.

Above the table, the baseline's own facts, so a reader can check the working tree was never
touched:

- `<ref>` and the commit it resolved to, and the commit of the working tree.
- The files copied into the worktree, by path, and the migration question's answer.
- The process inventory before and after each side.
- The five cleanup outputs of step 9 of `references/baseline-run.md`, verbatim.

## 4. Screens

**Under `--ui`, or when a screen defect was recorded.** Per screen: the widths checked, the states checked, the reference compared
against, the screenshots, and the differences found. Differences judged not to count are listed too,
with the judgement, per `references/ui-checks.md`.

Console output belongs here: every error, the warnings that name the change's own code, and the
pre-existing warnings with the evidence that they are pre-existing.

A screen defect recorded per Recording a screen defect in `references/ui-checks.md`, under `--ui` or
not, adds one line per recording: what it shows, its path at the media directory, and the form
proposed and the one produced, with the reason where they differ. Under `--baseline` the two sides'
recordings are linked side by side. A recording whose defect did not show says so, with the number
of attempts, and a saved login state the run deleted at cleanup is named there.

## 5. Rounds

How many rounds of fix and retry ran, out of three. For each: what failed, what one change was made,
and what happened on the retry.

Write this section even when the answer is zero rounds. "Passed on the first run" is information
about the change, and a missing section reads as a forgotten one.

Where at least one round changed code, add one line for the tidy step per
`shared/host-capabilities.md`: what the clean-up changed, or that it changed nothing, or that it was
reverted and why, or that the harness has no such capability. A run of zero rounds leaves the line
out, because there was nothing to tidy.

Where the ceiling was hit, this section carries the four parts of the escalation from step 4 of
`SKILL.md`, ending with the name of the person who has to look. The report then stops here: no
conclusion, no recommendation dressed as a result.

## 6. Not verified

What could not be checked, and why. A queue with no consumer running, a screen with no design to
compare against, a case whose data could not be set up, a path that needs an integration this machine
cannot reach. Where the run had no device client settled at step 1, each acceptance criterion that
needed the app on the device, listed as not exercised, with that reason. Under `--env`, each side
effect no granted access could read, each case that needed the screen with no browser automation,
each step that would have changed data the run did not create, and each case that would have
submitted wrong credentials, each with its reason and the person who can do it.

An empty section here is a strong claim. Write it only when every case in section 1 was actually
exercised and asserted, and say so in those words.

## 7. Cleanup

The cleanup command, its result, and the post-run inventory showing nothing is left listening. Both
halves. "Cleanup ran" and "nothing is left" are different claims, and only the second is worth the
reader's trust.

For each shared cache or bucket, how many entries each of the three listings held, before the first
request, after the last, and after the removal, with the entries added and removed named between
them. Never the full listing, and a name carrying a credential, a session identifier, or personal
data by its kind, per Cleaning up in `references/runtime-checks.md`. For each shared database, what the
user answered, and the rows each case left there when the answer was to run them. For each mail
catcher or other channel a code was read from, how many messages each listing held and which message
the code came from, never the code or the link, and a statement that nothing was deleted from it.

On a device: whether an emulator this run booted was shut down, or one the person had running left
as it was; the build left installed, by identifier and version; each port reverse removed, with the
device's list read again after; and what the listing of running emulators and attached devices
showed after cleanup, beside what it showed at preflight.

Under `--env`: each PID the run stopped, with the `ps` line read before it; the client session
closed; the saved login state, any credential file the run made, and the uncut video, each deleted
or why not; and the data the run created through the product, removed by identifier or kept for the
defect with its reason.

Anything deliberately left running or left in place, why, and how to stop or remove it. A backup
taken before a preparation is always in this list, with its restore command.

## 8. Found on the way

Anything noticed that is not this verification's to fix: a case nobody had thought to check, which
goes back to `atk:qa`; a second defect, which goes to `atk:fix`; a gap in the design. One line each,
with enough detail to become a ticket.

An empty section is fine and common. A section used to park something this run should have verified
is not.
