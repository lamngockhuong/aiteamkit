# A deployed environment (`--env`)

Loaded by `atk:verify` under `--env <name|url>`, at steps 1, 3, 4 and 5. It turns the skill from a
run of the local stack into a developer checking, or reproducing, one ticket on a deployed
environment that is not production: a development or a staging environment the team shares. Without
`--env` nothing in this file applies, and the skill behaves exactly as `SKILL.md` describes.

Every rule about the target, what the run never does, the lock threshold, credentials, a step only a
person can take, and a target lost part-way through, comes from `shared/environment-safety.md`, read
before the first request and again before every login. This file says only what `atk:verify` does
with those rules. Nothing here loosens one of them.

The line with `atk:run-cases` is not the environment. `atk:run-cases` executes an approved cases file
and writes a run record for the QA lead; this run checks or reproduces one ticket, writes the
verification report of `references/report-template.md`, and never writes a run record or offers
`atk:qa --bug`.

## What changes under `--env`

| Step | Without `--env` | Under `--env` |
|------|-----------------|---------------|
| 1. Preflight | The Verify section is required; local-only check, data store check, process inventory | The skill is Required-soft; the target comes from the shared file; the local-only check, the data store check and the process inventory are replaced, below |
| 2. Start and wait | The stack starts | Nothing starts: the environment is already running, and the run never deploys |
| 3. Exercise and assert | Data, queue and log read from the local stack | Side effects asserted only through read access the person grants for this run; otherwise Not verified |
| 4. Fix and retry | Up to three rounds | No round: `--report-only` is implied, since a fix is only visible on the environment once the team deploys it |
| 5. Clean up and report | The stack stopped through the profile | What the run itself started stopped by PID; outcomes include `blocked: environment unavailable` |

`--ui` and `--baseline` combine with `--env`. `--baseline` then takes an earlier `--env` report as
its before side, per Under `--env` in `references/baseline-run.md`.

## 1. Profile and target

**The profile.** Under `--env` the skill is in the Required-soft group of
`shared/project-profile.md`: it continues without a profile, and its report states that none was
found. It reads the Team section for names and, on a device client, the `App` line for the
application ID. It reads none of the Verify section's `Start`, `Ready when`, `Logs`, `Prepare`,
`Shared stores`, `Cleanup` or `Local only` lines, since each of them is about a stack this machine
runs.

**The target.** Per Where the target comes from in `shared/environment-safety.md`: the
`Environments` row of the feature's test plan when a plan exists and `--env` matches one row's
`Environment` exactly; otherwise `--env` is taken as a URL or a name, and the person is asked the
environment's name, kind, URL and owner, in one turn per `shared/host-capabilities.md`. The owner is
the row's `Provided by`, or the person named in the answer: the person every stop of this run names,
and the person who supplies a lock threshold nobody wrote down. A row is never chosen for the person.

**The confirmation, in the same turn.** Everything Acceptable targets of the shared file asks, the
name, kind and URL together, whether others are using the accounts now, and when the environment is
up and who runs its schedule, per When the environment is up, and with it:

- **Video.** Whether the person needs a video of the reproduction, and if so whether the browser
  automation the harness offers can record one. An automation that only takes screenshots cannot,
  and the person is told now, before the run, not after it. The fallback is the one Recording a
  screen defect in `references/ui-checks.md` names: the project's own Playwright where it has one,
  asked before anything is installed, or text.
- **A browser and a display, for a headed run.** A browser build already installed on the machine
  is preferred to installing one, and installing one is asked first. A shell with no display is
  never guessed into one: the person is asked which display to use, or whether the run goes
  headless.

**The refusals** are the shared file's, every one of them and no other: production by `Kind`, a
name or a host that says `prod`, the local stack, a target that cannot be reached, a row whose owner
has no name. A local target is refused with the line "a local target is `atk:verify`'s without
`--env`: run `atk:verify` without it". Nothing is started, built or sent before the confirmation.

**What step 1 skips, and says it skipped.** The local-only check, since the target is known not to
be local; the data store check of The data store before anything starts in
`references/runtime-checks.md`, since the run prepares no store; and the process inventory of
`## Process management`, replaced by the line `nothing started` in the report's Environment section
until the run starts a browser or a script of its own, recorded per step 5 below.

**A device client**, in this version, only where the harness lists device automation and the
profile has an `App` line, settled with the target. It follows On a device in the shared file and
`shared/device-sessions.md`: a device already running, the deployed build already installed and
picked by the person among the packages sharing the `App` line's application ID, its backend read
and matched to the confirmed row. The build-and-install path of Starting in
`references/runtime-checks.md` is off under `--env`: the run never boots an emulator, builds,
installs or uninstalls an app, and never clears data on a deployed build.

**Without browser automation**, the run does not stop. Request cases run; each case that needs the
screen goes to Not verified with that reason, per Browser automation in `shared/host-capabilities.md`.

## 2. The case, its precondition and its accounts

**The case as run.** Criteria come from the ticket, the pull request or the prompt, as at step 1 of
`SKILL.md`. A reproduction takes from the defect report its precondition, its steps, the current
behaviour and the expected one, quoted, and writes them into the report as The case as run before any
result, so a reader sees what was run. Where the report leaves one of them out, the person who filed
it is named in the session as the one who supplies it, and the run asks rather than invents.

**The precondition first, before any question.** Building the state the case starts from is most of
a reproduction. Read the code that decides that state: the condition that shows the screen, the
field that holds the flag, the job that sets the status. Then offer the person one of two ways to
find or build a matching account:

- a read-only query that finds an account already in that state, run by the person, or through read
  access they grant for this run, per step 3 below;
- a path through the screens that builds the state with the product's own controls, on data the run
  creates.

A state only a write to a data store can reach is a step only a person can take, per step 3 below.
The report says how the precondition was met, and by whom.

**Accounts.** Only the accounts the ticket's steps need, and no others, through the routes of
Credentials in the shared file, in its order: the local form that records nothing, a file the person
names, opened only when `git check-ignore -q` passes, and the session last. The lock count runs
across the whole run. Where no threshold is known, it is written `TBD (ask <environment owner>)` and
the run never tries an account again after a failed login.

## 3. Exercise and assert

Step 2 of `SKILL.md` does nothing under `--env`. Step 3 sends real requests to the deployed URL, or
drives the browser or the device on it.

**A status code is still not an assertion.** Every case carries a side-effect assertion, as
`SKILL.md` requires. On a deployed environment the data, queue and log shapes of
`references/runtime-checks.md` are read only through read access the person grants for this run:

- a read-only query they run and paste back, before and after;
- a log viewer they open, or name for the run to read;
- a read-only connection they name.

Each is recorded with who granted it. The run never opens a connection of its own to the
environment's data store, queue or logs. Without granted access, the case's side effect goes to Not
verified with that reason; a `200` never stands in for it.

**No fixture.** The run writes none. Data it needs is created through the product, on the case's own
path, marked as the case's, and listed for clean-up by identifier.

**What the run never does** is the shared file's list, and this is how `atk:verify` meets each item:

- a step that would change or delete data the run did not create, an edit on an existing record, a
  delete, a status transition, a permission change, is never automated: the run stops at that step
  and hands it over per A step only a person can take, or leaves the case in Not verified with the
  reason;
- a case that submits wrong credentials is never run by the agent: it goes to Not verified, with
  the person who can run it by hand named;
- nothing is concluded that the run did not see.

**A step only a person can take** follows the section of that name in the shared file: an `UPDATE` on
the development database, a feature flag, a fresh account. The run prepares the exact command, and
for a write the read-before-write query and the restore statement; the named person runs all three;
the run waits for their explicit signal, records the time it resumed and what they reported, and
checks reachability again before its next request, since an environment on a schedule may have gone
down meanwhile.

**Recording.** A defect that shows on a screen is recorded per Recording a screen defect in
`references/ui-checks.md`, and the recording question of `shared/before-after-evidence.md` is asked
first on any environment whose kind is not `development`. A Playwright trace and a saved login state
are kept only on the person's yes to the question that says what they hold, per the one exception in
Credentials of the shared file; otherwise only the video is kept. A recording runs across the pauses
of a person's step, and the signals of the run give the cut points: the delivered video is cut to
the reproduction, login and setup left out, and the cut points are written into the report. The uncut
recording stays at the ignored media path until the person confirms the cut one, and is deleted at
clean-up.

**A device client** is driven per `shared/device-sessions.md`, one app session for the run, on the
deployed build the person picked.

## 4. No rounds

Step 4 of `SKILL.md` never runs under `--env`. The first failure is reported as found, and
`git status` at the close shows nothing touched but the report and the trace. A fix is checked on
the environment once the team has deployed it, by running the same ticket again with
`--baseline <this report>`.

## 5. Clean up, the outcome, and the report

**What the run started, stopped by PID.** No application process is this run's. A browser, a
recording script, or a local page for the credential form the run started is recorded with its
command and PID when it starts, and stopped by that PID after `ps` shows that the PID still runs that
command. Never by a pattern: `pkill -f` matches its own shell as readily as its target.

**Then, in order:** the client session is closed; a saved login state, any file holding a credential
the run made, and the uncut video once the cut one is confirmed are deleted; data the run created
through the product is removed by its identifier, or kept for the defect with the reason, and the
report lists which.

**Three outcomes.** Per case and for the run: reproduced (or verified); not reproduced (or failed);
and `blocked: environment unavailable`, per A target lost part-way through in the shared file, which
names the owner and the window and concludes nothing about the product. A case that never ran because
the environment went away is never written as not reproduced.

**The report** is `references/report-template.md`, with the fields Under `--env` in each section
names, at the path of `## Output` in `SKILL.md`. It is offered as the ticket comment, as without
`--env`. No run record is written and no `atk:qa --bug` is offered: a defect found here goes to
`atk:fix`, and a case nobody had thought of goes back to `atk:qa`, per Found on the way.

## The progress log

The progress log of The progress log in `references/runtime-checks.md` holds, under `--env`: the
confirmed target with its kind, owner and window, and who gave each; the read access granted and by
whom; each step a person took, with who did it, the signal and the time the run resumed; each case
with its outcome; and each process the run started, with its command and PID. A resumed session
confirms the target again and checks reachability before its first request.
