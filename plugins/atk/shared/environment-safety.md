# Environment safety

What a run on a deployed environment may and may not do: where its target comes from, what makes a
target acceptable, what the run refuses whatever the person asks, and how credentials are handled.
Referenced from `skills/<name>/SKILL.md` and its references as `shared/environment-safety.md`, which
is `../../shared/environment-safety.md` relative to a skill file.

It also says when the environment is up, how a step only a person can take is handed over, and what
a run does when its target goes away part-way through.

Read by `atk:run-cases` at step 2 of its workflow, and again by every later step of it that is about
to touch the environment: recon, every login, and the rounds. Read by `atk:verify` under `--env`,
through `skills/verify/references/deployed-env.md`, at its preflight and before every login. Cited by
`before-after-evidence.md`, for the one exception in Credentials, by `team-roles.md`, for the one
standing read of a credential file, and by `project-overrides.md`, whose row 8 lists the limits
below. Where a rule's consequence differs by skill, the rule is here and the consequence is the
reading skill's, named beside it.

Every rule about the target is checked before the first request, because a run pointed at the wrong
place does its damage on the first click, not at the end; the lock rule and the credential rule apply
at every login after that.

## Where the target comes from

The target is a row of the `Environments` section the feature's test plan resolves to, per Reading a
section in `skills/qa/references/test-plan-template.md`: the feature plan's own `Environments`
section where it has one, a heading of that name anywhere but under Differences from the master
plan, otherwise the master test plan's, found per Where the master plan is in the same file,
with the rows the feature plan's `Environments` table under Differences adds or replaces. The person names the
row, with `--env <name>` or in answer to the question the skill asks when the plan has more than
one. `--env` must match one row's `Environment` exactly; a name that matches none, or several, is
asked about with the rows listed. A reading skill that takes a URL as well, as `atk:verify --env`
does, matches it against the scheme and host of each row's `URL or location`, under the same rule.
A row is never chosen for them: two rows with similar names are the usual way a run reaches the
wrong environment.

From that row the run takes:

| Column | Used for |
|--------|----------|
| `Environment` | The name written into the run's own record: in `atk:run-cases` the record's `Environment` header field, followed on a device client by the suffix The record in `skills/run-cases/references/execution.md` gives; in `atk:verify --env` the Environment section of its report |
| `Kind` | Whether the run may proceed at all, per Acceptable targets below |
| `URL or location` | The base URL, or on a device client the backend the build must talk to, matched per On a device below; an empty cell is asked for, from the person the row names |
| `Data` | What recon expects to find, the test accounts by role, and the lock threshold; never a credential, per the last paragraph of Credentials below |
| `Provided by` | The environment owner: the person a stop names, and the person who answers what the row leaves open |

A row whose `Provided by` holds a role with no name, or nothing, stops the run before any request,
per rule 1 of `shared/team-roles.md`: a stop that names nobody reaches nobody. The session says which
row and asks the person who started the run to get a name into the plan that holds the row from its
owner.

Where that reading finds no `Environments` section, the run asks the person for the environment's
name, kind, URL, and owner, and takes the answers as the row, each recorded with who gave it. It
never invents a row. What the reading skill writes and offers about the missing plan is its own: in
`atk:run-cases`, per Recon the environment in `skills/run-cases/references/triage.md`; in
`atk:verify --env`, which needs no test plan, the answers and who gave them in its report, per
`skills/verify/references/deployed-env.md`.

## Acceptable targets

The run proceeds only when both hold:

1. The row's `Kind` is `staging` or `development`, or a term of the project's own with one of those
   two beside it.
2. The person who started the run confirms it, in answer to a question that shows the row's name,
   kind, and URL together, and on a device client the deployed build's package for the person to
   pick, per The device and the app are there below, and the build's variant, read from the device
   the reading skill confirmed or given by the person in answer to this question, and the
   backend it was read to use, per On a device below. The same question asks whether another run or another tester is using the
   row's test accounts now, for The lock threshold below, and when the environment is up, per When
   the environment is up below. The confirmation is asked once per run, before the first request.

It stops, and changes nothing, in each of these cases:

| What is found | Why | What the session says |
|---------------|-----|-----------------------|
| `Kind` is `production`, or a project term with `production` beside it | The run creates data, logs in with real accounts, and leaves records behind. On production each of those is an incident | That this skill never runs against production, and the row's owner by name |
| The name or URL carries `prod`, `production`, `live`, or the team's own word for it in the plan's language, as a whole word or a whole part of the host name, whatever `Kind` says. `product` and `delivery` do not match | A `Kind` cell is one person's typing; a URL that says `prod` is the stronger evidence, and the two disagreeing is a question for the owner | The disagreement, and the owner by name as the person who settles it |
| `Kind` is `local`, or the URL is `localhost`, a loopback address (`127.0.0.0/8`, `::1`), `0.0.0.0`, this machine's own host name or address, or on a device client the emulator's alias for the host loopback (`10.0.2.2` on the Android emulator) | The local stack is the developer's, and `atk:verify` is the skill that runs it, with the process management a local run needs | That a local target is `atk:verify`'s, without `--env` |
| The URL cannot be reached, or answers with an error other than a gate's, see Credentials below; on a device client, any answer below `5xx` from the backend counts as reachable. Not checked by a dry run, such as `atk:run-cases --dry-run`, which sends nothing | A verdict against an environment that is down is about the environment, not the product | What was tried, by status class, and the owner by name. The run never falls back to another row |

A private-network address is not a local one: a development environment often lives on one. The
question is whether the address is this machine, not whether it is public, which is why the
emulator's alias for the host loopback is local.

The refusals hold for every host the run reaches, not only the row's URL. A page the client is
redirected or navigates to, and a request the run can see the client send, to a host that one of
the refusals above names stops the run as that row would, naming the owner. A host outside the row
that names none of them, a shared sign-in page, is recorded in the run's log with the page that led
there.

### When the environment is up

A development or staging environment may run on a schedule, switched off at night or at the weekend,
and nothing on disk may say so. Unless the row's `Data` cell states when it is up, the confirmation
question above also asks when the environment is up and who runs its schedule. The answer is kept
with who gave it where the reading skill keeps its target: in `atk:run-cases`, the triage report,
per The triage report in `skills/run-cases/references/triage.md`; in `atk:verify --env`, the
report's Environment section and its progress log. A run that cannot finish inside the window says
so before its first request, not after the environment went away. The answer is never taken as a
promise: reachability is still checked before the first request and again after every step a person
takes, per A step only a person can take below.

### A target lost part-way through

Reachability lost after the run started, every page answering `5xx` or no answer at all, stops the
run with the outcome `blocked: environment unavailable`, which is neither a pass nor a fail. The
session names the environment owner, and the window where one was given, and the run concludes
nothing about the product from what it did not see. It never carries on against another row. A gate
asking for its credentials again is not this outcome: that is the gate forgetting the session, per
Credentials below. How the outcome is written is the reading skill's: in `atk:run-cases`, the cases
attempted and still unsettled end `Pending` with that reason, per Rounds in
`skills/run-cases/references/execution.md`; in `atk:verify --env`, it is the outcome of the run and
of each case it stopped, per `skills/verify/references/deployed-env.md`.

### On a device

Where the run's client is an app on a device, chosen by the reading skill before the target, the row is still the
target, and every rule above applies to it. Four things are added, all checked before the run
launches the app, so before its first request, and the methods they use are in
`shared/device-sessions.md`.

- **The device and the app are there.** No device answers under the confirmed serial, or no
  package sharing the application ID of the profile's `App` line `Id` is installed on it: the run
  stops before its first request and names what is missing. The deployed build's package is the person's pick among
  those, per The device in `shared/device-sessions.md`, asked in the confirmation of Acceptable
  targets, since the `Id` names the local variant. It never installs the app itself. A device client that became a dry run, for
  want of device automation, skips this check, since it sends nothing to the device.

- **The client is not the target.** An emulator on this machine is not a local target, and does not
  trigger the local refusal. The refusal applies to what the build talks to: a row of `Kind` `local`
  stops the run as it does for a browser.
- **The build must point at the confirmed row.** The backend each build variant uses is read per
  Reading a build in `shared/device-sessions.md`, from the build configuration in the repository and
  never from a file rule 9 of `shared/team-roles.md` keeps unread, and the variant installed on the
  device is read as Which variant is installed in that file says. A backend matches the row when
  its scheme and host, and its port where either names one, are those of the row's cell, or of the
  backend host the row's owner gave for it. Where the cell names the web application rather than a
  backend, or nothing, the owner is asked once which backend host the build must point at, and the
  run's log records the answer and who gave it. A variant whose backend is anything but the confirmed
  row's, production, local, another row, or a host no row names, stops the run exactly as a
  production or local row stops it, naming the row's owner. Where the repository does not say, the
  person confirms that the build points at the row, and the run's log records that the check rests on
  their confirmation.
- **The build is identified** per Its version, under Reading a build: its version and build number
  go into the run's own record, the record's `Build` in `atk:run-cases`, and the run's log says
  which source they came from.

### A row with no usable `Kind`

A test plan written before `Kind` existed has no such column; a row may also leave the cell empty, or
hold a term with none of the four values beside it, `QA` or `sandbox`. Each is handled the same way.
The run asks the person which kind the row is, with the four values to choose from, and records the
answer in the run's own record with who gave it and how, in `atk:run-cases` the record's
`Environment` header field:
`Environment: <name> (kind: staging, given by <person> in the session; the test plan has no Kind)`.
The answer is never written back into the plan that holds the row, whose owner edits it, and the
session says what
is missing so that owner can fix it. An answer of `production` or `local` stops the run exactly as
the cell would have. An answer the owner gave rather than the person is recorded with the owner's name
and where they gave it.

## What the run never does

These hold whatever a reading skill's own scoring says, the triage of `atk:run-cases` among them, and
whatever the person asks during the run, and no override removes any of them: together they are row 8 of What an override cannot change
in `shared/project-overrides.md`, and an instruction that asks for one is skipped and said so.

- **A target that is production, or the local stack.** Acceptable targets above.
- **A case that changes or destroys data the run did not create.** Edit and save on an existing
  record, delete, cancel, withdraw, revoke, bulk changes, a status transition, an account or
  permission change. The environment is shared, other testers are part-way through using that data,
  and the run that destroyed it cannot put it back. Such a case is never automated, whole: automating
  the harmless first half still leaves the run one click from the destructive step. In `atk:run-cases`
  it is `MANUAL`, per The verdict in `skills/run-cases/references/triage.md`; in `atk:verify --env`
  the whole case is handed to a person per A step only a person can take below, or listed in Not
  verified, per `skills/verify/references/deployed-env.md`.
- **A case that submits wrong credentials.** A wrong password, an expired code, an invalid token. Each
  attempt counts toward a shared account's lock, and the lock stops every tester on the environment,
  not only this run. Never automated, always, whatever account the person offers for it: in
  `atk:run-cases` it is `MANUAL`, per The verdict in `skills/run-cases/references/triage.md`; in
  `atk:verify --env` it is listed in Not verified with the person who can run it by hand.
- **A result nobody observed.** A pass or a fail only for what the run saw in this run, `Passed` or
  `Failed` per `skills/run-cases/references/execution.md` in `atk:run-cases`; this is the limit every
  agent-executed run exists to keep.
- **More rounds than the reading skill allows.** In `atk:run-cases` at most three, never a fourth,
  per Rounds in `skills/run-cases/references/execution.md`; in `atk:verify --env` none, since a fix
  is only seen on the environment once the team deploys it.

### The lock threshold

How many failed logins lock an account is a fact of the project, and it lives in the `Data` cell of
the row, in whichever plan holds it, where `skills/qa/references/test-plan-template.md` asks for it. The run
counts every failed login it causes on each account, a wrong one-time code or a mistyped password
included, since the product counts them the same way, and the count is per run, across recon and
every round: a round that asks again does not start it afresh.

After a failed login, the run tries that account again only while one more failure would still leave
the count below the threshold. With a threshold of three, one failure leaves room for one more try;
a second failure ends every login on that account for the rest of the run. Where the person said
another run or tester is using the same accounts, the run counts as if the threshold were one lower,
since their failures add to the run's and the run cannot see them.

Where the plan does not state it, the threshold is written `TBD (ask <person>)`, the person being the
one the reading skill names, and the run never tries an account again after a failed login: what
depended on that account becomes unresolved, and the session names that person as the one who
supplies the figure. In `atk:run-cases` the person is the QA lead and the line is in the triage
report, per `skills/run-cases/references/triage.md`; in `atk:verify --env` it is the environment
owner, and the line is in the verification report. Guessing a number is how a run locks the account
a whole team tests with.

## A step only a person can take

Some steps a run needs it may not take itself: a write to a data store, a feature flag switched, a
fresh account made by an administrator, a state only a batch sets. Such a step is handed to a person,
and the hand-off carries all of these:

- **The person, by name.** The person the reading skill names, or the environment owner; never "the
  team", per rule 1 of `shared/team-roles.md`.
- **The exact step.** The command to run, or the path through the screens, control by control.
- **For a write to a data store, a backup and a way back.** A read-before-write query whose output
  the person keeps, the rows it expects, by key and by count, and a restore statement that puts back
  what that query read, all prepared by the run. The write selects exactly the rows the read did,
  by the same condition; a read that returns other rows, or another count, stops the hand-off before
  the write, and the person says what they saw. The person runs the read and the write; the restore
  goes back to the same person when the run closes, or at once when the write failed or touched rows
  it should not have, and the run records whether they ran it or kept the change, and why. The run
  never runs the write, the backup or the restore itself.
- **The signal.** The run waits for an explicit word from that person that the step is done and what
  they saw. Silence, or time passing, is not the signal.

When the signal comes, the run records the time it resumed and what the person reported, and checks
reachability again, per Acceptable targets above, before its next request. A step nobody does leaves
what depended on it unresolved, never assumed done. Where a step a person takes happens inside the
client, a one-time code or a CAPTCHA, the reading skill's own rule for it applies as well: in
`atk:run-cases`, A step a person does in `skills/run-cases/references/execution.md`.

## Credentials

The run needs accounts, and often a gate in front of the application, such as HTTP Basic
authentication, before the application's own login. A gate of that kind sits in front of a browser;
on a device client, a gate in front of the backend is the reachability check's, below, and a
sign-in screen inside the app is a login like any other. Credentials come from one of three places,
in this order, since what is typed into a session stays in its transcript:

1. **Typed by the person into a local form that records nothing**, wherever the browser automation
   shows the person a window. The run opens a page served from this machine in a browser context of
   its own, apart from the one under test, and takes no screenshot, video, trace or snapshot of it.
   The person types the values there. A script of the automation reads the fields and hands the
   values to the client session in the same call, holding them in memory only, and returns nothing
   that contains them: the values are never read back into the session, the transcript or a file.
   The context is closed once the values are taken. Where the automation shows no window, this route
   is not offered.
2. **Read from a file the project keeps for this purpose**, when the person names one. A file inside
   a repository is opened only when `git check-ignore -q <path>` succeeds; a file the repository
   would commit is not read, and the session says why. A file outside every repository, where
   `git check-ignore` answers that it is not in one, is read. A credential in a committable file is
   already a leak, and reading it would carry it into the run. This is the one standing read of a
   credential file that rule 9 of `shared/team-roles.md` allows, and the rest of that rule still
   holds: what is read is used, never quoted.
3. **Asked in the session**, last, for what neither route above can carry, for the accounts the run
   needs, and no others. In `atk:run-cases` those
   are the accounts the `Pre-condition` cells of the cases recon covers need, and under `--only` the
   accounts of the cases `--only` names, per Recon the environment in
   `skills/run-cases/references/triage.md`; in `atk:verify --env`, the accounts the ticket's steps
   need.

A shell command the session runs on the person's behalf has no terminal to read from, so it cannot
prompt for a secret. A route that needs a terminal is run by the person in a terminal of their own,
and the session takes only its outcome, never the value.

Wherever a credential came from, it is never written anywhere: not into the triage report or any
other report the run writes, the run log, the record, a defect, a commit message, an issue, or the
session's own replies. One exception, bounded: a Playwright trace and a saved login state, which
carry the session cookies and, behind an HTTP Basic gate, the gate's password, may be written to the
run's ignored media path, and only on the yes of the person who started the run to the question the
reading skill asks, which says so before anything is recorded: in `atk:run-cases`, Recording a
failing case of `skills/run-cases/references/execution.md`; in `atk:verify --env`, the trace
question of step 1 of `skills/verify/references/deployed-env.md`. The saved login state is deleted at
clean-up; the trace stays at that ignored path, is never committed, and leaves it only as that
section says. Neither is quoted anywhere, and on a no only video is recorded. An account is named by
its role or its test handle, `Service Admin test account`, as `skills/qa/references/test-run.md`
already requires. A one-time code the person types is used once and repeated nowhere.

A gate in front of the application is passed before the first page of the application is opened,
the reachability check included: a `401` carrying a `WWW-Authenticate` header on the first request is
the gate, not an environment that is down, so the gate's credentials are asked for, the gate is
passed, and the check is made behind it. The gate is passed again whenever the client session is
reset.

Browser automation shows no prompt for such a gate. The gate's credentials go into the browser
context's own option for HTTP authentication, set before the first navigation, wherever the
automation offers one. Without it the navigation fails with an error such as
`net::ERR_INVALID_AUTH_CREDENTIALS` rather than a `401` page. That error, like a `401` carrying
`WWW-Authenticate`, is the gate: it never makes the target unreachable, and the run never retries
it with a guess. A wrong gate password leads only to a question to the person who gave it.

Where the automation has no such option and the gate is passed by putting the credentials in the
first URL, the password is
percent-encoded (`@` as `%40`, `#` as `%23`, `/` as `%2F`), since an unencoded `@` sends the
navigation to another host. That URL is never logged and never captured in a screenshot. A `401`, or
a credential prompt part-way through the run, is the gate forgetting the session, never a defect:
pass it again and carry on.

A credential found where it should not be, in a page, a response, the cases file itself, or a plan
read through a connection, a password in the `Data` cell of a master test plan kept in a spreadsheet
among them, is never used and never quoted. It is reported in the session by kind and place, never
by value, and its owner is named as the person who rotates it, with the plan's owner as the person
who removes it from the plan.
