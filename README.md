# AI Team Kit (`atk`)

Twenty-five skills covering the software delivery lifecycle of a **company project team**. Every skill
assumes work has an author and a separate reviewer, decisions have an owner, and artifacts are read
by someone who was not in the conversation that produced them. Those are roles rather than a
headcount: a solo developer holding all of them gets the same gates, and still gives each approval
themselves.

Compatible with Claude Code, Cursor, and OpenAI Codex CLI.

Home page and slide decks: [atk.khuong.dev](https://atk.khuong.dev).

Walkthrough of what each skill means and when to use it:
[docs/skills-overview.md](docs/skills-overview.md) (English) /
[docs/vi/skills-overview.md](docs/vi/skills-overview.md) (Tiếng Việt).

## Lifecycle

```mermaid
flowchart TD
    subgraph L0["0. Setup"]
        direction LR
        I["init"] --> T["tailor"]
    end
    subgraph L1["1-2. Requirement and estimate"]
        direction LR
        IN["intake"] --> C["catchup"] --> E["estimate"]
    end
    subgraph L2["3-4. Design, split, sequence"]
        direction LR
        D["design-doc"] --> SP["spec"] --> B["breakdown"] --> CV["convention"] --> P["plan"]
    end
    subgraph L3["5-6. Build and test"]
        direction LR
        IM["implement"] --> V["verify"] --> R["review"] --> Q["qa"] --> RC["run-cases"]
        R -.->|Blocking findings| IM
    end
    subgraph L4["7-8. Release, operate, learn"]
        direction LR
        RL["release"] --> IC["incident"] --> RT["retro"]
    end
    L0 --> L1 --> L2 --> L3 --> L4
    L4 -.-> NC["Next cycle<br/><small>starts again at intake</small>"]
```

Four skills answer an event rather than a phase: `fix` when a defect is reported, at any point;
`security` on a schedule, or before or after a release; `onboard` when someone joins; `handover`
when someone leaves or a phase ends. `help` answers a
question instead: which of the others to run, read from the state of the project. `orchestrate`
carries several pieces of work through the phases at once, running the others as jobs once a person
approves its proposal.

How the phases map to roles and approval gates: [docs/flow/project-flow.md](docs/flow/project-flow.md)
([Tiếng Việt](docs/vi/flow/project-flow.md)). What each skill consumes and produces:
[docs/flow/skill-chain.md](docs/flow/skill-chain.md)
([Tiếng Việt](docs/vi/flow/skill-chain.md)). How one skill runs and when it reaches for another:
[docs/flow/skill-lifecycle.md](docs/flow/skill-lifecycle.md)
([Tiếng Việt](docs/vi/flow/skill-lifecycle.md)).

Run `/atk:init` when a team first installs the kit in a project, and again when the project has
moved on from what the profile says. It writes `.atk/profile.md`, the file the skills that touch code
read to learn this project's test, build and lint commands, its layer layout, and who approves what.

## Skills

| Skill | What it produces |
|-------|------------------|
| `atk:help` | No file but the run trace: the skill to run next with the line to type, the evidence in the project behind it, what that skill needs first, who approves what it produces, and what is still waiting on a named approver. Also routes a question to one skill, an `atkx` one with its install line where no `atk` skill handles it, or explains one skill. |
| `atk:orchestrate` | A proposal record at `docs/records/orchestration/`: for each piece of work, from a raw request to a ready plan, the `atk` jobs it still needs, with the agent, the way it runs, and who answers it. Once a person approves, the jobs run side by side, each piece in its own worktree, every question and approval relayed to the person it is for, and code ending at a local commit with an `atk:review` report. |
| `atk:init` | The project profile at `.atk/profile.md`: commands, layer layout, docs roots, tracker, and who approves what, detected from the repository first and asked about only where no file answers. |
| `atk:tailor` | What this team wants a skill to do differently, written to `.atk/overrides/<skill>.md` in the project rather than edited into the kit, with the role that owns the output named as approver. |
| `atk:intake` | A raw request, or a Figma design, turned into user stories, testable acceptance criteria, non-goals, and open questions with an owner each. With `--observe`, screenshots, videos and manuals of an existing app become scenarios a named person keeps, changes or drops. With `--review`, a written requirement is checked against the client's request and the project before approval. |
| `atk:catchup` | A brief for someone who was not in the conversation: scope in and out, what the work touches and where it is in the code, who decides, the unfamiliar terms, and the understanding check a developer answers before writing code. |
| `atk:estimate` | Points and hours per task, feature, or screen, each with a stated basis and confidence, and the risk buffer as a visible line. |
| `atk:design-doc` | A technical design reviewable without a meeting: cited current state, compared options, data and API changes, rollback, plus the ADR. With `--spike`, a time-boxed investigation of the one question a design cannot choose without, ending in a recommendation for the Tech Lead. With `--challenge`, one agent per signing role raises objections against the draft before the real reviewers see it. With `--answer`, records the answers to its open questions until it is approved; given the path of a draft, finishes or revises it. |
| `atk:spec` | Reference documents that stay true: the API contract per resource, the schema per table, the behaviour per feature, and the components of each screen read from its Figma design, updated in place and checked against the code, and the design, for drift. |
| `atk:breakdown` | An epic split into owned tasks with a dependency graph, parallel lanes with file ownership, and a definition of done per task. |
| `atk:convention` | The team's real conventions derived from the code, grouped by each language and technology it detects, each classified as enforced by tooling, checked in review, or merely aspirational. A project with nothing written gets one standards document per technology under `docs/standards/`. With `--suggest` it also proposes rules from published standards for that stack, each one waiting for the Tech Lead. Offers to draft the collaboration files the project has none of, and writes only the ones you pick. |
| `atk:plan` | Phases that each end in something reviewable, steps inside a phase that leave the tree working, what every step touches and how it is checked, and what is out of scope. Reads the written plan back against the repository, reviews one somebody else wrote, challenges a written plan with `--challenge`, and records answers to its open questions with `--answer`. |
| `atk:implement` | The code, written to the project's own conventions and reference modules, verified layer by layer with the project's own commands, and put through review before handover. |
| `atk:fix` | The failure captured verbatim, the cause proven before a line changes, a stop after three ruled-out hypotheses rather than a guess, the smallest change that removes it, the team review on that change, and a report of what was checked and what was not. |
| `atk:verify` | The feature exercised against a running system, side effects asserted in the data rather than the status code, and escalation by name after three rounds; with `--env`, one ticket checked or reproduced on a deployed non-production environment, starting nothing there. |
| `atk:review` | A pull request reviewed against requirement, design, and conventions, with blocking findings separated from preferences, written to a report and summarised in the session. |
| `atk:qa` | The project's master test plan, a test plan per feature, test cases traced to acceptance criteria, negative and boundary coverage, a justified regression matrix, and entry and exit criteria; afterwards the record of a test run, its defects raised as bugs, and the retest of a fix. |
| `atk:run-cases` | Approved test cases executed by the agent on a deployed DEV or staging environment, through the browser or an app on an Android device, never production or the local stack: every case triaged first, the scope agreed with QA before anything runs, and a run record holding only what was observed, ready for the QA lead and for `atk:qa --bug`. |
| `atk:security` | A security record a Tech Lead can sign and a client can read: assets and trust boundaries, the project's own scanners run, threats walked per boundary, every finding traced from entry point to impact, a client or company checklist answered item by item, and residual risk left for a named person to accept. Also the threat model of a feature, kept current, and a `READY` or `NOT READY` check of a repository before its whole history is handed to a client. |
| `atk:git` | Finished work carried into the repository: the diff read before anything is staged, a scan that stops on a credential, commits that revert one at a time, and push, pull request and merge each behind a yes given for that action. |
| `atk:release` | Release notes per audience, a checklist with an owner per step, migration reversibility, and a rollback path written before the deploy. |
| `atk:incident` | A timestamped incident timeline, a root cause supported by evidence, a blameless postmortem, follow-up actions with owners, and the runbook. |
| `atk:retro` | Last retro's actions verified first, sprint evidence from git and the tracker, at most three new actions, and the status report. |
| `atk:onboard` | Setup verified against the repository, an access list with who grants what, a code map by owner, and a first week ending in the contribution the joiner's role makes. |
| `atk:handover` | In-flight work with its true state, the decisions and traps that live in one head, access transfer, and a receiver who validates before signing. |

## Invocation

Every skill is its own slash command, namespaced `atk:`. There is no separate command layer.

```bash
/atk:help [question|skill]                 # --lang
/atk:orchestrate [requests|tickets|paths]  # --concurrency --sequential --unattended --resume
/atk:init                                  # --audit --lang --out
/atk:tailor [<skill>]                      # --audit --feedback --runs --since --out
/atk:intake <request-file|ticket|text>     # --design --observe --decide --review --against --comment --interview|--no-interview --lang --out
/atk:catchup <epic|pr|file|doc-url|text>   # --findings --no-check --lang --out
/atk:estimate <backlog|epic>               # --points|--days --lang --out
/atk:design-doc <requirement|topic|design> # --adr|--no-adr --options --spike --challenge --answer --lang --out
/atk:spec [subject]                        # --kind --from --design --sync --check --lang --out
/atk:breakdown <design|epic>               # --members --parallel --tdd --out
/atk:convention                            # --audit|--init|--sync|--scaffold --suggest --scope --lang --out
/atk:plan <ticket|design|text|plan-path>   # --inline --challenge --answer --review --comment --layer --out
/atk:implement <plan|ticket|description>   # --layer --tdd --no-review --out
/atk:fix <issue|report|pr|description>     # --findings --layer --investigate-only --no-review --out
/atk:verify <module|paths|ticket|pr>       # --env --ui --baseline --report-only --out
/atk:review <pr|branch|range|paths>        # --against --comment --strict --parallel --out
/atk:qa <requirement|feature|cases|run|issue> # --master|--plan|--cases|--regression|--update|--record|--bug|--retest|--review --lang --out
/atk:run-cases <cases-path>                # --env --only --dry-run --out
/atk:security [branch|range|paths]         # --threat-model --checklist --delivery --lang --out
/atk:git                                   # --commit|--pr|--merge|--rebase|--resolve|--stack --draft --lang --out
/atk:release <version|range>               # --notes|--checklist --audience --env --out
/atk:incident                              # --live|--postmortem|--runbook --out
/atk:retro <sprint|range>                  # --data-only|--report --audience --lang --out
/atk:onboard                               # --role --refresh|--audit --lang --out
/atk:handover --from <a> --to <b>          # --scope --phase|--offboard --lang --out
```

## Where the output goes

Artifacts are Markdown, written into the **target project** under `docs/`, one folder per lifecycle
stage. The full path table, the naming rules, and the shared front matter live in
[plugins/atk/shared/artifact-paths.md](plugins/atk/shared/artifact-paths.md).

Not every artifact has the same fate. A reference document is updated in place forever, a record is
never edited, apart from a design and its ADR until approved and a plan until a phase starts, and
rarely deleted, and one directory is safe to delete or leave out of git entirely.
Which is which, what each deletion costs, and the three policies a team can choose between:
[docs/artifact-lifecycle.md](docs/artifact-lifecycle.md)
([Tiếng Việt](docs/vi/artifact-lifecycle.md)).

Every run of every skill also leaves a short run trace, on by default, under
`docs/derived/traces/<skill>/`: which steps ran or were skipped, who was asked and how long they
waited, and where a ceiling stopped the run. The first traced run creates an ignore file in that
directory, so git never sees a trace, but a docs generator or an archive that reads `docs/` does.
`Run trace: off` in `.atk/profile.md` turns traces off for the project, and
`/atk:tailor --feedback <skill> --runs` reads them:
[plugins/atk/shared/run-trace.md](plugins/atk/shared/run-trace.md).

`atk` is tool-agnostic: the Markdown artifact is the source of truth and a tracker holds a pointer
to it. [plugins/atk/shared/ticket-adapters.md](plugins/atk/shared/ticket-adapters.md) maps the vocabulary to GitHub Issues,
Jira, Backlog, and Redmine, and no skill creates tickets without showing the list and getting a yes.

The role vocabulary every skill shares is in [plugins/atk/shared/team-roles.md](plugins/atk/shared/team-roles.md).

The skills that touch code read one file that the kit does not ship for the project it is installed
into: `.atk/profile.md`, written by `/atk:init` into the target project and committed with it.
`atk:implement`, `atk:fix` and `atk:verify` stop without it rather than guess a test command.
`atk:plan` continues and says in the artifact which commands and paths it had to infer. Every other
skill runs without it. What the profile holds, which skills are meant to degrade rather than stop,
and why the kit's own copy of that file stays in this repository and never reaches an install, is in [plugins/atk/shared/project-profile.md](plugins/atk/shared/project-profile.md).

`atk:convention` and `atk:review` share one more file,
[plugins/atk/shared/review-checklist.md](plugins/atk/shared/review-checklist.md), so a team rule is written once and
enforced in the same words: `convention` records each rule with an ID and a default severity, and
`review` cites that ID in its findings instead of restating the rule from memory.

Where the harness offers capabilities of its own, the skills use them. `atk:implement`, `atk:fix`
and `atk:verify` tidy a change through the host's code clean-up capability, `/simplify` in Claude
Code, after the verification passes and before anyone reviews it; `atk:review` puts several
independent passes over a large diff when the host can run agents in parallel, and
`atk:design-doc --challenge` puts one agent per signing role over a draft design, and
`atk:plan --challenge` one agent per lens over a written plan. None of it is
required: on a harness without them the step runs by hand, against the same list in
[plugins/atk/shared/tidy-pass.md](plugins/atk/shared/tidy-pass.md), and the artifact says which way it ran. The one
exception is `atk:run-cases`, which drives the application through the automation its client needs,
the harness's browser automation or its device automation for an app on an Android device: the
client is its work rather than an improvement to it, so without that automation it stops after the
scope question and hands the agreed cases to `atk:qa --record` for a tester. The rules are in
[plugins/atk/shared/host-capabilities.md](plugins/atk/shared/host-capabilities.md).

## Installation

This repository is a marketplace. The plugin itself is `plugins/atk/`, and an install copies that
directory alone.

### Claude Code

```bash
/plugin marketplace add lamngockhuong/aiteamkit
/plugin install atk@atk
```

Installed before the kit moved to `plugins/atk/`? Once the first `atk` release after the move is
out, refresh the marketplace, then update the plugin; the update follows the new location, and there
is nothing to uninstall:

```bash
/plugin marketplace update atk
/plugin update atk@atk
```

Until that release, an install from GitHub keeps working as it is. An install from a local clone, or
a Cursor copy, stops finding the skills once the clone is pulled past the move: re-add the
marketplace from the clone, as under "Local development install", or copy `plugins/atk/` again.

### OpenAI Codex CLI

```bash
codex plugin marketplace add lamngockhuong/aiteamkit
codex plugin add atk@atk
```

Both commands were run against a local clone of this layout; the GitHub form above has not been
tried yet, and an issue saying whether it works helps the next person.

### Cursor

Cursor reads `.cursor-plugin/marketplace.json`, which lists `atk` at `plugins/atk`. Two routes, neither
yet tried on this layout:

- Copy `plugins/atk/` from a clone to `~/.cursor/plugins/local/atk`, then run Developer: Reload
  Window. This is the route Cursor's own documentation describes.
- In the Cursor CLI, `cursor-agent plugin marketplace add https://github.com/lamngockhuong/aiteamkit`,
  then install `atk` from the interactive `/plugin` menu.

If either works or fails for you, an issue saying which one helps the next person.

### atkx

`atkx` is a second plugin in the same marketplace, for utility skills that need no project profile
and no delivery lifecycle. It holds three skills so far:

| Skill | What it does |
|-------|--------------|
| `atkx:skill-eval` | Evaluates a skill a project has written, for Claude Code, Codex or Cursor: a static check with a security gate, the project's own conventions, trigger measurement on Claude Code, drafted trigger cases, a review of one run, and a composite score with a grade. Changes nothing in the skill it reads |
| `atkx:doc-audit` | Checks a written document claim by claim against the code, a requirement source or another document: one verdict per claim with its evidence, wrong verdicts read a second time, contradictions listed apart, and on a directory a cheap pass and a ranking before a person picks what gets the full audit. Changes no document; its report stays out of git |
| `atkx:request-audit` | Measures what a running web app asks its APIs for while it loads, sits idle and is used: requests, period, size and answer time per API, the code behind each repeat, duplicate or chain, and a proposal to cut, merge, split or keep, with its trade-off. Uses the harness's browser automation, or a HAR file; changes no code, and its report stays out of git |

```bash
/plugin install atkx@atk

/atkx:skill-eval <skill-path>                # static check, project conventions, then the score
/atkx:skill-eval <skill-path> --trigger      # also measure triggers (Claude Code only): 3 runs on sonnet
/atkx:skill-eval <skill-path> --trigger --runs 5 --model opus
/atkx:skill-eval <skill-path> --draft-cases  # also draft trigger cases into a temporary file
/atkx:skill-eval <skill-path> --review       # also review the skill's run earlier in the conversation
/atkx:skill-eval <skill-path> --out <path>   # also save the report, no save question

/atkx:doc-audit <file>...                    # full audit of the named documents
/atkx:doc-audit <dir>                        # cheap pass and ranking, then you pick what to audit
/atkx:doc-audit <dir> --cheap                # cheap pass and ranking only
/atkx:doc-audit <path> --source <path-or-issue>...   # requirement sources for intent claims
/atkx:doc-audit <path> --red-team            # add objections to what no source settles
/atkx:doc-audit <path> --code <dir>          # code root, when not the repository root
/atkx:doc-audit <path> --out <path>          # report elsewhere, still ignored by git

/atkx:request-audit <url>                          # load and idle, then what the figures call for
/atkx:request-audit <url> --action "search orders" # also measure this action; repeatable
/atkx:request-audit <url> --code <dir>             # where the source is, when not this repository
/atkx:request-audit <url> --baseline <result.json> # measure again and compare with an earlier run
/atkx:request-audit --har <file>                   # count a recording instead of opening a browser
```

Their scripts need Node, which the `atk` hooks already ask for.

On Claude Code that installs `atk` with it. On Codex, run `codex plugin add atk@atk` and
`codex plugin add atkx@atk`, since Codex installs no dependency. `atk` never needs `atkx`.

## Local development install

```bash
git clone https://github.com/lamngockhuong/aiteamkit
cd aiteamkit
/plugin marketplace add .
/plugin install atk@atk
```

The same clone works on Codex with `codex plugin marketplace add .` and `codex plugin add atk@atk`.

## Relationship to other kits

`atk` stands on its own. Every skill runs on what the kit ships plus the project it was installed
into, and no skill hands work to a command from another kit. Where a skill stops, its `## Scope`
section names the `atk` skill that takes over, or says the work belongs to a person. The one
exception is `atk:help`, which may suggest a skill of `atkx`, the companion kit above, together with
the command that installs it.

Installing `atk` beside another kit is fine. Neither needs to know about the other.

## License

MIT. See [LICENSE](LICENSE).
