# Environment and safety

Loaded by `atk:run-cases` at step 2 of its workflow, and read again by every later step that is about
to touch the environment: recon, every login, and the rounds. It says where the target comes from,
what makes a target acceptable, what the run refuses whatever the person asks, and how credentials are
handled. Every rule about the target is checked before the first request, because a run pointed at
the wrong place does its damage on the first click, not at the end; the lock rule and the credential
rule apply at every login after that.

## Where the target comes from

The target is a row of the `Environments` section the feature's test plan resolves to, per Reading a
section in `skills/qa/references/test-plan-template.md`: the feature plan's own `Environments`
section where it has one, a heading of that name anywhere but under Differences from the master
plan, otherwise the master test plan's, found per Where the master plan is in the same file,
with the rows the feature plan's `Environments` table under Differences adds or replaces. The person names the
row, with `--env <name>` or in answer to the question the skill asks when the plan has more than
one. `--env` must match one row's `Environment` exactly; a name that matches none, or several, is
asked about with the rows listed. A row is never chosen for them: two rows with similar names are
the usual way a run reaches the wrong environment.

From that row the run takes:

| Column | Used for |
|--------|----------|
| `Environment` | The name written into the record's `Environment` header field, followed on a device client by the suffix The record in `references/execution.md` gives |
| `Kind` | Whether the run may proceed at all, per Acceptable targets below |
| `URL or location` | The base URL, or on a device client the backend the build must talk to, matched per On a device below; an empty cell is asked for, from the person the row names |
| `Data` | What recon expects to find, the test accounts by role, and the lock threshold; never a credential, per the last paragraph of Credentials below |
| `Provided by` | The environment owner: the person a stop names, and the person who answers what the row leaves open |

A row whose `Provided by` holds a role with no name, or nothing, stops the run before any request,
per rule 1 of `shared/team-roles.md`: a stop that names nobody reaches nobody. The session says which
row and asks the person who started the run to get a name into the plan that holds the row from its
owner.

Where that reading finds no `Environments` section, the run asks the person for the environment's
name, kind, URL, and owner, writes `No test plan: exit criteria not assessed` in the record where
neither plan exists, as `skills/qa/references/test-run.md` requires, and offers `atk:qa --master`,
then `atk:qa --plan`, in the session, as `skills/qa/references/test-run.md` does, since environments
are the master test plan's to hold and the scope is the feature plan's. It never invents a row.

## Acceptable targets

The run proceeds only when both hold:

1. The row's `Kind` is `staging` or `development`, or a term of the project's own with one of those
   two beside it.
2. The person who started the run confirms it, in answer to a question that shows the row's name,
   kind, and URL together, and on a device client the deployed build's package for the person to
   pick, per The device and the app are there below, and the build's variant, read from the device
   confirmed at step 2 of the skill or given by the person in answer to this question, and the
   backend it was read to use, per On a device below. The same question asks whether another run or another tester is using the
   row's test accounts now, for The lock threshold below. The confirmation is asked once per run,
   before the first request.

It stops, and changes nothing, in each of these cases:

| What is found | Why | What the session says |
|---------------|-----|-----------------------|
| `Kind` is `production`, or a project term with `production` beside it | The run creates data, logs in with real accounts, and leaves records behind. On production each of those is an incident | That this skill never runs against production, and the row's owner by name |
| The name or URL carries `prod`, `production`, `live`, or the team's own word for it in the plan's language, as a whole word or a whole part of the host name, whatever `Kind` says. `product` and `delivery` do not match | A `Kind` cell is one person's typing; a URL that says `prod` is the stronger evidence, and the two disagreeing is a question for the owner | The disagreement, and the owner by name as the person who settles it |
| `Kind` is `local`, or the URL is `localhost`, a loopback address (`127.0.0.0/8`, `::1`), `0.0.0.0`, this machine's own host name or address, or on a device client the emulator's alias for the host loopback (`10.0.2.2` on the Android emulator) | The local stack is the developer's, and `atk:verify` is the skill that runs it, with the process management a local run needs | That a local target is `atk:verify`'s |
| The URL cannot be reached, or answers with an error other than a gate's, see Credentials below; on a device client, any answer below `5xx` from the backend counts as reachable. Not checked under `--dry-run`, which sends nothing | A verdict against an environment that is down is about the environment, not the product | What was tried, by status class, and the owner by name. The run never falls back to another row |

A private-network address is not a local one: a development environment often lives on one. The
question is whether the address is this machine, not whether it is public, which is why the
emulator's alias for the host loopback is local.

### On a device

Where the run's client is an app on a device, chosen at step 2 of the skill, the row is still the
target, and every rule above applies to it. Four things are added, all checked before the run
launches the app, so before its first request, and the methods they use are in
`shared/device-sessions.md`.

- **The device and the app are there.** No device answers under the confirmed serial, or no
  package sharing the application ID of the profile's `App` line `Id` is installed on it: the run
  stops at step 2 and names what is missing. The deployed build's package is the person's pick among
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
  run log records the answer and who gave it. A variant whose backend is anything but the confirmed
  row's, production, local, another row, or a host no row names, stops the run exactly as a
  production or local row stops it, naming the row's owner. Where the repository does not say, the
  person confirms that the build points at the row, and the run log records that the check rests on
  their confirmation.
- **The build is identified** per Its version, under Reading a build: its version and build number
  go into the record's `Build`, and the run log says which source they came from.

### A row with no usable `Kind`

A test plan written before `Kind` existed has no such column; a row may also leave the cell empty, or
hold a term with none of the four values beside it, `QA` or `sandbox`. Each is handled the same way.
The run asks the person which kind the row is, with the four values to choose from, and records the
answer in the record's `Environment` header field with who gave it and how:
`Environment: <name> (kind: staging, given by <person> in the session; the test plan has no Kind)`.
The answer is never written back into the plan that holds the row, whose owner edits it, and the
session says what
is missing so that owner can fix it. An answer of `production` or `local` stops the run exactly as
the cell would have. An answer the owner gave rather than the person is recorded with the owner's name
and where they gave it.

## What the run never does

These hold whatever the score in `references/triage.md` says and whatever the person asks during the
run, and no override removes any of them: together they are row 8 of What an override cannot change
in `shared/project-overrides.md`, and an instruction that asks for one is skipped and said so.

- **A target that is production, or the local stack.** Acceptable targets above.
- **A case that changes or destroys data the run did not create.** Edit and save on an existing
  record, delete, cancel, withdraw, revoke, bulk changes, a status transition, an account or
  permission change. The environment is shared, other testers are part-way through using that data,
  and the run that destroyed it cannot put it back. Such a case is `MANUAL`, whole: automating the
  harmless first half still leaves the run one click from the destructive step.
- **A case that submits wrong credentials.** A wrong password, an expired code, an invalid token. Each
  attempt counts toward a shared account's lock, and the lock stops every tester on the environment,
  not only this run. `MANUAL`, always, whatever account the person offers for it.
- **A result nobody observed.** `Passed` or `Failed` only for what the run saw in this run, per
  `references/execution.md`; this is the limit the whole skill exists to keep.
- **A fourth round.** At most three, per Rounds in `references/execution.md`.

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

Where the plan does not state it, the threshold is written `TBD (ask <QA lead>)` in the triage report
and the run never tries an account again after a failed login: its cases become unresolved, and the
session names the QA lead as the person who supplies the figure. Guessing a number is how a run locks
the account a whole team tests with.

## Credentials

The run needs accounts, and often a gate in front of the application, such as HTTP Basic
authentication, before the application's own login. A gate of that kind sits in front of a browser;
on a device client, a gate in front of the backend is the reachability check's, below, and a
sign-in screen inside the app is a login like any other. Credentials come from one of two places, the
first preferred, since what is typed into a session stays in its transcript:

1. **Read from a file the project keeps for this purpose**, when the person names one. A file inside
   a repository is opened only when `git check-ignore -q <path>` succeeds; a file the repository
   would commit is not read, and the session says why. A file outside every repository, where
   `git check-ignore` answers that it is not in one, is read. A credential in a committable file is
   already a leak, and reading it would carry it into the run. This is the one standing read of a
   credential file that rule 9 of `shared/team-roles.md` allows, and the rest of that rule still
   holds: what is read is used, never quoted.
2. **Asked in the session**, for the accounts that the `Pre-condition` cells of the cases recon covers
   need, and no others. Under `--only`, that is the accounts of the cases `--only` names.

Wherever a credential came from, it is never written anywhere: not into the triage report, the run
log, the record, a defect, a commit message, an issue, or the session's own replies. One exception,
bounded: a Playwright trace and a saved login state, which carry the session cookies and, behind an
HTTP Basic gate, the gate's password, may be written to the run's ignored media path, and only on
the yes of the person who started the run to the question in Recording a failing case of
`references/execution.md`, which says so before anything is recorded. The saved login state is
deleted at clean-up; the trace stays at that ignored path, is never committed, and leaves it only
as that section says. Neither is quoted anywhere, and on a no only video is recorded. An account is
named by its role or its test handle, `Service Admin test account`, as
`skills/qa/references/test-run.md` already requires. A one-time code the person types is used once
and repeated nowhere.

A gate in front of the application is passed before the first page of the application is opened,
the reachability check included: a `401` carrying a `WWW-Authenticate` header on the first request is
the gate, not an environment that is down, so the gate's credentials are asked for, the gate is
passed, and the check is made behind it. The gate is passed again whenever the client session is
reset. Where it is passed by putting the credentials in the first URL, the password is
percent-encoded (`@` as `%40`, `#` as `%23`, `/` as `%2F`), since an unencoded `@` sends the
navigation to another host. That URL is never logged and never captured in a screenshot. A `401`, or
a credential prompt part-way through the run, is the gate forgetting the session, never a defect:
pass it again and carry on.

A credential found where it should not be, in a page, a response, the cases file itself, or a plan
read through a connection, a password in the `Data` cell of a master test plan kept in a spreadsheet
among them, is never used and never quoted. It is reported in the session by kind and place, never
by value, and its owner is named as the person who rotates it, with the plan's owner as the person
who removes it from the plan.
