# The report, and where it is written

Loaded by `atkx:request-audit` at its step 1, where the run's directory is settled before anything is
written, and at its step 9.

## Where it goes

1. **The directory**: `<docs root>/derived/request-audit/<YYMMDD-HHMM>-<slug>/`, the time the run
   started and a slug from the app's name, never from its host. The docs root is the one the Docs
   section of `.atk/profile.md` names, `docs/` without a profile. When it exists, take `-2`, `-3`.
   The repository is the one this session runs in, also when `--code` names another: nothing is written
   in the code that is only read.
2. **Inside the repository**: resolve the real path of the nearest part that exists, links included, and
   confirm it is under what `git rev-parse --show-toplevel` prints.
3. **The ignore file**: where `derived/request-audit/.gitignore` is missing, create it holding the line
   `*`, with the harness's own file write. Leave a present one alone.
4. **The check**: `git check-ignore -q <directory>/report.md`. Only when it passes is anything written.
5. **The fallback**: with no repository, or when step 2 or 4 fails, run
   `node <this skill>/scripts/request-table.mjs --report-dir`, which makes a directory only the user can
   read under the system's temporary directory, and use it. Say so, since a reboot can clear it.

A browser tool may refuse to write there; then the read is written from its answer, as
`references/measuring.md` says.

## The report

```
# Request audit: <app>

<date and time, UTC> | <environment> | <version or commit when known> | <harness, and how it was measured>

## In short

<one paragraph: what the page asks for in a minute of idle, on load, and per action; the one change
worth making first and what it saves; what could not be measured>

## Conditions

<every condition of result.json, one per line, and how long each moment was>

## What the page asks for

<per page and moment, the table of request-table.mjs with its UNDERCOUNT, Not counted and Notes lines
whole, and two columns added: Feature, and Used of the answer, each `not known` where it is not>

## Findings and proposals

<per API with a sign, ranked: cut, merge, split or keep; the figures; the code as path:line, or "not
known from the address alone"; the saving in requests; what it costs; who decides>

## Server cost

<the profile and where it came from, or "not measured" and why>

## Compared with <earlier run>

<only with --baseline: the table of --compare, or its refusal; every change made between the two, and
that the difference belongs to all of them together>

## Request budget

<only when idle showed a period and the project has browser tests: the limits the table printed; then:
write the numbers in the test and never read them from the app's own constants, or a shorter period
moves its own limit; raise one only in the change that means to ask more; the test counts requests and
says nothing about CPU; when a proposal here is accepted, take the limits from a measurement made after
it, or the test allows today's waste>

## Also seen

<only when there is one: a token or a person's data in an address or the source, a write that fails unseen>

## Not measured

<each thing left out and why, and each question with the person who can answer it>
```

Leave a section out when it has nothing to say, `Not measured` excepted. Write the prose in the
language the person asked in; the headings and the table stay as they are. Write for a reader who has
opened none of the files: say what a user of the app would notice before naming an API. The next steps
are `atk:plan` for a change that touches an API's contract, and `atk:implement` for the rest; both need
`atk`, so name them only when they are in the host's skill list, and otherwise say the author does it.
