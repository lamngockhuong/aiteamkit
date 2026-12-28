# Ticket adapters

Shared tracker mapping for every `atk` skill. Referenced from `skills/<name>/SKILL.md` as
`shared/ticket-adapters.md`, which is `../../shared/ticket-adapters.md` relative to a skill file.

`atk` is tool-agnostic. The Markdown artifact is the source of truth; a tracker holds a pointer to
it. Push to a tracker only when the user asks, and never create tickets in bulk without showing the
list first and getting a yes.

## Detect the tracker

Check in this order, stop at the first hit, and say which one you picked:

1. The user named one in the request.
2. Where the work is inside a member repository and the Tracker section of `.atk/profile.md` carries
   a line for that member, that line. A member tracking its own work is unusual, and the profile is
   the only place it is written down, so a run that skipped this step would post to the project's
   tracker instead of the member's.
3. The Tracker section of `.atk/profile.md` names the project's tracker, in any shape of project.
   A section that says the project uses none is a hit too, and ends the walk at step 7: the team
   wrote down that it has no tracker, and a CLI that happens to be installed does not overrule it.
   A skill that never mentions the profile, per `shared/project-profile.md`, still takes the answer
   from here and names the tracker, without naming the file it came from.
4. The project `CLAUDE.md` / `AGENTS.md` / `CONTRIBUTING.md` names one.
5. Ticket IDs in recent git log: `ABC-123` suggests Jira, `#123` suggests GitHub Issues,
   `PROJ-123` also appears in Backlog.
6. A configured CLI or MCP server is available for a host this repository uses: `gh` where a remote
   points at GitHub, a Jira MCP or an Atlassian connector where something above points at Jira. A CLI
   installed on the machine is not evidence about this project; a repository with no remote on that
   host is not detected by it. Available is what makes this a hit; whether it answers is a separate
   question, and the next section is how to ask it.
7. Otherwise: stay in Markdown and tell the user no tracker was detected.

Detection and reachability are two steps on purpose. Folding "and it answers" into step 6 would send
a project whose only signal is an unauthenticated CLI down to step 7, which reports no tracker at
all, and that is the outcome the next section exists to prevent.

### Detected is not reachable

The tracker a project uses and the tracker this run can read are two different facts. A run that
treats them as one writes an artifact claiming the second while only the first is true.

Before the first read that matters, spend one cheap call proving access to this project, not only a
login: `gh repo view <owner>/<repo>` for GitHub, the cheapest read of this project's own board or key
for an MCP server or a REST integration. `gh auth status`, or an endpoint that names the current
user, proves only that some account is signed in. On a machine that holds several accounts, the
signed-in one may not be the one that can see this repository, and the run would then report a
tracker as reachable that it cannot read. Once per run, and once per distinct tracker
the run will read, which in a project where a member tracks its own work is two. On GitHub,
`gh repo view` proves issues and not a Project, which a token can be refused while it reads issues,
so a Project field, a sprint, a status or an actual time, can still fail to read, as below.

Three outcomes, and each has a sentence of its own:

| Outcome | What the artifact and the session say |
|---------|---------------------------------------|
| No tracker detected | No tracker was found, so the Markdown artifact is the only record |
| Detected and reachable | Which tracker, and what was read from it |
| Detected but unreachable | Which tracker, that it could not be read, what class of failure it was, and what is missing from the artifact as a result |

The third is not the first. A team whose tracker nobody could reach still has a tracker, and telling
them none was found sends them to set up what they already have.

A proof that succeeded does not make every later read succeed. A call that fails afterwards, a wrong
project key, a permission covering part of the board, a request that times out, puts that one item in
the third row rather than ending the run: the tracker is reachable and this reading of it was not.
Treat it as the third outcome for that item alone and carry on with the rest. A field the run could
not read is unread, not missing: never report the tracker as lacking it.

**Say what failed, not what the tool printed.** Name the class of failure, authentication expired,
host unreachable, forbidden, not found, and keep the tool's own error text out of the session and out
of the artifact. An MCP server or a REST client can put a key, a token, or a connection string into a
failure message, and the artifact this run writes is committed and travels in a pull request.
`shared/secret-scan.md` holds what a secret in a file costs; this is the same rule
arriving from the other direction.

Two things never happen on the third. Inventing the value the tracker would have given is the first:
an issue number, a sprint window, a status, a starter task. Dropping the item that needed it is the
second, because a document silently missing a section reads as a document that did not need one.
Write `TBD (ask <person>)` in its place, naming whoever can supply it, and say in the session which
part of the artifact stays unfinished until it arrives.

Who that person is comes from the run where the run knows it: the buddy in an onboarding document,
the assignee of the ticket in hand. Where it does not, the Tracker section of `.atk/profile.md` names
a repository owner and that is the default. Where there is no profile either, ask the user for the
name rather than writing a bare `TBD`, which is a hole nobody owns.

No run reads a credential out of the environment to get around this, and no run asks the user to
paste a token. Re-authenticating is the user's own command to run, and naming it is enough.

## Vocabulary map

| atk term | GitHub Issues | Jira | Backlog | Redmine |
|----------|---------------|------|---------|---------|
| Epic | Issue with `epic` label, or a Project item | Epic | Parent issue | Parent issue |
| Story | Issue | Story | Issue (type: Task) | Issue (tracker: Feature) |
| Task | Issue, or a checklist item on the story | Sub-task | Child issue | Sub-task |
| Bug | Issue with `bug` label | Bug | Issue (type: Bug) | Issue (tracker: Bug) |
| Sprint | Project iteration field, or a single-select field (see below) | Sprint | Milestone | Version / Sprint field |
| Estimate | Custom field or label | Story Points | Estimated hours | Estimated time |
| Actual time | A number field on a Project, when the team added one; none by default | Time Spent | Actual hours | Spent time |
| Owner | Assignee | Assignee | Assignee | Assigned to |
| Status | Project status field | Workflow status | Status | Status |
| Release | Release / tag | Fix Version | Milestone | Target version |

### The Sprint row is not a date range

A sprint name resolves to a start and an end only where the tracker stores one, and the row above
maps a concept rather than promising a window. What each tracker actually holds:

| Tracker | Where a sprint lives | Carries a start and an end |
|---------|----------------------|----------------------------|
| GitHub Issues | A Project iteration field, or a single-select field the team named `Sprint` | Only the iteration field, which has `startDate` and `duration`. A single-select holds the name and nothing else |
| Jira | Sprint | Both, once the sprint has started. A sprint still in the future carries neither |
| Backlog | Milestone | Each is a field somebody may leave empty, so read them rather than assuming a window |
| Redmine | Version, or a custom sprint field | The due date where it is set. A version has no start field at all |

Read the field type before trusting the mapping. A board whose options run `Sprint1` to `Sprint40`
looks identical to one built on an iteration field until the type is checked, and only one of them
can answer the question.

A field the tracker defines is not a field somebody filled in. Half a window, an end with no start,
is the ordinary case rather than a broken one, and it is still an unresolved window.

Where the tracker does not hold the window, neither does the repository. A cadence document, a merge
date, or a pair of QA markers gives an inference, not a record, and a sprint that slipped or was
extended breaks it silently. Ask the person running the sprint instead, for whichever half is
missing, and ask before spending queries on a window that may be wrong.

### What a tracker cannot reconstruct

A tracker shows what an item is now, not what it was. Where the API exposes no history of field
changes, which is the GitHub Project case, three sprint metrics have no source in it:

| Metric | What it would need | The substitute |
|--------|--------------------|----------------|
| Committed versus completed | The board as it stood when the sprint opened | Status as of today, carrying the date it was read and how long after the sprint closed that is |
| Items added mid-sprint | The moment each item entered the sprint | Items in the sprint created inside the window. Every one of them was added after the sprint opened, so this is a lower bound; an older item pulled in late is invisible to it |
| Items carried over | The previous sprint's closing state | The previous retro record, where the team wrote one |

Take the substitute, label it as a substitute in the artifact, and say what it measures instead. A
substitute printed under the name of the number it stands in for is worse than the gap: the reader
plans the next sprint on it.

Jira answers all three natively through its sprint report. This section is about the trackers that
do not.

## Push commands

**GitHub** (`gh`, the only adapter with a CLI assumed present):

```bash
gh issue create --title "<title>" --body-file <artifact.md> --label <label> --assignee <user>
gh issue comment <number> --body-file <artifact.md>
gh pr comment <number> --body-file <artifact.md>
gh pr create --title "<title>" --body-file <body.md>
```

A skill that has to read a pull request rather than write to one, which `atk:review` and
`atk:plan --review` both do, reads it this way:

```bash
gh pr view <number> --json files,baseRefName,headRefName,headRepository,baseRepository   # which files, which refs
gh pr checkout <number>                     # the head, which the mask reads as HEAD; or the worktree below
git remote -v                               # the remote whose URL is baseRepository
git fetch <base remote> <baseRefName>
sh "<kit>/shared/secret-scan.sh" mask <base remote>/<baseRefName>...HEAD   # per shared/secret-scan.md, which says what <kit> is
```

The head is checked out first, every time, or named by its ref with the worktree below, and not only
to open whole files: the mask above reads `HEAD`, and without the checkout it masks whatever branch
the reviewer happened to be on. That diff is not empty, so no guard catches it, and the wrong change
is reviewed without an error. Where `<kit>` lies inside the repository under review, always use the
worktree below: a checkout would put the pull request's own copy of the scan in the place of the one
that runs. Where the person's tree already holds that head, say that the scan that ran is the
change's own. The base remote is the one whose URL names `baseRepository`: `origin` in a clone of
the repository itself, usually `upstream` in a clone of a fork, where `origin/<baseRefName>` is the
fork's own copy of the base and may be months behind. Where no remote names it, fetch it by URL,
`git fetch https://github.com/<owner>/<name> <baseRefName>`, and mask `FETCH_HEAD...HEAD`.

The checkout moves the person's own working tree, and with it their branch, their uncommitted work
and anything running from it. Where they are not already at the pull request's head with a clean
tree, the head is read from a ref and a worktree of the run's own instead, and the person's checkout
never moves. Run each line as a command of its own, with the names written out: a session that allows
only specific commands refuses a variable, a substitution, a subshell and a redirection.

```bash
git fetch --no-tags <base remote> pull/<number>/head:refs/atk/<run-id>/head <baseRefName>:refs/atk/<run-id>/base   # a fork's head included
git rev-parse refs/atk/<run-id>/head refs/atk/<run-id>/base     # the commit under review, then the base, as shas
sh "<kit>/shared/secret-scan.sh" mask refs/atk/<run-id>/base...refs/atk/<run-id>/head --to <skill>/<run-id>
git worktree add --detach "<run dir>/head" refs/atk/<run-id>/head
```

`<run dir>` is the directory of the two paths the scan prints, in the person's own git directory.
Every file the run opens is read from `<run dir>/head`, and every agent is pointed there; the report,
the trace and `review.json` are written in the person's tree or in `<run dir>`, never under
`<run dir>/head`. The base goes into `review.json` as the sha the second line printed, never as a ref.
The report says which of the two the head was read from. At the close, the run removes what it made
and nothing else:

```bash
git worktree remove --force "<run dir>/head"
git update-ref -d refs/atk/<run-id>/head
git update-ref -d refs/atk/<run-id>/base
```

The hunks come from that scan, never from `gh pr diff <number>`: that prints every file the pull
request adds, a `.env` included, into the session before anything masked it, against rule 9 of
`shared/team-roles.md`. The first command gives paths and counts, never whole files. A skill that
has to open a file the change touches, rather than read what changed in it, reads it from the
checkout: on a pull request that edits an existing document, the hunks alone show a fraction of it,
and everything outside them looks absent.

`atk:review` also reads what earlier reviews posted, to carry their identifiers forward. A summary
posted as a review is a review body, which `--json comments` does not return, and an inline comment
is in neither field, so the read takes both lines:

```bash
gh pr view <number> --json comments,reviews            # summaries, posted as a comment or a review
gh api --paginate repos/{owner}/{repo}/pulls/<number>/comments   # inline comments and their replies, every page
```

The inline comments come back with the replies in their threads, each reply carrying
`in_reply_to_id`, the comment it answers, which is how the author's answer to a finding is found. A
reply goes into a finding's thread with:

```bash
gh api -X POST repos/{owner}/{repo}/pulls/<number>/comments/<comment-id>/replies -F body=@<file>
```

`atk:review --comment` posts its review as one review, carrying the summary, the inline comments
and the event at once, through the script the skill ships, never a payload built in the session:

```bash
node <atk:review's skill dir>/scripts/post-review.mjs "<run dir>/review.json"          # checks every line, sends nothing
node <atk:review's skill dir>/scripts/post-review.mjs "<run dir>/review.json" --post   # after the summary and the person's yes
node <atk:review's skill dir>/scripts/post-review.mjs "<run dir>/review.json" --post --approve   # only when the person asked to approve
```

`review.json` is written with the harness's file write, never through shell quoting, in `<run dir>`,
and holds the repository, the pull request, the base the mask diffed against, the commit reviewed,
the event, the count of open `BLOCKING` findings in the verified list, those kept off the thread
included, the summary and the inline comments; the script's header gives the shape. Every inline
line has to sit inside the pull request's diff against its base, the whole pull request rather than
the delta a later review read, or GitHub refuses the whole review. The script checks that first and
sends nothing while a line is outside it, naming the nearest added line of the same file: the
finding moves to that line where it is about that line, and otherwise stays in the summary alone,
with its `file:line` there. After posting, it reads each comment back and says whether it landed on
its line. Under `--post` it reads the pull request's head first and sends nothing when it is no
longer the commit reviewed, printing the head it found; the session then offers a review of what
changed rather than posting, per `## Ticket` of `atk:review`. `APPROVE` is taken only under
`--approve`, and never while that count is above zero or an inline comment is `BLOCKING`. GitHub
refuses `REQUEST_CHANGES` on a pull request the poster opened; the script says so, and the person is
asked whether to post it as `COMMENT`, the summary still counting the `BLOCKING` findings.

`atk:verify` reads a pull request for its acceptance criteria rather than its files, so it needs a
different line, and never the checkout above, because the application it exercises runs from the
working tree:

```bash
gh pr view <number> --json body,closingIssuesReferences,headRefOid   # criteria, linked issues, head
gh issue view <number> --json body                                   # each linked issue's criteria
```

A `headRefOid` that differs from `git rev-parse HEAD` is said and asked about, per step 1 of that
skill.

Where the pull request belongs to a repository other than this checkout, say so and stop rather than
reading the local tree as though it were the one the change was written against.

`--body-file` on `gh pr create` takes the body built per `skills/git/references/pr-body.md`, not the
artifact as it stands: a project with a pull request template has that template as the shape, and
handing the artifact straight to the flag drops it silently.

**Jira, Backlog, Redmine**: use a configured MCP server or REST call if one exists. If none does,
do not shell out to `curl` with a token found in the environment. Print the field-by-field mapping
and let the user paste it, or ask for the credential path explicitly.

### Search open issues

Before an issue is offered for an item, step 5 of `shared/finalize-steps.md` searches the open ones,
so the same work is not raised twice. On GitHub:

```bash
gh issue list --state open --search '<words from the item>' --json number,title,url
```

The words are the item's distinctive terms, a path or an identifier before prose, inside single
quotes and without the record's backticks, and limited to letters, digits and `/ . _ -`, so the
shell runs nothing in them and no apostrophe ends the quote. A result covers the
item when it describes the same work, not when it merely shares a word; read its body with
`gh issue view <number>` where the title leaves that open. Where several cover it, show each. Other trackers read their open
issues through their connection, per Read through a connection in `shared/host-capabilities.md`;
where none answers, say so, and offer the item with its draft and no match.

## Linking rule

Both directions, every time:

- The artifact front matter carries `ticket: <id or URL>`.
- The ticket body carries a link to the artifact path in the repository.

An artifact with no ticket sets `ticket: none`. Do not invent an ID.

A reference document, of any kind `shared/spec-docs.md` covers and whoever writes it, is linked one
way only: the ticket links to it, and the
document carries no `ticket` field of the kit's, per Front matter in `shared/artifact-paths.md`,
which also keeps one the project's own front matter carries.
