---
title: "ADR 0024: The secret scan runs from a shell file"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-25, by instruction to the agent.

# ADR 0024: The secret scan runs from a shell file

## Context

The secret scan was an `sh` block inside `plugins/atk/shared/secret-scan.md`. To run it, an agent read
the file, 27,325 bytes, and then typed the block, 8,928 bytes, back into a command word for word. Every
run that commits, reviews or masks a diff paid for both, and a review paid twice, once in the session
and once in the reviewer. In two benchmark runs of a small fix the file was one of the two heaviest the
kit loaded. A block typed by an agent can also be typed wrong, and nothing checks the copy that ran.

`CLAUDE.md` says a script of a skill is Node only. The scan needs `sh` and `git` and nothing else, so
it works on a host with no Node.

## Decision

- **The block is a file**, `plugins/atk/shared/secret-scan.sh`, its text unchanged below a header of
  comments. A run executes it, `sh "<kit>/shared/secret-scan.sh" <mode>`, and does not read it.
- **This file is the one exception** to scripts being Node. Any other script of a skill is still Node,
  on the terms ADR 0002 gives.
- **It is named by its absolute path in the kit**, never by a path of the project, which may hold a
  file of the same name.
- **`secret-scan.md` keeps what a run needs**: how to call the scan, what each result means, masking,
  the table of paths, what a hit asks for, and what a pass does not prove. The notes on why a shape is
  what it is moved to the script's header. `tests/verify.sh` holds the file under 10,000 bytes.
- **No fallback.** With no `sh`, or a script that is missing or refused, the scan has not run, and the
  run stops and says so. A search by hand does not stand in for it.

## Consequences

- A scan costs one short command. A change to the script reaches the next scan with nothing to retype.
- A person who approves the command sees a path instead of the text that runs, and reads the file to
  see it. A permission rule can now name the one script, where the block needed one for `sh` reading
  standard input. A standing rule also approves whatever a later version of the kit puts in that
  file.
- A checkout with CRLF line endings would break the script, so `.gitattributes` keeps `.sh` files on
  LF. Such a script exits neither 0 nor 1, which is a failed scan. One cut off to nothing exits 0
  but prints no count of the lines read, which a run also takes as a failed scan.
- The benchmark's Bash guard lets `sh` run this one file of the kit copy a session loaded, and nothing
  else: in the masking lines where a scenario reviews or changes code, and on a line of its own where
  it changes code.
- `atk:security`'s `scripts/lib/secret-shapes.mjs` restates the script as it restated the block, held
  to it by the same check.

## Alternatives rejected

- **Leave the block in Markdown and shorten the prose.** The block alone is 8,928 bytes, and it would
  still be typed back at every scan.
- **Rewrite it in Node.** It would follow the rule on scripts, and could share its shapes with
  `atk:security`. But a scan that guards every commit would then need Node on every host, and a rewrite
  puts at risk the shapes and the masking that two rounds of fixes settled.
- **A command that cuts the block out of the Markdown file and pipes it to `sh`.** The agent types less,
  but the scan then depends on the layout of a document, and a cut that finds nothing hands `sh` an
  empty script, which exits 0 and reads as a pass.
- **A copy in the `scripts/` of each skill that scans.** `atk:git`, `atk:security`, `atk:review` and the
  shared files all call it, and the copies would drift.
