#!/bin/sh
# shared/secret-scan.sh, ../../shared/secret-scan.sh relative to a skill file.
#
# The secret scan of shared/secret-scan.md, which says how a run calls it, what each result means and
# what to do about one. A run executes this file and does not read it: sh <this file> <mode>, the mode
# `staged` for what is about to be committed, `commit` for the commit a hook wrote into, `tree` for
# every tracked file, or `mask` with a range, --cached or --worktree, for a diff to be read, and
# `--to <skill>/<run-id>` after it for one an agent reads from a file.
# The notes below are for whoever changes it; the rules a run needs are in shared/secret-scan.md.
#
# Output. Per line that matched: the path, the line number and the shapes, never the line, since the
# output lands in the session and a value printed there is a secret in a second place. awk runs with
# LC_ALL=C, so a length in a shape is counted in bytes and only ASCII letters change case, the same on
# every awk and every locale.
#
# Reading the diff. It is asked for in the one form the parser reads, whatever the user has
# configured: no external diff tool, no text conversion, a/ and b/ prefixes, paths unquoted where git
# allows it, and no signature output. A path holding a quote, a backslash or a control character stays
# quoted whatever the setting, and is read in that quoted form.
#
# Files never read. F holds the named files of the table in shared/secret-scan.md, whatever directory
# they sit in and whatever the case of the name, and T the templates of them that are read. The old
# path of a rename is matched against F here in sh rather than by pathspec, since git applies a
# pathspec before it detects a rename. That match is wider than git's where a `*` meets a `/`, which
# only ever errs toward not reading. scripts/lib/secret-shapes.mjs of atk:security restates F, T and
# the shapes, and tests/verify.sh of the kit's repository holds it to this file.
#
# A key beside a .pub and a dump over a megabyte are not names a pathspec can hold, so odd() decides
# them, on both sides of a diff: old and rev are the two trees, rev empty for the working tree. A .pub
# on either side marks the key, since a change may drop the .pub or the key with it, and moved() asks
# the same of the old path of a rename or a copy. mask lists deleted files too, and with --no-renames:
# the pathspec of pair() can leave out the new path of a rename git would name, and the old one is then
# printed as a deletion, or under a third path git then pairs it with, which awk catches by the old
# path of the section. Only mask looks at the old size of a dump, since the other modes print no
# removed line. A path git quotes is matched with its .pub as git spells it, and unquoted by real() for
# its extension, its size and the disk; awk quotes the raw path grep prints, to know it in the list.
#
# Shapes. Two decide by a name containing KEY, TOKEN, SECRET, PASS, PWD or CREDENTIAL:
# - An assignment, `=` with no space before it, and any value that is neither a reference (`${...}`,
#   `{`, a quote, `<`) nor a bare number: the form of an environment file, a properties file or a
#   shell line, where even a one-letter value is real.
# - A literal, after `:` or `=` in code: a quoted string of six characters or more, or a bare token of
#   eight or more, symbols included, with no dot, bracket or brace in it and not followed by a call or
#   an index. `token: string`, `token: Optional[str]`, `key={item.id}`, `token == null`,
#   `const passwordInput = el` and a read from the environment such as `process.env.API_KEY` are not
#   hits, because a scan that stops on ordinary code teaches the team to skip it.
# Either passes `true`, `false`, a number, or a word of three to ten lower-case letters, the kind an
# enum holds, which rule 9 of shared/team-roles.md keeps as evidence. The word ends at a space, a
# quote, `,`, `;`, `)`, `}` or the end of the line, so a word with a digit, a symbol or a capital in it
# is a hit.
# A third decides by name too, an npm registry login: `_auth` followed by `=` or `:`, the older form
# of .npmrc, which holds a base64 user and password and carries none of the six words. It needs the
# underscore and the whole name, so GIT_AUTHOR_NAME is not one.
#
# A masked value is taken out before matching, its key and quotes with it, the older <REDACTED> form
# included, so a correctly masked record can be committed. Another value on the same line is still
# matched.
#
# A connection string or any other URL matters only when it carries a password, so that shape looks
# for a user and a non-empty password before an `@`, neither holding a `/`: a path such as
# https://registry.npmjs.org/@scope/pkg is not read as one. The user may be empty, as in Redis over
# TLS. A part that starts with `%` is a format string, and a variable is not a value:
# `Authorization: Bearer $TOKEN` and `${DB_PASS}` in a URL are not hits.
#
# Masking. A hunk header keeps its line numbers and loses what follows them, because git appends the
# nearest line above the hunk and that line can be the one holding the value. Any line that looks like
# the body of a private key is masked, since a hunk can start inside a key. --worktree reads the
# untracked files through a copy of the index that it deletes afterwards, so a rename done with a
# plain mv is seen as one and the index is left as it was.
#
# Writing for an agent. --to makes the directory and writes the two files here rather than leaving that
# to the calling shell, so that the whole call is one plain command a permission rule can name: a host
# that checks a command before it runs may refuse a substitution or a redirection into the git
# directory, and a session nobody watches cannot approve one. The host does not see that write, so the
# name is held to two plain parts, and nothing outside atk/ in the git directory is ever written. A
# failed scan leaves neither file, since a partial diff reads as a whole one.
#
# Reasons behind rules of shared/secret-scan.md. Deleting an unread file is no hit outside mask, since
# untracking a leaked file is the commit the team needs. A range is always three-dot, since two dots show what
# landed on the base since the fork, reversed. An empty diff.patch stops a review, since an agent
# handed nothing reports nothing, which reads as a pass. A hit holds back the clean part too, since
# committing it first leaves the next run a smaller diff and the finding scrolls away. The scan is
# never turned off for one run, since the run after that is the one that ships the key.

mode=${1:-staged}
case $mode in
  staged|commit|tree) ;;
  mask) case $2 in --worktree|--cached) ;; *..) false ;; [!-]*..?*) ;; *) false ;; esac ||
        { echo "scan: mask takes a range <base>...<head>, --cached or --worktree" >&2; exit 2; } ;;
  *) echo "scan: unknown mode $mode" >&2; exit 2 ;;
esac
if [ "$mode" = mask ] && [ $# -gt 2 ]; then
  [ "$3" = --to ] && [ $# -eq 4 ] && case $4 in
    *[!A-Za-z0-9._/-]*|[!A-Za-z0-9]*|*/[!A-Za-z0-9]*|*/*/*|*/) false ;; */*) ;; *) false ;; esac ||
    { echo "scan: after its argument mask takes --to <skill>/<run-id> and nothing else" >&2; exit 2; }
  d=$(git rev-parse --path-format=absolute --git-path "atk/$4") && mkdir -p "$d" &&
    true > "$d/diff.patch" && true > "$d/masked.txt" || { echo "scan failed: could not write under the git directory" >&2; exit 2; }
  sh "$0" mask "$2" > "$d/diff.patch" 2> "$d/masked.txt"; s=$?
  [ $s -le 1 ] || { cat "$d/masked.txt" >&2; rm -f "$d/diff.patch" "$d/masked.txt"; exit 2; }
  for f in diff.patch masked.txt; do echo "$d/$f: $(($(wc -l < "$d/$f"))) lines"; done
  exit $s
fi
top=$(git rev-parse --show-toplevel) && cd "$top" || { echo "scan failed: not inside a git repository" >&2; exit 2; }
set -f
F='**/.env **/.env.* **/*.pem **/*.key **/*.p12 **/*.pfx **/*.jks **/id_rsa **/id_dsa **/id_ecdsa **/id_ed25519
   **/.netrc **/.pgpass **/credentials.json **/serviceaccount*.json **/secrets.json **/secrets.yml
   **/secrets.yaml **/secrets.toml **/secrets.ini **/secrets.env **/secrets.txt **/.git-credentials
   **/.pypirc **/.aws/credentials **/.docker/config.json **/.kube/config **/kubeconfig **/*.tfstate
   **/*.tfstate.backup'
T='**/.env.example **/.env.sample **/.env.template **/.env.dist **/.env.*.example **/.env.*.sample'
X=; P=; K=; for p in $F; do X="$X :(exclude,glob,icase)$p"; P="$P :(glob,icase)$p"; done
for p in $T; do K="$K :(glob,icase)$p"; P="$P :(exclude,glob,icase)$p"; done
g='git -c core.quotePath=false -c log.showSignature=false'
o='--no-color --no-ext-diff --no-textconv --src-prefix=a/ --dst-prefix=b/'
run() { "$@"; echo "#scan-git-status $?"; }
pair() { run $g "$@" -- . $X; run $g "$@" -- $K; }
tab=$(printf '\t'); nl='
'
real() { u=$1; case $1 in \"*\") u=$(printf -- "$(printf %s "$1" | LC_ALL=C sed 's/^"//; s/"$//; s/%/%%/g; s/\\"/"/g')x"); u=${u%x} ;; esac; }
big() { [ "$(if [ -n "$1" ]; then $g cat-file -s "$1$u"; else wc -c < "$u"; fi)" -gt 1048576 ]; } 2>/dev/null
tree() { $g rev-parse -q --verify "$1^{tree}" || $g hash-object -t tree /dev/null; }
odd() { case $1 in *.pub) return 1 ;; \"*\") k=${1%\"}.pub\" ;; *) k=$1.pub ;; esac; real "$1"; shift
  case $pubs in *"$nl$k$nl"*) why=pub; return ;; esac
  [ ! -e "$u.pub" ] || { why=pub; return; }
  case $u in *.[sS][qQ][lL]|*.[cC][sS][vV]) for side in "$@"; do ! big "$side" || { why=dump; return; }; done ;; esac; return 1; }
names() { echo "#scan-names"; "$@" -- $P; s=$?; "$@" | while IFS= read -r f; do
  ! odd "$f" "$rev" ${was:+"$was"} || printf '%s\t%s\n' "$f" "$why"; done; echo "#scan-git-status $s"; }
is() { v=$1; shift; case $v in \"*\") v=${v#?}; v=${v%?} ;; esac
  for p in "$@"; do case "/$v" in */${p#'**/'}) return 0 ;; esac; done; return 1; }
moved() { { echo "#scan-names"; run $g "$@" -M20% --name-status --diff-filter=R
  echo "#scan-names"; run $g "$@" -C100% --find-copies-harder --name-status --diff-filter=C; } | while IFS="$tab" read -r s a b; do
  case $s in '#scan-'*) echo "$s"; continue ;; esac
  l=$(printf '%s\n%s' "$a" "$b" | tr A-Z a-z); la=${l%%"$nl"*}; lb=${l#*"$nl"}
  if is "$la" $F && ! is "$la" $T; then ! is "$lb" $T || continue; why=moved; else odd "$a" "$old" || continue; fi
  printf '%s\t%s\t%s\t%s\n' "$b" "$why" "$a" "$s"; done; }
if [ "$mode $2" = "mask --worktree" ]; then
  base=$(tree HEAD)
  i=$(git rev-parse --git-path index) && w=$(mktemp -d) || exit 2; trap 'rm -rf "$w"' EXIT
  GIT_INDEX_FILE=$w/index; export GIT_INDEX_FILE; { [ ! -f "$i" ] || cp "$i" "$w/index"; } &&
  $g ls-files -z --others --exclude-standard > "$w/new" &&
  { [ ! -s "$w/new" ] || $g add -N --pathspec-from-file="$w/new" --pathspec-file-nul; } ||
    { echo "scan failed: could not list the untracked files" >&2; exit 2; }
fi
was=
case $mode in
  staged) rev=: old=$(tree HEAD): ;;
  commit) rev=HEAD: old=$(tree HEAD^): ;;
  tree)   rev=: old= ;;
  mask)   r=$2; case $2 in --worktree) r=$base rev= old=$base: ;; --cached) rev=: old=$(tree HEAD): ;;
            *...*) l=${2%%...*}; rev=${2##*..}: old=$($g merge-base "${l:-HEAD}" "${2##*..}"): ;;
            *) rev=${2##*..}: old=${2%%..*}: ;; esac; was=$old ;;
esac
pubs=$nl$($g ls-files -- '*.pub'; for r in "${rev%:}" "${old%:}"; do [ -z "$r" ] || $g ls-tree -r --name-only "$r"; done | LC_ALL=C sed -n '/\.pub"\{0,1\}$/p')$nl
case $mode in
  staged) moved diff --cached; names $g diff --cached --name-only --diff-filter=d; pair diff --cached -U0 $o ;;
  commit) moved show --first-parent --format= HEAD; names $g show --first-parent --format= --name-only --diff-filter=d HEAD
          pair show --first-parent --format= -U0 $o HEAD ;;
  tree)   names $g ls-files; pair grep -I -n --null --no-color -e '' ;;
  mask)   moved diff "$r"; names $g diff --no-renames --name-only "$r"; pair diff $o "$r" ;;
esac | tr '\000' '\001' | LC_ALL=C awk -v mode="$mode" '
function rep(c, n,   s) { s = ""; while (n-- > 0) s = s c; return s }
function ci(s,   i, c, r) { r = ""; for (i = 1; i <= length(s); i++) { c = substr(s, i, 1); r = r (c ~ /[a-z]/ ? "[" toupper(c) c "]" : c) } return r }
function note(s) { if (mode == "mask") print s > "/dev/stderr"; else print s }
function say(s) { note(s); found++ }
function quoted(s,   i, c, r) { r = ""; for (i = 1; i <= length(s); i++) { c = substr(s, i, 1); r = r (c == "\t" ? "\\t" : c == "\"" || c == "\\" ? "\\" c : c) } return "\"" r "\"" }
function path(s) { sub(/\t$/, "", s); return substr(s, 1, 1) == "\"" ? "\"" substr(s, 4) : substr(s, 3) }
BEGIN {
  m = ci("redacted")
  n = 0
  shape[++n] = "private key block";   re[n] = "-----BEGIN [A-Z ]*PRIVATE KEY-----"; lc[n] = 0
  shape[++n] = "AWS access key";      re[n] = "AKIA" rep("[0-9A-Z]", 16); lc[n] = 0
  shape[++n] = "JWT";                 re[n] = "eyJ" rep("[A-Za-z0-9_-]", 5) "[A-Za-z0-9_-]*[.]" rep("[A-Za-z0-9_-]", 5) "[A-Za-z0-9_-]*[.][A-Za-z0-9_-]"; lc[n] = 0
  shape[++n] = "provider key prefix"; re[n] = "(sk_live_|rk_live_|ghp_|gho_|ghs_|github_pat_|xox[abprs]-)[A-Za-z0-9_-]"; lc[n] = 0
  shape[++n] = "bearer token";        re[n] = "authorization[\"\047]?[[:space:]]*[:=][[:space:]]*[\"\047]?bearer[[:space:]]+[^[:space:]\"\047`$<{]"; lc[n] = 1
  shape[++n] = "connection string with a password"; re[n] = "((mongodb|postgres|postgresql|mysql|redis|amqp)://[^ ]*:[^ @$<{%][^ @]*|[a-z][a-z0-9+.-]*://([^][:space:]/:@\"\047`%][^][:space:]/:@\"\047`]*)?:[^][:space:]/@$<{\"\047`%][^][:space:]/@\"\047`]*)@"; lc[n] = 1
  shape[++n] = "npm registry login"; re[n] = "(^|[^a-z0-9_])_auth[\"\047]?[[:space:]]*[:=][[:space:]]*[\"\047]?[^[:space:]\"\047`$<{]"; lc[n] = 1
  k = "(key|token|secret|pass|pwd|credential)"; w = "[a-z0-9_]*" k "[a-z0-9_]*"
  v = "[^][:space:]\"\047`.(){},;<>[]"; e = "([][:space:]\"\047`)},;<>]|$)"
  shape[++n] = "secret-named assignment"; re[n] = "(^|[^a-z0-9_-])(export[[:space:]]+)?" w "=([^[:space:]=\"\047{(`$<0-9]|[0-9]+[^0-9[:space:]`\"\047,;)])"; lc[n] = 1
  shape[++n] = "secret-named literal"; re[n] = "(^|[^a-z0-9_.-])[a-z0-9_.-]*" k "[a-z0-9_.-]*[\"\047]?[[:space:]]*[:=][[:space:]]*([\"\047]" rep("[^\"\047]", 6) "[^\"\047]*[\"\047]|" rep(v, 8) v "*" e ")"; lc[n] = 1
  K = ci(k)
  enum = "[A-Za-z0-9_.-]*" K "[A-Za-z0-9_.-]*[\"\047]?[[:space:]]*[:=][[:space:]]*[\"\047]?(" ci("true") "|" ci("false") "|[0-9]+|[a-z][a-z][a-z]" rep("[a-z]?", 7) ")[\"\047]?([[:space:]\"\047`,;)}]|$)"
  r1 = "[A-Za-z0-9_.-]*[\"\047]?[ \t]*[:=][ \t]*[\"\047`]?<" m "[^>]*>[\"\047`]?"; r2 = ci("bearer") "[ \t]+<" m "[^>]*>"; r3 = "<" m "[^>]*>"
  end = "-----END [A-Z ]*PRIVATE KEY-----"; body = "^[[:space:]]*" rep("[A-Za-z0-9+/]", 40) "[A-Za-z0-9+/=]*[[:space:]]*$"
}
function hits(s,   i, x, out) {
  gsub(r1, "", s); gsub(r2, "", s); gsub(r3, "", s)
  x = s; gsub(enum, "\t", x); x = tolower(x); out = ""
  for (i = 1; i <= n; i++) if ((lc[i] ? x : s) ~ re[i]) out = out (out == "" ? "" : ", ") shape[i]
  return out
}
/^#scan-git-status / { if ($2 != 0 && !(mode == "tree" && $2 == 1)) bad = 1; names = 0; st = 0; key = 0; next }
/^#scan-names$/ { names = 1; next }
names {
  if ($0 == "") next
  split($0, p, "\t"); if (p[2] != "") mv[p[1]] = 1
  if (p[1] in said) next; said[p[1]] = 1
  why = p[2] == "pub" ? "a file beside a .pub of the same name" : p[2] == "dump" ? "a .sql or .csv over a megabyte, ask whether it holds real data" : "a file rule 9 names, not read"
  say(p[1] ": " (p[3] == "" ? "" : (p[4] ~ /^C/ ? "copied" : "renamed") " from " p[3] ", ") why)
  next
}
mode == "tree" {
  i = index($0, "\001"); f = substr($0, 1, i - 1)
  if (f != last) { last = f; skip = f in mv || f ~ /["\\\t]/ && quoted(f) in mv }
  if (skip) next
  r = substr($0, i + 1); j = index(r, "\001")
  h = hits(substr(r, j + 1)); seen++
  if (h != "") say(f ":" substr(r, 1, j - 1) ": " h)
  next
}
/^diff / { st = 2; key = 0; skip = 0; if (mode == "mask") print; next }
st == 2 && /^--- / { fo = path(substr($0, 5)); st = 1; if (mode == "mask") print; next }
st == 1 && /^\+\+\+ / { f = $0 == "+++ /dev/null" ? fo : path(substr($0, 5)); st = 0
  if (mode == "mask" && fo in mv && !(f in mv)) { mv[f] = 1; say(f ": renamed or copied from " fo ", not read") }
  skip = f in mv; if (mode == "mask") print; next
}
st == 2 && /^Binary files .* differ$/ {
  bf = $0; sub(/ differ$/, "", bf); while ((i = index(bf, " and ")) > 0) bf = substr(bf, i + 5)
  if (bf != "/dev/null") { bf = path(bf); if (!(bf in mv)) note(bf ": binary to git, not scanned") }
}
st == 2 { if (mode == "mask") print; next }
skip { next }
/^@@ / {
  split($2, b, ","); ol = substr(b[1], 2) + 0; split($3, a, ","); ln = substr(a[1], 2) + 0
  if (mode == "mask") { match($0, /^@@ [^@]* @@/); print substr($0, 1, RLENGTH) }
  next
}
/^[-+ ]/ {
  c = substr($0, 1, 1); at = f ":" (c == "-" ? ol : ln); seen++
  h = key ? "private key block" : hits(substr($0, 2))
  if (mode == "mask" && h == "" && substr($0, 2) ~ body) h = "private key block"
  if (mode == "mask" && index(h, "private key block")) key = $0 !~ end
  if (mode == "mask") print (h == "" ? $0 : c "<redacted: a line holding a " h ">")
  if (h != "" && (mode == "mask" || c == "+")) say(at ": " h)
  if (c != "-") ln++
  if (c != "+") ol++
  next
}
{ if (mode == "mask") print }
END {
  if (bad) { print "scan failed: git did not complete" > "/dev/stderr"; exit 2 }
  if (mode != "mask") print (found ? found " lines matched" : "clean") ", " seen + 0 " lines read" > "/dev/stderr"
  exit found ? 1 : 0
}'
