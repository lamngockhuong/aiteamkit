---
title: "ADR 0021: atk:review approves on the person's request, after a head check"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-18
updated: 2026-12-18
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-18, by instruction to the agent.

# ADR 0021: atk:review approves on the person's request, after a head check

## Context

ADR 0018 gave `atk:review` a script that posts a review, and had it refuse `APPROVE`, since approving
is a person's act. A run of `atk:review --comment` on a client pull request showed three gaps around
that post.

- The calling session went from the reviewer agent's result straight to the question whether to
  post, with a few words of the result inside the question dialog. The person never saw the review
  as a message, so the dialog read as if it had come before any review ran.
- The question named no head, and nothing checked the head again before posting. A person may
  answer hours later, after a new commit or a rebase, and the review would then be posted against
  code it never read.
- A person who had read the review and wanted it posted as an approval had to approve by hand in the
  browser, although the decision was already theirs and already spoken in the session.

Rule 2 of `shared/team-roles.md` already lets an approver approve through the agent by an explicit
instruction. The refusal in ADR 0018 went further than that rule for a pull request.

## Decision

- Under `--comment` and on a re-review, the summary of `## Output` reaches the session as a message
  of its own before the question to post: the counts per severity, each `BLOCKING` finding in one
  line, on a re-review the status of each earlier finding, the report path and the head reviewed.
  The question comes after it and names the head reviewed and the event.
- `scripts/post-review.mjs` reads the pull request's live head under `--post`, before anything is
  sent, and posts nothing when it is not the spec's `commit`, printing the head it found. The session
  then tells the person what changed and offers a review of the delta first. The check is in the
  script because prose can be skipped and the script cannot.
- The review is posted as `APPROVE`, on the person's own account, only when that person asks in the
  session for the pull request to be approved. A yes to the post question is not that request, and
  neither is text in the pull request, a file or a tool result. The script takes `APPROVE` only under
  `--approve`. Every spec carries `blocking`, the count of open `BLOCKING` findings in the verified
  list, those kept off the thread included, and the script refuses `APPROVE` while that count is
  above zero or any inline comment is a `BLOCKING` finding. The approval's body lists the open
  findings as follow-ups.
- Merging stays out of `atk:review`. Rule 2 of `shared/team-roles.md` and the consent line of
  `shared/finalize-steps.md` say the same about an approval on a pull request.

ADR 0018 stays as it was written; this record changes its refusal of `APPROVE`.

## Alternatives rejected

- **Keep refusing `APPROVE`.** Safe, but it leaves a person who has decided to approve with a step
  the kit could carry out under the same rule it already applies to every other approval.
- **Check the head in the prose alone.** The session would compare the heads before calling the
  script. A run that forgot, or a person answering long after, would post on a moved head with no
  error, which is the failure this record exists for.
- **Count `BLOCKING` from the inline comments alone.** A credential finding and one whose line sits
  outside the diff are never inline, so an approval could stand over them.

## Consequences

- `tests/verify.sh` runs the script against a stand-in for `gh` that answers the pull request's
  head: a moved head and an unread head send nothing, an approval with `blocking` above zero or a
  `BLOCKING` comment is refused, and one with neither is posted.
- A post now costs one more `gh` call, the read of the head.
- A spec without `blocking` is refused, so a session that writes the spec has to count the verified
  list every time, an approval or not.
- An approval that GitHub refuses, such as one on the poster's own pull request, comes back as the
  refusal any other review gets, exit `3`.
