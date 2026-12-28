# Secret scan

How a diff or a tree is checked for a secret, and how a diff is masked before the session prints it
or an agent reads it. `shared/secret-scan.md` is `../../shared/secret-scan.md` relative to a skill
file. Its table of Paths that are a finding on their own is the list of files rule 9 of
`shared/team-roles.md` keeps unread.

## The scan

`shared/secret-scan.sh`, beside this file. Run it by its absolute path, quoted, from anywhere in the
repository to scan, which it reads from the root:

```bash
sh "<kit>/shared/secret-scan.sh" staged
```

`<kit>` is the directory holding the `shared/` this file was read from, never a path of the project,
which may hold a file of the same name. The script is run, not read: what a run needs is here.

| Mode | Reads | Prints |
|------|-------|--------|
| `staged` | the added lines about to be committed | the hits |
| `commit` | the added lines of `HEAD`, after a hook wrote into it | the hits |
| `tree` | every tracked file | the hits |
| `mask <range>`, `mask --cached`, `mask --worktree` | a diff, per Masking a diff below | the masked diff, and the hits on standard error; with `--to`, two files |

It exits 0 when clean and 1 on a hit; any other exit is a failed scan, never a pass. The first three
modes end with a count of the lines read, on standard error; with no count, exit 0 is a failed scan
too. It needs `sh` and `git`; Git for Windows ships `sh`. With no `sh` on the path, or a script that
is missing or refused, the scan has not run: stop and say so. A search by hand does not stand in for
it.

A hit is a path, a line number and the shapes that matched, never the line; the shapes are those of
rule 9, a password in any URL and an npm `_auth`. A value already `<redacted: kind>` is none.
`binary to git, not scanned` is a note, in any mode that reads a diff, not a hit. Or a hit is a path
alone:

- `a file rule 9 names, not read`: a file of the table below, wherever it sits and whatever the case
  of its name. Deleting one is a hit under `mask` alone.
- `renamed from <old path>` or `copied from`, then why: a `.env` moved to `env.bak`
  carries the same values, so it is not read either. One made into a template the table excepts is
  read.
- A file beside a `.pub`, before or after the change, or a dump over a megabyte, with why, not read.

A template the table excepts is scanned like any file: a live value in one is the leak it invites. A
template by any other name is a `.env.*` like the rest, and reading it needs the person's word.

## Masking a diff

A diff a skill prints in the session, and one written for an agent, the `diff.patch` of the reviewer
rule in `shared/host-capabilities.md`, are both read through `mask`, never through a command that
prints a patch or a file's content unmasked: `git diff`, `git show`, `gh pr diff`, `git log -p`,
`git stash show -p`, `git format-patch`, `git cat-file -p`, or `git blame` on a file rule 9 names. A
prompt that forbids them quotes this list. An artifact's front matter alone may be read from a
branch, by `git show` piped through a filter that stops at the closing `---` and prints no body,
never on a file rule 9 names.

For an agent, the script writes `diff.patch`, and the hits to `masked.txt` beside it:

```bash
sh "<kit>/shared/secret-scan.sh" mask <base>...HEAD --to <skill>/<run-id>
```

It makes `atk/<skill>/<run-id>` in the git directory, writes nowhere else, and prints both paths with
their line counts. Run it as is: a host may refuse a redirection. Allowing the script allows that
write, which the host does not see.

The argument is what is under review:

- **A branch or a pull request**: `<base>...HEAD`, where `<base>` is the base the review resolved,
  `origin/main` or whatever the pull request targets, never a name assumed to exist locally. A
  branch that is not checked out is `<base>...<branch>`.
- **A range given as the target**, as `atk:orchestrate` gives a branch stacked on another: that
  range, with no base resolved in its place, always with three dots. A two-dot one is rewritten and
  the review says so in one line.
- **One commit**: `<sha>~1..<sha>`. A bare sha is not a range and fails the scan.
- **What is staged**: `--cached`.
- **An uncommitted change**, what `atk:implement` hands to `atk:review` and `atk:git` step 1 prints:
  `--worktree`, every tracked change against `HEAD` and every untracked file git does not ignore, as
  a new file, before the first commit too. It leaves the index alone.

Exit 1 means something was masked, which is normal. On a failed scan the review stops rather than
handing its agents a partial diff, and so on an empty `diff.patch` for a change that is not empty.

Every line that matched, added, removed or context, becomes `<redacted: a line holding a <shapes>>`,
and so does every line of a private key and any line that looks like one. `masked.txt` lists each by
path, line and shape, a removed line by its number on the old side, and each file named without
being read, whose hunks the diff leaves out. The content of a file named
`binary to git, not scanned` is in neither the diff nor the scan. A line of none of these forms is a
message from git. The list goes to the round that checks for secrets as a hoisted result: an agent
cannot tell a live credential from a value that arrived masked, so the masking itself is the
finding.

## Paths that are a finding on their own

Staged at all, regardless of content. The scan checks every row. These rows are also the files
rule 9 of `shared/team-roles.md` keeps unread, the list its "credential stores" means: a session, an
agent's search pattern and an agent's prompt take the list from here rather than from memory.

| Pattern | Why |
|---------|-----|
| `.env`, `.env.*` except the templates `.env.example`, `.env.sample`, `.env.template`, `.env.dist`, `.env.*.example` and `.env.*.sample` | The file exists to hold what must not ship |
| `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.jks` | Private key material |
| `id_rsa`, `id_dsa`, `id_ecdsa`, `id_ed25519`, and any file beside a `.pub` of the same name | An SSH private key |
| `credentials.json`, `serviceAccount*.json`, `secrets.` with `json`, `yml`, `yaml`, `toml`, `ini`, `env` or `txt` | Named for what they hold. A source file such as `secrets.ts` is code, and is scanned and reviewed like any other |
| `.netrc`, `.pgpass` | A password stored with no `=` or `:` beside a keyword, which the name shapes cannot see |
| `.git-credentials`, `.pypirc`, `.aws/credentials`, `.docker/config.json`, `.kube/config`, `kubeconfig`, `*.tfstate`, `*.tfstate.backup` | Credential stores: a tool writes a login, a key or the state of real infrastructure there. `.npmrc` is not one of them, since projects commit it for registry settings; its `_authToken=` line is a secret-named assignment and its `_auth=` line an npm registry login, and the scan reads both |
| `*.sql` or `*.csv` over a megabyte | A dump of real data, until someone says otherwise |

The first six rows are reported as `a file rule 9 names, not read`, apart from a file beside a
`.pub`, which is reported as that. The last row is a question rather than a verdict, and is reported
as one: large data files are sometimes fixtures, and the person staging it knows which. Every row is
left unread in every mode, the last two included, until the person has answered.

A search pattern cannot express the last two rows, a size or a sibling file. An agent whose only
tools are a search and a file read leaves out what it can name, and opens a `.sql` or `.csv` it
cannot size, or a file whose name is a `.pub` without the suffix, only once the person has said it
may.

## What happens on a hit

Stop. Not "warn and continue", and not "commit the rest".

1. Name the file, the line number and the shape the scan reported. Do not print the line: the user
   opens it in their editor to see whether it is real. Where the line has to be described in the
   session, describe it with the value masked as rule 9 of `shared/team-roles.md` masks it, its key
   kept and the value `<redacted: kind>`.
2. Say what it looks like and why it matched.
3. Offer to unstage that path, and say what else the change would need: the value out of the file,
   the path into `.gitignore`, and the credential rotated if it ever reached a remote.
4. Wait. Do not commit any part of the change, including the parts that are clean.

## A false positive is not an argument for skipping the scan

A fixture that assigns `test1234` to `PASSWORD`, a setting that assigns `app:v2` to
`CACHE_KEY_PREFIX`, a header name such as `X-Api-Key` in a field named `apiKeyHeader`: all match a
name shape and none is a secret. So does a placeholder URL written with `user:password@`; written
with `<user>:<password>@` it is not read as a login. Say so, name why, and let the user decide.
Never turn the scan off for the run.

## What this does not prove

The scan does not know that a value is live, and does not see a secret already in the history, which
`atk:security` reads with a script of its own. It does not read a file git treats as binary, one
with a NUL byte near its start or marked `-diff` in `.gitattributes`, and `tree` passes over one
unnamed.

Its shapes are a floor, not the definition of a secret, which rule 9 of `shared/team-roles.md`
holds. A credential with no recognisable prefix passes when its name carries none of rule 9's six
words, when it is a number or a word of three to ten lower-case letters, when no `:` or `=` follows
its keyword (`password hunter2`), when a quoted literal is under six characters or a bare one under
eight, or when it is split across lines. A file rule 9 names, saved under another name, is read as
any new file when it was never tracked, when the rename rewrote over four fifths of it, when the
copy was edited before staging, or when the change holds more files than git's `diff.renameLimit`.

Say that when reporting a pass: what passed is this diff against these shapes, not a repository that
holds no secrets.
