---
title: "ADR 0026: The secret scan writes the masked diff an agent reads"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-26
updated: 2026-12-27
ticket: "#267"
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent.

# ADR 0026: The secret scan writes the masked diff an agent reads

## Context

An agent with no shell reads a change from `diff.patch`, a masked copy under the git directory. The
calling session wrote it in two lines of shell: a substitution that asked git for the directory, a
`mkdir`, and `secret-scan.sh mask` with two redirections.

Claude Code 2.1.358 refuses those lines in a headless session, `claude -p`, that allows only specific
commands: "Quoted text in this command can't be checked before it runs". A paid benchmark run of
2026-12-26 met it, and the reviewer went on without the diff. Tried outside the benchmark on the same
day, one session per cell, each told to run the exact command once:

| Permissions | Two lines | Script writes the file | Redirect to `docs/derived/` |
|---|---|---|---|
| specific rules | refused | runs | refused |
| specific rules, and a deny on editing `.git/` | refused | runs | refused |
| `acceptEdits` with specific rules | refused | runs | runs |
| `Bash` allowed whole | runs | runs | runs |

The Read tool opened the file under `.git/` in all four.

## Decision

- **The script writes the files.** `mask <range> --to <skill>/<run-id>` makes `atk/<skill>/<run-id>` in
  the git directory, writes `diff.patch` and `masked.txt` there, and prints each path with its line
  count. Without `--to`, `mask` prints to the session as before.
- **The name is two plain parts.** Anything else is refused, a `..` or an absolute path included, so the
  script writes under `atk/` in the git directory and nowhere else.
- **A failed scan leaves neither file**, since a partial diff reads as a whole one.
- **A refused scan stops the review**, which names the permission rule to add.

## Consequences

- One rule, for the script and `mask`, covers the diff printed and the diff written.
- Claude Code does not see that the script writes under `.git/`, so it does not ask, even where a rule
  denies editing `.git/`. Whoever allows the script allows that write.
- The files stay where they were, so no agent reads from a new place and no commit can carry them.
- The benchmark's Bash guard grants the one-line form and drops the two lines.
- A pull request read from the run's own worktree still needs several shell forms. That is a separate
  issue, #268.
- Measured on Claude Code only. Cursor and Codex were not tested.

## Alternatives rejected

- **Write under `docs/derived/`.** Refused as well under specific rules, and a project that commits that
  directory could carry the diff into a commit.
- **Fill in the literal path and keep the redirections.** Refused even with `Bash` allowed whole, since
  the target is under `.git/`.
- **Ask teams to allow `Bash` whole.** It trades one file for every command.
- **Hand the diff to the agent in its prompt.** It would pass through the session, which the file was
  there to avoid.
