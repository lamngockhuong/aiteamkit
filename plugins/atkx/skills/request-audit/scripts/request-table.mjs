#!/usr/bin/env node
// Counts what collect.mjs read, or a HAR file, per moment and API, and compares two measurements.
// It opens the files it is given and no address, and prints API names and figures only.
//
//   node request-table.mjs --fold <file|-> --page <url> [--words a,b,c] [--out <list.json>]
//                                    turns a browser tool's request list, in place or from standard
//                                    input into --out, into names; no other form takes a raw list
//   node request-table.mjs <read.json>... [--network <list.json>]... [--steps action:<name>=<n>] [options]
//   node request-table.mjs --har <file> --moment <moment> [--seconds <n>] [--page <url>] [options]
//   node request-table.mjs --network <list.json> [--since <list.json>] --moment <moment> --seconds <n> [options]
//                                    --since is the same list saved when the moment began
//   node request-table.mjs --compare <before.json> <after.json>
//   node request-table.mjs --report-dir
//
// options: --condition <key>=<value> (repeatable), --words a,b,c (with --har and --fold only),
//          --out <result.json>, which is never replaced
//
// Exit codes: 0 counted; 1 refused, a read that does not add up or conditions that differ; 2 usage.
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MOMENT } from './collect.mjs'
import { apiName } from './lib/api-name.mjs'

const stop = (code, message) => {
  console.error(message)
  process.exit(code)
}
const median = (a) => percentile(a, 50)
// Nearest rank: one of the numbers, never a value between two
function percentile(a, p) {
  if (!a.length) return null
  const s = [...a].sort((x, y) => x - y)
  return s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)]
}
const round = (v, d = 1) => (v === null ? null : Math.round(v * 10 ** d) / 10 ** d)

function parseArgs(argv) {
  const o = { files: [], networks: [], conditions: {}, steps: {}, words: [] }
  const args = [...argv]
  const value = (flag) => {
    const v = args.shift()
    if (v === undefined || v.startsWith('--')) stop(2, `${flag} needs a value`)
    return v
  }
  const pair = (flag) => {
    const v = value(flag)
    const at = v.lastIndexOf('=')
    if (at < 1) stop(2, `${flag} takes <key>=<value>`)
    return [v.slice(0, at), v.slice(at + 1)]
  }
  while (args.length) {
    const a = args.shift()
    if (a === '--report-dir') o.reportDir = true
    else if (a === '--compare') o.compare = [value(a), value(a)]
    else if (a === '--fold') o.fold = value(a)
    else if (a === '--har') o.har = value(a)
    else if (a === '--network') o.networks.push(value(a))
    else if (a === '--since') o.since = value(a)
    else if (a === '--moment') o.moment = value(a)
    else if (a === '--seconds') o.seconds = Number(value(a))
    else if (a === '--page') o.page = value(a)
    else if (a === '--out') o.out = value(a)
    else if (a === '--words') o.words = value(a).split(',').map((w) => w.trim()).filter(Boolean)
    else if (a === '--condition') {
      const [k, v] = pair(a)
      o.conditions[k] = v
    } else if (a === '--steps') {
      const [k, v] = pair(a)
      if (!(Number(v) > 0)) stop(2, '--steps takes <moment>=<number>')
      o.steps[k] = Number(v)
    } else if (a.startsWith('--')) stop(2, `unknown argument: ${a}`)
    else o.files.push(a)
  }
  if (o.moment !== undefined && !MOMENT.test(o.moment)) stop(2, '--moment takes load, idle, between or action:<name>')
  if (o.seconds !== undefined && !(o.seconds > 0)) stop(2, '--seconds takes a number above 0')
  return o
}

function text(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch (e) {
    return stop(2, `cannot read ${file}: ${e.code}`)
  }
}

// A read as a tool saved it: the JSON itself, a string holding it, or the JSON inside a tool's own text
function readSnapshot(file) {
  const raw = text(file)
  let v
  try {
    v = JSON.parse(raw)
    if (typeof v === 'string') v = JSON.parse(v)
  } catch {
    try {
      v = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1))
    } catch {
      stop(1, `${file}: not a read of collect.mjs`)
    }
  }
  if (v?.v !== 1 || typeof v.doc !== 'number' || !MOMENT.test(v.moment ?? '')) stop(1, `${file}: not a read of collect.mjs`)
  if (v.reinstall) return v
  const { sum, ...read } = v
  let h = 2166136261
  for (const c of JSON.stringify(read)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0
  if (h !== sum) stop(1, `${file}: the read does not add up, so it was changed or cut after the page gave it; read again`)
  return read
}

// One group per page and moment, with what is known to be missing from it
function groupReads(reads) {
  const losses = []
  const snaps = reads.filter((r) => !r.reinstall).sort((a, b) => a.doc + a.to - (b.doc + b.to))
  const groups = new Map()
  const lastSeq = new Map()
  let unread = false
  for (const r of reads.filter((x) => x.reinstall)) {
    if (snaps.some((s) => s.doc === r.doc)) continue
    unread = true
    losses.push(`the page was reloaded or left before the read of ${r.moment}, and the new page was never read`)
  }
  let prev
  for (const s of snaps) {
    const key = `${s.page}\n${s.moment}`
    if (!groups.has(key)) groups.set(key, { page: s.page, moment: s.moment, ms: 0, requests: [], reasons: [], snaps: [] })
    const g = groups.get(key)
    const expected = (lastSeq.get(s.doc) ?? 0) + 1
    if (s.seq !== expected) g.reasons.push(`${s.seq - expected} read(s) of this page before it are missing`)
    lastSeq.set(s.doc, s.seq)
    if (s.dropped) g.reasons.push(`the browser had dropped ${s.dropped} entries, files included, before the count began`)
    else if (s.full) g.reasons.push('the browser list was already full when the count began, and how many it dropped is not known')
    if (s.cleared) g.reasons.push('the page had cleared its own list before the count began')
    if (prev && prev.doc !== s.doc) {
      const gap = s.doc - (prev.doc + prev.to)
      const seconds = gap >= 0 ? `${round(gap / 1000)} s` : 'a time that is not known'
      losses.push(`between the last read of ${prev.page} and the next page, ${s.page}: ${seconds} in which requests were not counted`)
      if (s.seq === 1 && s.moment !== 'load') g.reasons.push(`the page was reloaded or left during this moment: ${seconds} before the new page not counted`)
    } else if (!prev && s.seq === 1 && s.moment !== 'load') g.includesLoad = true
    g.ms += s.to - s.from
    g.snaps.push(s)
    for (const [n, address, start, ms, bytes, status, local] of s.rows)
      g.requests.push({ name: s.names[n], address: `${s.doc}:${address}`, start: s.doc + start, ms, bytes, status, local: local === 1 })
    prev = s
  }
  return { groups: [...groups.values()], losses, unread }
}

const spread = (gaps) => {
  const m = gaps.reduce((a, g) => a + g, 0) / gaps.length
  return m ? Math.sqrt(gaps.reduce((a, g) => a + (g - m) ** 2, 0) / gaps.length) / m : 0
}
const gapsOf = (starts) => starts.slice(1).map((t, i) => t - starts[i])

// What the figures alone can show. Each is a sign to look into in the code, never a cause.
function signsOf(list, moment, steps) {
  const signs = []
  const byAddress = new Map()
  for (const r of list) byAddress.set(r.address, [...(byAddress.get(r.address) ?? []), r])
  const starts = list.map((r) => r.start).sort((a, b) => a - b)
  const gaps = gapsOf(starts)
  let period = null
  if (moment === 'idle' && starts.length >= 3) {
    const even = gapsOf(starts.filter((_, i) => i % 2 === 0))
    const odd = gapsOf(starts.filter((_, i) => i % 2 === 1))
    if (spread(gaps) < 0.3) {
      period = median(gaps)
      signs.push('repeats')
    } else if (starts.length >= 6 && spread(even) < 0.2 && spread(odd) < 0.2) {
      period = median(even)
      signs.push('two loops')
    } else signs.push('repeats unevenly')
    const sizes = new Set(list.map((r) => r.bytes))
    if (sizes.size === 1 && !sizes.has(null) && !sizes.has(0)) signs.push('same size each time')
  }
  if (moment !== 'idle') {
    const twice = [...byAddress.values()].filter((l) => l.length > 1).reduce((a, l) => a + l.length - 1, 0)
    if (twice) signs.push(`same address asked again ${twice}x`)
    if (byAddress.size >= 5 && !(steps && list.length >= steps * 0.6)) signs.push(`${byAddress.size} addresses of one API`)
    if (steps >= 3 && list.length >= steps * 0.6) signs.push(`${list.length} requests for ${steps} steps`)
  }
  const failed = list.filter((r) => r.status >= 400).length
  if (failed) signs.push(`${failed} answered 4xx or 5xx`)
  return { period, signs }
}

// The longest run of requests each started just after another ended, within what a busy page takes to
// send the next; the times are whole milliseconds, so one of them may be off
function chainOf(requests) {
  // What is asked over and over runs on a timer, and falls between the others by chance
  const times = new Map()
  for (const r of requests) times.set(r.address, (times.get(r.address) ?? 0) + 1)
  const sorted = requests.filter((r) => !r.local && times.get(r.address) < 4).sort((a, b) => a.start - b.start)
  // Of two as long, the one that waited least: a request sent by an answer follows it at once
  const better = (a, b) => a.list.length > b.list.length || (a.list.length === b.list.length && a.wait < b.wait)
  const best = sorted.map((r) => ({ list: [r], wait: 0 }))
  sorted.forEach((r, i) => {
    for (let j = 0; j < i; j++) {
      const wait = r.start - (sorted[j].start + sorted[j].ms)
      const longer = { list: [...best[j].list, r], wait: best[j].wait + wait }
      if (wait >= -1 && wait <= 100 && better(longer, best[i])) best[i] = longer
    }
  })
  const chain = best.reduce((a, b) => (better(b, a) ? b : a), { list: [], wait: 0 }).list
  // One API after itself is a burst, which its own sign says
  if (chain.length < 3 || new Set(chain.map((r) => r.name)).size < 2) return null
  return { apis: chain.map((r) => r.name), ms: chain.at(-1).start + chain.at(-1).ms - chain[0].start }
}

function summarize(g, steps) {
  const byName = new Map()
  for (const r of g.requests) byName.set(r.name, [...(byName.get(r.name) ?? []), r])
  const minutes = g.ms / 60_000
  const apis = [...byName]
    .sort(([a, x], [b, y]) => y.length - x.length || (a < b ? -1 : 1))
    .map(([name, list]) => {
      const sizes = list.map((r) => r.bytes).filter((b) => b !== null)
      const ms = list.map((r) => r.ms).filter((v) => v !== null)
      const timed = list.every((r) => r.start !== null)
      const { period, signs } = timed ? signsOf(list, g.moment, steps) : { period: null, signs: [] }
      return {
        name,
        requests: list.length,
        perMinute: g.moment === 'idle' && minutes ? round(list.length / minutes) : null,
        periodMs: period,
        kb: sizes.length ? round(median(sizes) / 1024, 2) : null,
        medianMs: median(ms),
        slowestMs: percentile(ms, 100),
        notFromServer: list.filter((r) => r.local).length,
        methods: [...new Set(list.map((r) => r.method).filter(Boolean))].sort(),
        signs,
      }
    })
  const timed = g.requests.every((r) => r.start !== null)
  return {
    page: g.page,
    moment: g.moment,
    seconds: round(g.ms / 1000),
    complete: g.reasons.length === 0,
    reasons: [...new Set(g.reasons)],
    includesLoad: Boolean(g.includesLoad),
    requests: g.requests.length,
    apis,
    chain: timed && g.moment !== 'idle' ? chainOf(g.requests) : null,
  }
}

// The browser tool's own request list, any format holding a method and an address on one line, turned
// into names before anything else is done with it: it holds the ids, parameter values and tokens of
// every address
function foldList(o) {
  if (!o.page) stop(2, '--fold needs --page')
  if (o.fold === '-' ? !o.out : o.out) stop(2, '--fold - writes to --out, and --fold <file> replaces that file')
  if (o.out && existsSync(o.out)) stop(2, `${o.out} exists and is not replaced`)
  const raw = text(o.fold === '-' ? 0 : o.fold)
  if (raw.trimStart().startsWith('{')) stop(2, `${o.fold}: already folded, or not a list with one request on a line`)
  const requests = []
  let lines = 0
  let other = 0
  for (const line of raw.split('\n')) {
    const m = line.match(/\b(GET|POST|PUT|PATCH|DELETE)\b\]?\s+(https?:\/\/[^\s"'<>]+)/)
    if (!m) {
      if (/https?:\/\//.test(line)) other++
      continue
    }
    lines++
    if (/\.(m?js|css|map|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|html?)$/i.test(new URL(m[2]).pathname)) continue
    requests.push([m[1], apiName(m[2], o.page, o.words)])
  }
  if (!lines && other) stop(1, 'no address in this list has its method in front of it, so it cannot be read; nothing was written')
  const page = apiName(o.page.split(/[?#]/)[0], o.page, o.words)
  // The tools seen keep the last 1000 requests
  const list = { kind: 'request-audit list', v: 1, naming: o.words.length ? 'words' : 'shape', page, cut: lines >= 1000, requests }
  const body = `${JSON.stringify(list)}\n`
  if (o.fold === '-') writeFileSync(o.out, body, { flag: 'wx', mode: 0o600 })
  else writeFileSync(o.fold, body)
  console.log(`${lines} requests in the list, ${requests.length} of them not a file, kept as names`)
}

function readList(file) {
  let v
  try {
    v = JSON.parse(text(file))
  } catch {}
  if (v?.kind !== 'request-audit list') stop(1, `${file}: a list as the tool gave it holds whole addresses; run --fold on it first`)
  return v
}

function readNetwork(files, pages) {
  const lists = files.map(readList)
  const naming = [...new Set(lists.map((l) => l.naming))]
  if (naming.length > 1) stop(1, 'the lists were folded with --words and without; fold them all the same way')
  const counts = new Map()
  for (const [method, name] of lists.flatMap((l) => l.requests)) {
    if (method === 'GET' && pages.has(name.split('?')[0])) continue
    const c = counts.get(name) ?? { name, requests: 0, methods: new Set() }
    c.requests++
    c.methods.add(method)
    counts.set(name, c)
  }
  return { counts, cut: lists.some((l) => l.cut), naming: naming[0], page: lists[0].page }
}

function readHar(file, o) {
  let log
  try {
    log = JSON.parse(text(file)).log
    if (!Array.isArray(log.entries)) throw new Error()
  } catch {
    stop(1, `${file}: not a HAR file`)
  }
  const doc = log.entries.find((e) => e._resourceType === 'document') ?? log.entries[0]
  const page = o.page ?? doc?.request.url
  if (!page) stop(1, `${file}: holds no request; give the page with --page to count it as empty`)
  const typed = log.entries.some((e) => e._resourceType)
  const isApi = (e) =>
    typed
      ? ['xhr', 'fetch', 'eventsource', 'ping'].includes(e._resourceType)
      : e.request.method !== 'GET' || /json|event-stream|graphql|protobuf/.test(e.response?.content?.mimeType ?? '')
  const addresses = new Map()
  const times = log.entries.map((e) => Date.parse(e.startedDateTime))
  const ends = log.entries.map((e, i) => times[i] + Math.max(0, e.time ?? 0))
  const requests = log.entries.filter(isApi).filter((e) => e.request.method !== 'OPTIONS').map((e) => {
    const { url, method } = e.request
    if (!addresses.has(url)) addresses.set(url, addresses.size + 1)
    const size = e.response?.content?.size
    return {
      name: apiName(url, page, o.words),
      address: String(addresses.get(url)),
      start: Date.parse(e.startedDateTime),
      ms: Math.round(e.time ?? 0),
      bytes: size >= 0 ? size : null,
      status: e.response?.status || null,
      local: Boolean(e._fromCache),
      method,
    }
  })
  const recorded = times.length ? ends.reduce((a, b) => Math.max(a, b)) - times.reduce((a, b) => Math.min(a, b)) : 0
  const pages = (log.pages ?? []).length
  const notes = []
  if (!typed) notes.push('the file does not say what kind each request is, so API requests were told by method and answer type')
  if (!o.seconds) notes.push('the length is from the first request to the last, since the recording time was not given')
  if (pages > 1) notes.push(`the file holds ${pages} page loads, counted together`)
  if (pages <= 1 && o.moment !== 'load') notes.push('a recording without "Preserve log" keeps the last page only, and the file does not say which it was')
  return { group: { page: apiName(page.split(/[?#]/)[0], page, o.words), moment: o.moment, ms: o.seconds ? o.seconds * 1000 : recorded, requests, reasons: [], snaps: [] }, notes }
}

function verdictOf(moments, controls, unread, checked) {
  if (moments.some((m) => m.requests > 0)) return 'active'
  if (unread || moments.some((m) => !m.complete)) return 'unknown: requests were lost, so an empty table proves nothing'
  if (!['load', 'idle'].every((k) => moments.some((m) => m.moment === k))) return 'unknown: load and idle were not both measured'
  if (controls === null) return 'quiet: whether the page has controls is not known'
  if (!checked) return "quiet as far as the page shows: the browser tool's list was not checked, and the page misses some requests"
  return controls ? `quiet, with ${controls} control(s): what an action calls is not measured` : 'quiet, and no control on the page'
}

// Expected in 30 s plus a fifth, rounded up, plus one: a read at each edge of the window
const limitOf = (periodMs, loops) => Math.ceil((30_000 / periodMs) * loops * 1.2) + 1

function markdown(r) {
  const cell = (v) => (v === null || v === undefined || v === '' ? 'not measured' : String(v))
  const out = [`Verdict: ${r.verdict}`, '']
  for (const m of r.moments) {
    const least = m.complete ? '' : 'at least '
    out.push(`### ${m.page}, ${m.moment}: ${least}${m.requests} API requests in ${m.seconds} s`, '')
    for (const why of m.reasons) out.push(`UNDERCOUNT: ${why}.`, '')
    if (m.includesLoad) out.push('The count starts when the page opened, so it holds the load as well.', '')
    if (m.apis.length) {
      out.push('| API | Method | Requests | Per minute | Every | KB, median | Median ms | Slowest ms | Not from the server | Signs |', '|---|---|---|---|---|---|---|---|---|---|')
      for (const a of m.apis)
        out.push(`| \`${a.name}\` | ${cell(a.methods.join(', '))} | ${least}${a.requests} | ${m.moment === 'idle' ? cell(a.perMinute) : '-'} | ${a.periodMs ? `${round(a.periodMs / 1000)} s` : '-'} | ${a.kb !== null && a.kb < 0.1 ? 'under 0.1' : cell(a.kb)} | ${cell(a.medianMs)} | ${cell(a.slowestMs)} | ${a.notFromServer} | ${a.signs.join('; ') || '-'} |`)
      out.push('')
    }
    if (m.chain) out.push(`One after another: ${m.chain.apis.map((n) => `\`${n}\``).join(' -> ')}, ${m.chain.ms} ms in all.`, '')
  }
  if (r.onlyInNetworkList.length) out.push(`Seen by the browser tool's list more often than by the page: ${r.onlyInNetworkList.map((n) => `${n.methods.join(', ')} \`${n.name}\` ${n.list} against ${n.page}`).join(', ')}. A worker, an open stream, an answer never read, or time between two reads; the moment is not known.`, '')
  if (r.losses.length) out.push('Not counted:', ...r.losses.map((l) => `- ${l}`), '')
  if (r.notes.length) out.push('Notes:', ...r.notes.map((l) => `- ${l}`), '')
  if (r.budget.length) out.push('Limits for a request budget test, in 30 s of idle:', ...r.budget.map((b) => `- \`${b.name}\` on ${b.page}: ${b.limit}`), '')
  return out.join('\n').trimEnd()
}

function compare([a, b]) {
  const load = (f) => {
    try {
      const v = JSON.parse(text(f))
      if (v.kind !== 'request-audit result') throw new Error()
      return v
    } catch {
      return stop(2, `${f}: not a result of request-table.mjs --out`)
    }
  }
  const before = load(a)
  const after = load(b)
  const differ = []
  const keys = new Set([...Object.keys(before.conditions), ...Object.keys(after.conditions)])
  for (const k of [...keys].sort()) if (before.conditions[k] !== after.conditions[k]) differ.push(`${k}: ${before.conditions[k] ?? 'not given'} before, ${after.conditions[k] ?? 'not given'} after`)
  const id = (m) => `${m.page}, ${m.moment}`
  const names = (r) => r.moments.map(id).sort().join(' | ')
  if (names(before) !== names(after)) differ.push(`moments: ${names(before)} before, ${names(after)} after`)
  for (const m of before.moments) {
    const n = after.moments.find((x) => id(x) === id(m))
    if (!n) continue
    if (Math.abs(m.seconds - n.seconds) > Math.max(m.seconds, n.seconds) * 0.1 && !m.moment.startsWith('action:')) differ.push(`${id(m)}: ${m.seconds} s before, ${n.seconds} s after`)
    for (const [side, x] of [['before', m], ['after', n]]) if (!x.complete) differ.push(`${id(m)}: the count ${side} is an undercount`)
  }
  if (differ.length) stop(1, ['not compared, the conditions differ:', ...differ.map((d) => `- ${d}`)].join('\n'))
  const out = []
  for (const m of before.moments) {
    const n = after.moments.find((x) => id(x) === id(m))
    out.push(`### ${id(m)}`, '', '| API | Before | After | |', '|---|---|---|---|')
    const scale = m.moment === 'idle' && n.seconds ? m.seconds / n.seconds : 1
    const all = [...new Set([...m.apis, ...n.apis].map((x) => x.name))]
    for (const name of all) {
      const x = m.apis.find((v) => v.name === name)?.requests ?? 0
      const y = n.apis.find((v) => v.name === name)?.requests ?? 0
      const d = y * scale - x
      out.push(`| \`${name}\` | ${x} | ${y} | ${Math.abs(d) <= Math.max(1, x * 0.2) + 1e-9 ? 'about the same' : d < 0 ? 'fewer' : 'more'} |`)
    }
    out.push('')
  }
  console.log(out.join('\n').trimEnd())
}

const o = parseArgs(process.argv.slice(2))
if (o.reportDir) {
  // Under the system's temporary directory, readable by the user alone
  const path = mkdtempSync(join(tmpdir(), 'request-audit-'))
  if (process.platform !== 'win32' && statSync(path).mode & 0o077) stop(2, 'the directory made is readable by others')
  console.log(JSON.stringify({ path }))
} else if (o.compare) compare(o.compare)
else if (o.fold) foldList(o)
else {
  if (o.out && existsSync(o.out)) stop(2, `${o.out} exists and is not replaced`)
  const notes = []
  let losses = []
  let groups
  let controls = null
  let unread = false
  let conditions
  let lists = []
  if (o.words.length && !o.har) stop(2, '--words is given to collect.mjs and --fold, where the names are made')
  if (o.har) {
    if (o.files.length || o.networks.length) stop(2, '--har is counted alone')
    if (!o.moment) stop(2, '--har needs --moment')
    const har = readHar(o.har, o)
    groups = [har.group]
    notes.push(...har.notes)
    conditions = { source: 'har', naming: o.words.length ? 'words' : 'shape' }
  } else if (o.files.length) {
    const reads = o.files.map(readSnapshot)
    const snaps = reads.filter((r) => !r.reinstall)
    if (!snaps.length) stop(1, 'the page was reloaded or left, and no read of it holds requests; send the full collector again')
    ;({ groups, losses, unread } = groupReads(reads))
    controls = Math.max(...snaps.map((s) => s.controls))
    const all = (k) => [...new Set(snaps.map((s) => String(s[k])))].sort().join(', ')
    conditions = { source: 'page', naming: all('naming'), browser: all('browser'), viewport: all('viewport'), visibility: all('visibility') }
    if (snaps.some((s) => s.visibility !== 'visible' || s.hidden)) notes.push('the page was hidden for some of the time, and a hidden page may ask less')
    for (const s of snaps) if (s.asked && s.to - s.from < s.asked * 1000) notes.push(`${s.page}, ${s.moment}: ${s.asked} s were asked for and the read was taken after ${round((s.to - s.from) / 1000)} s`)
    if (snaps.some((s) => s.frames)) notes.push('the page holds frames, whose own requests are not counted')
    if (snaps.some((s) => s.serviceWorker)) notes.push('a service worker answers for this page, and what it asks by itself is not counted')
    notes.push('not seen by the page: requests of a worker, an open stream, WebSocket messages, a request not yet answered, and one answered with no-store whose answer the page never reads')
    if (o.networks.length) {
      const net = readNetwork(o.networks, new Set(groups.map((g) => g.page)))
      if (net.naming !== conditions.naming) stop(1, `the reads were named by ${conditions.naming} and the list by ${net.naming}; fold the list with the --words given to collect.mjs`)
      if (net.cut) notes.push("the browser tool's list holds 1000 requests or more, so it may be cut")
      lists = [...net.counts.values()]
    }
  } else if (o.networks.length) {
    if (!o.moment || !o.seconds) stop(2, '--network alone needs --moment and --seconds')
    const pageName = readList(o.networks[0]).page
    const net = readNetwork(o.networks, new Set([pageName]))
    if (o.since) {
      const before = readNetwork([o.since], new Set([pageName]))
      if (before.naming !== net.naming) stop(1, 'the lists were folded with --words and without; fold them all the same way')
      for (const [name, b] of before.counts) {
        const c = net.counts.get(name)
        if (c) c.requests -= b.requests
        if (!c || c.requests < 0) stop(1, 'the list saved first holds requests the second does not: the page was reloaded between them, or the list was cut')
        if (!c.requests) net.counts.delete(name)
      }
    }
    const requests = [...net.counts.values()].flatMap((c) => Array.from({ length: c.requests }, () => ({ name: c.name, address: null, start: null, ms: null, bytes: null, status: null, local: false, method: [...c.methods].join(', ') })))
    groups = [{ page: pageName, moment: o.moment, ms: o.seconds * 1000, requests, reasons: net.cut ? ["the browser tool's list holds 1000 requests or more, so it may be cut"] : [], snaps: [] }]
    notes.push("counted from the browser tool's list: no time, size or period")
    conditions = { source: 'network list', naming: net.naming }
  } else stop(2, 'nothing to count: give the reads of collect.mjs, --har or --network')

  const all = groups.map((g) => summarize(g, o.steps[g.moment]))
  // Time between two moments is in no table, and still part of what the page was seen to ask
  const moments = all.filter((m) => m.moment !== 'between')
  const onlyInNetworkList = []
  for (const n of lists) {
    const seen = moments.flatMap((m) => m.apis).filter((a) => a.name === n.name)
    for (const a of seen) a.methods = [...n.methods].sort()
    const page = all.flatMap((m) => m.apis).filter((a) => a.name === n.name).reduce((t, a) => t + a.requests, 0)
    if (n.requests > page) onlyInNetworkList.push({ name: n.name, methods: [...n.methods].sort(), list: n.requests, page })
  }
  let verdict = verdictOf(all, controls, unread, o.networks.length > 0 || Boolean(o.har))
  if (verdict.startsWith('quiet') && onlyInNetworkList.length) verdict = "active: only the browser tool's list saw the requests"
  const budget = moments.filter((m) => m.moment === 'idle' && m.complete).flatMap((m) => m.apis.filter((a) => a.periodMs).map((a) => ({ page: m.page, name: a.name, limit: limitOf(a.periodMs, a.signs.includes('two loops') ? 2 : 1) })))
  const result = { kind: 'request-audit result', v: 1, conditions: { ...conditions, ...o.conditions }, verdict, moments, onlyInNetworkList, losses, notes, budget }
  if (o.out) writeFileSync(o.out, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx', mode: 0o600 })
  console.log(markdown(result))
}
