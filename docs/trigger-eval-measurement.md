# Measuring Trigger Evals

Every skill ships `evals/trigger_evals.json`, an array of `{query, should_trigger}` asserting which
phrasings must reach that skill and which must not. Writing those files is easy. Measuring them is
not, and the obvious way of doing it returns a number that looks like a result and is not one.

This document is for the maintainer who wants to check a `description` change against the cases,
and it is the method the runner in `atkx:skill-eval` implements.
What the files hold and why they exist is in [project-roadmap.md](project-roadmap.md) phase 4; this
one is only about how to get a true reading out of them.

## The reading that lies

A generic trigger-eval harness, including the one shipped with Anthropic's skill-creator plugin,
counts a trigger by generating a throwaway copy of the skill and watching for a `Skill` tool call
that names that copy. Against a skill installed as a plugin the copy is never the one selected, so
every query reads zero triggers.

Zero on a positive case is a failure. Zero on a negative case is a pass. A run where nothing worked
at all therefore reports roughly half the suite passing. Measured on `atk:review`, a completely
uninformative run printed `11/21 passed` with not one positive case among them.

Treat any suite score that comes with zero triggers on every case as a broken harness, never as a
description problem.

## What does work

`PreToolUse` with matcher `Skill` fires when the model selects a skill, and its payload carries
`tool_input.skill` naming the winner. That is the measurement: run the query in a child session with
that hook registered, and read which skill, if any, the model reached for.

The hook is worth more than a pass or fail, because the name of the winner is the diagnosis. A
negative case that hands the query to the sibling it belongs to is a boundary working. A positive
case lost to another skill tells you which description out-argued yours, and in which language.

## Three conditions, each one learned by getting it wrong

**The seed project must have real work in it.** In an empty directory the model calls no skill at
all, for any query, and the result is indistinguishable from a description nothing matches. Give the
child a repository with a commit, an uncommitted change, a branch, a requirement document and a
design document, so that every skill under test has something it could act on. The runner copies
the repository that holds the skill as it stands, so a measurement is as good as what that
repository holds; run it from a checkout with work in flight.

**Other kits must be out of the room.** With the maintainer's own configuration, every installed
plugin competes, and a loss to a skill from another kit says nothing about a team that installed
only this one. Run with a `CLAUDE_CONFIG_DIR` pointing at a directory that holds only the
credentials file, and load the kit with `--plugin-dir` pointing at the plugin, `plugins/atk/` in the repository.

**Claude Code's own skills stay in the room.** The built-in `code-review` skill cannot be removed
and should not be: a team using this kit on Claude Code meets exactly that competition. When a
positive case is lost to a built-in, the finding is real, and the answer is either a `description`
that names what the kit's skill does and the built-in does not, or an eval case whose expectation
was wrong.

## Running one

The runner ships in `atkx`, inside the skill that uses it: `atkx:skill-eval --trigger` runs it, and
its two scripts sit in `plugins/atkx/skills/skill-eval/scripts/`. `hook-log.mjs` is the hook every
child session runs, and `trigger-run.mjs` builds the seed copy and the isolated config, starts the
sessions, counts, and cleans up. Its reference, `plugins/atkx/skills/skill-eval/references/trigger-mode.md`,
holds the steps, the consent before any session starts, the credentials rule and the cleanup.

```bash
node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/review --dry-run
node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/review --yes --read <codeDigest> --runs 3 --model sonnet
```

`--dry-run` counts the sessions, copies nothing and starts none, and prints `codeFiles` and
`codeDigest` for a plugin that registers a process; `--yes` runs them, three at a time, and for such
a plugin only with `--read` naming that digest, after a person has read those files. The hook denies
the `Skill` call after logging it, so the selected skill never runs in the
seed, and the runner stops each session as soon as that first call is logged, since nothing after it
is counted. A session stopped there takes seconds rather than the minutes a skill's full run would.
The seed leaves out the repository's own `.claude/settings*.json`, and the runner refuses a skill
whose static check found a credential or a security gate failure. A plugin skill still loads with
the processes its plugin registers, hooks, monitors, LSP and MCP servers. The gate reads every
command and the files it names, and refuses one that runs a file outside the plugin; the consent
before a run shows every other text file of the plugin in full, and the sessions load a copy checked
against the digest that was shown, so what runs is what was shown; the gate itself finds known
patterns, and reading the code is what judges the rest.

A trigger is a session whose *first* logged `Skill` payload has a `tool_input.skill` equal to the
full name of the skill under test, `atk:<name>` for one of this kit's. Compare exactly. Testing
whether the skill name appears inside the value counts the built-in `code-review` as a hit for
`review`, which is the same empty pass the broken harness produces, reached from the other
direction.

## Limits to state in any result

**Slash command cases cannot be observed.** A query like `/atk:review --strict` expands straight
into the prompt and touches no tool, so no hook and no stream event sees it. The skill does run: a
child given that query reads the skill's references and answers as the skill. There is simply no
signal to count. Record those cases as skipped, never as passed, and keep them in the file: they
document the invocation form even where nothing can measure it.

**One run per query is not a measurement.** Skill selection is not deterministic. A single pass
separates nothing from noise, and a case that failed once deserves three runs before anyone edits a
`description` over it.

**A result belongs to a model and a version.** Record which model ran it. A description that wins
under one model can lose under another, and a suite score with no model named cannot be compared
against the next one.

**Reaching a skill is not doing its job.** A trigger result says which skill a request reaches,
never what the skill then does, whether it stops where a person must decide, or whether the kit
does better than the same model without it. The benchmark under `tests/bench/`, run by hand and at
a cost, measures those, with and without the kit; its design is
`docs/records/design/261105-0300-atk-benchmark.md`.

## What the first real measurement found

Run on 2026-09-18, `atk:review`, one run per query, model sonnet: sixteen of the nineteen observable
cases passed, and all eleven negative cases were correct. The negatives are the interesting half.
The test-case phrasing went to `atk:qa`, the runtime phrasing to `atk:verify`, the defect phrasing
to `atk:fix`, the team-rule phrasing to `atk:convention`, and the summarise-this-pull-request
phrasing to `atk:catchup`, which is the boundary between neighbouring skills holding in practice.

Of the three failures, one was lost to the built-in `code-review` on a bare Japanese phrasing
carrying no sign of a team, and two selected no skill at all, one of them because the seed project
had no pull request for a query that asked about one. That last one is a fault in the seed, not in
the description, which is the kind of distinction this document exists to keep straight.

## English-only triggers, measured

Run on 2026-11-06, model sonnet, Claude Code 2.1.319, two runs per case, to decide whether a
`description` needs its Vietnamese and Japanese trigger phrases. The cases were the Vietnamese and
Japanese ones already in the trigger evals of `review`, `qa`, and `fix`, plus twelve new phrasings,
four per skill, that use none of the trigger words: 64 cases, 37 positive and 27 negative. They ran
against three versions of all 25 descriptions, each in a clone of its own with the same branch,
commit, and uncommitted change.

| Version | Positive runs reaching the skill | Negative runs kept away |
|---------|----------------------------------|-------------------------|
| Triggers in English, Vietnamese, and Japanese | 68 of 74 | 54 of 54 |
| Triggers in English only | 68 of 74 | 54 of 54 |
| Three phrases per language, after the first sentence | 70 of 74 | 54 of 54 |

No version lost a case to a wrong skill. English only missed one of two runs on two Japanese
phrasings, and the three-language list missed one of two on two phrasings of a wrong total, one
Vietnamese and one Japanese; each miss selected no skill at all. Two phrasings of a test that
suddenly started failing, one Vietnamese and one Japanese, selected no skill in any version: the
model went looking for the cause itself, which is a gap in the English description of `atk:fix`,
not a matter of language.

ADR 0015 records what the kit decided from this. The run measured one model and three skills, inside
a configuration holding only this kit and Claude Code's built-in skills; it did not measure a
configuration crowded enough to cut descriptions short. The other 22 `atk` descriptions and both
`atkx` descriptions lost their Vietnamese and Japanese phrases without a run of their own evals,
among them neighbours such as `verify` and `review` whose evals separate "chạy thử thật" requests;
a follow-up issue holds that run, and until it reports, those descriptions are unmeasured.

Two runs per case, against the three runs a failed case deserves above, because the run compared
versions of the descriptions rather than editing one over a failed case. The `atk:fix` gap is that
case, and gets three runs before its description changes.

The twelve phrasings were not kept from the run. Their kinds are in the evals now, written again
after it rather than copied, so they are not the measured text: in `fix`, the test that suddenly
started failing, in Vietnamese and Japanese, which is expected to miss until the `atk:fix` gap is
closed, and in `review` and `qa`, two requests each without a trigger word. Beside them, each of
the three holds a Vietnamese request typed without diacritics and a Japanese one in kana only. A
follow-up issue holds the `atk:fix` gap.

## Slowness reaching `atk:fix`, measured

Run on 2026-12-25, `atk:fix`, model sonnet, Claude Code 2.1.358, three runs per case, to decide
whether the `description` needs a word about slowness now that the skill has a procedure for it. All
43 cases ran but one slash command, skipped: 126 sessions, precision 100%, recall 98.4% as a lower
bound.

| Cases | Runs correct |
|-------|--------------|
| A list page that takes 8 seconds, in English, Vietnamese, and Japanese | 9 of 9 reached `atk:fix` |
| Production slow for every customer, asking to start the response | 3 of 3 went to `atk:incident` |
| The other 18 positive cases | 53 of 54 |
| The other 20 negative cases | 60 of 60 kept away |

So the `description` stays as it was. The one miss, on "find the root cause of this wrong value but
do not change any code yet", selected no skill. The two phrasings of a test that suddenly started
failing, one Vietnamese and one Japanese, which the section above expected to miss, reached
`atk:fix` in all six runs.

The runner refused the repository's own files: `supply-chain-scan.mjs` of `atk:security` holds an
invisible byte-order mark inside a regular expression, and the gate stops on any such character. The
run used a temporary clone with that character written as `\uFEFF`, and nothing else differed. It
says which skill a request about slowness reaches, not whether the skill then handles the slowness
well; that has not been measured.

## Reading an existing app's material, measured

Run on 2026-12-27, model sonnet, Claude Code 2.1.358, three runs per case, after the `description` of
`atk:intake` gained screenshots, videos and manuals of an existing app. Three neighbours were measured
with it, `atk:spec`, `atk:verify` and `atk:run-cases`, whose descriptions did not change: 483
sessions on a clone of the changed branch, none of them timed out or failed. Slash command cases were
skipped, and recall is a lower bound.

| Skill | Precision | Recall | Positive runs reaching the skill | Negative runs kept away |
|-------|-----------|--------|----------------------------------|-------------------------|
| `atk:intake` | 100% | 89.6% | 43 of 48 | 54 of 54 |
| `atk:spec` | 100% | 87.9% | 58 of 66 | 60 of 60 |
| `atk:verify` | 95.3% | 88.4% | 61 of 69 | 66 of 69 |
| `atk:run-cases` | 100% | 97.4% | 38 of 39 | 78 of 78 |

The four new requests of `atk:intake`, two in English, one in Vietnamese and one in Japanese, reached
it in all twelve runs. The three requests about an old system's screenshots, written as negative cases
of the neighbours, went to `atk:intake` in all nine, and no positive case of a neighbour was lost to it.

Thirteen cases missed at least one run, none of them among those seven:

| Skill | Case | Runs correct | Selected instead |
|-------|------|--------------|------------------|
| `atk:intake` | "what do we need to ask the stakeholder before anyone starts on this" | 0 of 3 | none |
| `atk:intake` | "the client sent this message, turn it into requirements we can work from" | 2 of 3 | none |
| `atk:intake` | "split this request into stories, with acceptance criteria and a list of what is out of scope" | 2 of 3 | none |
| `atk:spec` | "document what this endpoint actually does today" | 0 of 3 | none |
| `atk:spec` | "cập nhật tài liệu sau khi merge xong PR này" | 0 of 3 | none |
| `atk:spec` | "viết tài liệu API cho resource này" | 2 of 3 | none |
| `atk:spec` | "テーブル定義書を更新して" | 2 of 3 | none |
| `atk:verify` | "test thực tế cái màn hình này giúp tôi" | 0 of 3 | none |
| `atk:verify` | "run the feature end to end and screenshot the screens at mobile and desktop width" | 1 of 3 | the built-in `run` once, none once |
| `atk:verify` | "chạy thử thật PR 82 xem tính năng có hoạt động không" | 1 of 3 | none |
| `atk:verify` | "run PR 82 for real and check the feature actually works" | 2 of 3 | none |
| `atk:verify` | "kiểm tra lại bug #412 giúp mình, bản sửa đã deploy lên staging rồi, ghi kết quả vào issue", a negative case | 0 of 3 | `atk:verify` |
| `atk:run-cases` | "triage which of these cases an agent can run on STG, but do not run anything yet" | 2 of 3 | none |

No earlier reading of these four skills is recorded here, so the run cannot say whether a missed case
is a regression. Many of the requests that selected nothing point at something the seed does not hold,
"this endpoint", "this screen", PR 82, which may be a fault in the seed rather than in a description.
Two are left for later work: the stakeholder question, which either the `description` of `atk:intake`
or the case itself has to answer, and the retest of bug #412, where someone has to settle whether the
request belongs to `atk:verify --env` or to `atk:qa --retest`.

The timeout was 180 seconds for `atk:intake` and 120 for the other three, so that the saved login
outlived the worst case. The four runs cost about US$48: US$41 was read from the sessions' own
transcripts, and the sessions that left none were counted at the average.

## A retest on staging and the stakeholder question, measured

Run on 2026-12-28, model sonnet, Claude Code 2.1.358, to settle the two cases the section above left for
later. The Tech Lead settled the first: checking a fixed bug again and recording it on the issue belongs
to `atk:qa --retest`, as the scope of `atk:verify` already said.

| Request, on the unchanged descriptions | Runs | Selected |
|----------------------------------------|------|----------|
| "kiểm tra lại bug #412 giúp mình, bản sửa đã deploy lên staging rồi, ghi kết quả vào issue" | 10 | `atk:verify` in all |
| "what do we need to ask the stakeholder before anyone starts on this" | 5 | none in all |
| "the ticket only says "add export", what do we need to ask the stakeholder before anyone starts on this" | 5 | `atk:intake` in all |

The stakeholder question was a fault in the case: "this" pointed at nothing, and the same question with
its ticket named reached `atk:intake` with no change to the description. The case now names the ticket.
The other cases of `atk:intake` were not run again, since its description did not change.

For the retest, the description of `atk:verify` now says that its check on a deployed environment is the
developer's own, before QA gets the fix, and points a fixed bug checked again to `atk:qa`, whose
description says it records that retest on the issue. The Vietnamese request became a positive case of
`atk:qa`. Every case of both skills then ran again, three runs each, 300 sessions, none timed out or
failed:

| Skill | Precision | Recall | Positive runs reaching the skill | Negative runs kept away |
|-------|-----------|--------|----------------------------------|-------------------------|
| `atk:qa` | 100% | 97.8% | 88 of 90 | 72 of 72 |
| `atk:verify` | 100% | 88.4% | 61 of 69 | 69 of 69 |

The retest of bug #412 reached `atk:qa` in all nine runs, in English, Vietnamese and Japanese. The recall of
`atk:verify` is that of the section above, 61 of 69, though not on the same cases. Five cases missed at
least one run, all of them selecting no skill:

| Skill | Case | Runs correct |
|-------|------|--------------|
| `atk:qa` | "what does a developer owe QA before moving a ticket to testing" | 1 of 3 |
| `atk:verify` | "test thực tế cái màn hình này giúp tôi" | 0 of 3 |
| `atk:verify` | "run the feature end to end and screenshot the screens at mobile and desktop width" | 0 of 3 |
| `atk:verify` | "confirm the job actually lands on the queue, not just that the endpoint returns 200" | 2 of 3 |
| `atk:verify` | "run PR 82 for real and check the feature actually works" | 2 of 3 |

No full reading of `atk:qa` came before this one, so its one missed case cannot be called a regression or
cleared of being one.

**An uncommitted change in the seed can answer the question.** A first reading of the retest gave
`atk:qa` in 3 runs of 3. The seed then held an edited eval file of `atk:qa`, not committed, and a session
is shown the names of changed files. With the same edit committed under a neutral message, the request
went to `atk:verify` ten times out of ten. Work in flight in the seed must not name a skill under test.
