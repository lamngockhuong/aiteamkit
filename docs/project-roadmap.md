# Project Roadmap

## Status

| Phase | State | Summary |
|-------|-------|---------|
| 1. Kit scaffold | DONE | Repository, three manifests, release automation, bilingual docs |
| 2. Skill coverage | DONE | 25 `SKILL.md` files covering the lifecycle, sharing one section contract |
| 3. Reference depth | IN PROGRESS | `references/` per skill. Done for twenty-one, pending for the other four |
| 4. Trigger evals | DONE | `evals/trigger_evals.json` for all 25 skills. `atk` ships no runner; `atkx:skill-eval --trigger` carries one, and `docs/trigger-eval-measurement.md` says how it measures |
| 5. Field validation | NOT STARTED | Run the kit on a real project team and fix what breaks |
| 6. Publication | NOT STARTED | Marketplace listing on all three harnesses |

## Phase 1: Kit scaffold (done)

Repository layout mirroring a working multi-harness plugin: `.claude-plugin/`, `.cursor-plugin/`,
`.codex-plugin/`, `skills/`, `shared/`, `assets/`, bilingual `docs/`, release-please on push to
`main`, and GitHub issue and pull request templates. The kit has since moved under `plugins/atk/`,
with one marketplace file per harness at the root.

## Phase 2: Skill coverage (done)

Twenty-five skills, each a `SKILL.md` under 500 lines following one section contract: frontmatter
with English triggers, scope, roles, invocation, workflow, output, ticket, and a definition of
done.

Twelve of them cover the process a team runs around the code. Eight were added afterwards so the kit
also covers the work on the code itself, and so it stops where a role owns the decision rather than
where another kit would have taken over: `init` records what the project is, `catchup` brings
someone up to speed on work they did not help start, `plan` breaks a piece of work into reviewable
phases, `implement` writes the code, `fix` proves a defect's cause before changing a line, `verify`
exercises the running system, and `spec` keeps the documents that say what the API, the schema and
each feature do today.

`help` came last. It writes nothing but its run trace and answers which of the others to run, read from the state of
the project rather than from a list, so a skill added later is one it already knows.

`security` followed it, for the checklist a client asks for before acceptance: a record of what was
checked and found, with every unfixed finding left for a named person to accept.

`run-cases` came after both, for the regression pass a team runs by hand on a deployed environment:
the agent executes the cases it can observe honestly and writes a run record the QA lead approves,
while `qa` still never executes a case and `verify` stays the developer's check on the local stack.

`orchestrate` came after it, for a team carrying several pieces of work at once: it proposes the jobs
each piece still needs and, once a person approves, runs them side by side in worktrees, relaying
every question and approval rather than answering it, and stopping code at a local commit.

A device client came after that: `verify` and `run-cases` drive a native Android app on an emulator
or a phone beside the browser, as `docs/adr/0011-run-cases-drives-a-device-as-a-second-client.md`
records. iOS is tracked in #155, and measuring device automation on Cursor and Codex in #156.

The `plugins/atk/shared/` layer holds what would otherwise be repeated twenty-five times: the role vocabulary,
the artifact path convention, and the tracker adapters, cited by every skill. The others
are contracts between smaller groups: `review-checklist.md` between `convention` and `review`,
`finalize-steps.md` and `layer-verification.md` between the three skills that change code,
`diagram-conventions.md` between the seven whose artifacts carry a diagram, `host-capabilities.md`
and `tidy-pass.md` around what the harness itself provides, `spec-docs.md` between `spec` and the
five skills that have to leave its documents true, `host-file-locations.md` between `convention`,
which asks whether a collaboration file is missing, `git`, which has to find the pull request
template, and `init`, which reads the team's handles out of `CODEOWNERS`, `design-sources.md`,
which says how `spec`, `intake` and `qa` read a Figma design, `feature-types.md`, the one
classification of features that `catchup` asks from and `estimate` sizes QA from, `plain-writing.md`,
how the prose of a run's report is written for a reader who opened none of its files,
`independent-challenge.md` between `design-doc` and `plan`, for a draft put before agents that read
it cold, `state-signals.md`, the rows `help` and `orchestrate` read to say what a piece of work needs
next, `secret-scan.sh`, the one scan for secrets, and `secret-scan.md`, how it is run and the list of
files rule 9 keeps unread,
`review-fix-loop.md`, the review `implement`, `fix` and `orchestrate` run on their own change,
`run-trace.md`, what every run leaves for `tailor` to read, with its rare cases in
`run-trace-details.md`, `artifact-paths-details.md`, the rare cases of where an artifact goes,
`progress-log.md`, what `fix`, `verify`, `implement` and `orchestrate` resume from,
`device-sessions.md`, what
`verify` and `run-cases` do on a device when their client is an app, `before-after-evidence.md`,
how `fix`, `verify` and `run-cases` show what the system did before a change and after it,
`project-profile.md`,
which describes `.atk/profile.md`, a file that lives in the target project rather than in the kit,
and `project-overrides.md`, which describes `.atk/overrides/<skill>.md` and reaches every skill
through rule 7 of `team-roles.md` rather than by being cited directly.

## Phase 3: Reference depth (in progress)

Twenty-one skills ship with `references/` already. The other four do not. Where the output is a
document with a fixed shape and no reference holds that shape, the template is re-derived on every
run:

| Skill | Reference to add |
|-------|------------------|
| `intake` | An interview question bank. The requirement template is done: `plugins/atk/skills/intake/references/requirement-template.md` |
| `estimate` | The sizing scales with one worked example each. The sheet template and the complexity drivers are done: `plugins/atk/skills/estimate/references/estimate-template.md`, `plugins/atk/skills/estimate/references/complexity-drivers.md` |
| `design-doc` | Design document template, ADR template, the option-comparison criteria set. The spike mode, the role challenge and the answer mode are done: `plugins/atk/skills/design-doc/references/spike.md`, `plugins/atk/skills/design-doc/references/role-challenge.md`, `plugins/atk/skills/design-doc/references/answer-mode.md` |
| `breakdown` | Task table schema and the file-ownership rules for parallel lanes |
| `qa` | Test case table schema. The negative and boundary dimensions are done: `plugins/atk/skills/qa/references/case-dimensions.md` |
| `release` | Checklist template per environment, the client-notes style rules. The license audit is done: `plugins/atk/skills/release/references/license-audit.md` |
| `incident` | Severity rubric, timeline format, postmortem template |
| `retro` | The evidence-gathering command set for git, CI, and each tracker |
| `convention` | The derivation heuristics per language and framework |
| `handover` | Document templates and the interview bank |

The constraint stays: `SKILL.md` under 500 lines, detail moves to `references/`.

## Phase 4: Trigger evals (done)

One `evals/trigger_evals.json` per skill, each an array of `{query, should_trigger}` split between
phrasings that must trigger the skill and phrasings that must not. The twelve written last carry 20
to 22 cases each; the eight written earlier range from 16 to 31, because they were sized one at a
time as each skill landed. The cases that earn
their place are the near-misses between neighbours, and every pair now has a file on both sides:
`intake` against `design-doc`, `plan` against `breakdown`, `fix` against `incident`, `review`
against `qa`, `qa` against `verify`, `onboard` against `handover`. Each file also holds cases in English,
Vietnamese, and Japanese, so a `description` edit that stops reaching a request in one of them fails
a case when someone runs the measurement; nothing runs it on its own.

`atk` ships no runner on purpose: one more slash command with no artifact and no approver is not
what that kit is for. The runner lives in `atkx`, the utility plugin beside it, as the trigger mode
of `atkx:skill-eval`. Measuring a case is not as simple as pointing a generic harness at the file,
which reports a vacuous score against an installed plugin;
[trigger-eval-measurement.md](trigger-eval-measurement.md) holds the method that works and the
cases nothing can observe.

## Phase 5: Field validation

Run the kit on a real team for a full sprint cycle. Expected findings: interviews that ask what the
repository could have answered, artifacts nobody reads, and skills that quietly decide something a
role owns. The last category is a defect, not a preference.

## Phase 6: Publication

List on the Claude Code, Cursor, and Codex marketplaces once phases 3 to 5 close. Graduate a plugin from
pre-1.0 by moving the two `bump-*-pre-major` flags in `release-please-config.json` from the top into
the other package's block, as `CLAUDE.md` describes under "Release flow"; dropping them from the
top alone would graduate both plugins at once.

## Open questions

- Do teams tracking work in Backlog or Redmine need a real adapter with API calls, or is the
  vocabulary map plus manual paste enough?
- Is a further skill for daily and weekly reporting worth it, or does `atk:retro --report` already
  cover the need at a lower cadence?
- The session-start hook now runs on Claude Code and on Codex, which reach the same script through
  two registration files; on Codex, from codex-cli 0.162.0, only after the user trusts it in
  `/hooks`. The override loader is registered on Codex too, and has never been observed
  matching a skill invocation there. Cursor can package hooks too; is a third registration worth
  maintaining, given that the reminder is a convenience and the override loader only saves a file
  read the skill would otherwise do itself?
- `plugins/atk/shared/project-profile.md` puts `review`, `qa`, `release` and `convention` in the Required-soft
  group, meant to continue without a profile and say so in the artifact. `plan` and `convention`
  implement it; `review`, `qa` and `release` do not cite the profile at all, so for them nothing
  does. Wire the other three, or move them to the group that needs nothing.
