// Checks the scripts of atkx:request-audit without a browser: the collector runs against a stand-in
// for the page, with a resource list that stops at 250 entries as a browser's does. Run by
// tests/verify.sh; what only a browser can show is in trial.mjs.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { apiName } from '../../plugins/atkx/skills/request-audit/scripts/lib/api-name.mjs'
import { PLANTED } from './apps.mjs'

const scripts = fileURLToPath(new URL('../../plugins/atkx/skills/request-audit/scripts/', import.meta.url))
const here = fileURLToPath(new URL('./', import.meta.url))
const [TOKEN, ID, MAIL] = PLANTED
const PAGE = 'http://127.0.0.1:8080/'
const dir = mkdtempSync(join(tmpdir(), 'request-audit-check-'))
const node = (script, ...args) => spawnSync('node', [join(scripts, script), ...args], { encoding: 'utf8' })
let files = 0
const save = (value) => {
  const f = join(dir, `f${++files}.json`)
  writeFileSync(f, typeof value === 'string' ? value : JSON.stringify(value))
  return f
}
const count = (...args) => {
  const out = join(dir, `r${++files}.json`)
  const p = node('request-table.mjs', ...args, '--out', out)
  assert.equal(p.status, 0, p.stderr)
  return { ...JSON.parse(readFileSync(out, 'utf8')), text: p.stdout, file: out }
}

// A page: its list stops at 250 entries, and an observer that asks for the buffered ones is told once
// how many were dropped, unless the browser is one that does not say
function page({ url = PAGE, origin = 1_700_000_000_000, controls = 0, tells = true, scripts: own = 0 } = {}) {
  const p = { now: 0, list: [], dropped: 0, observer: null }
  p.ask = (path, at, { type = 'fetch', ms = 5, bytes = 100, status = 200, cached = false } = {}) => {
    const e = { name: new URL(path, url).href, initiatorType: type, startTime: at, duration: ms, transferSize: cached ? 0 : bytes + 300, decodedBodySize: bytes, responseStatus: status }
    p.now = Math.max(p.now, at + ms)
    if (p.list.length < 250) p.list.push(e)
    else p.dropped++
    p.observer?.pending.push(e)
  }
  class PerformanceObserver {
    constructor(callback) {
      Object.assign(this, { callback, pending: [] })
    }
    observe() {
      p.observer = this
      const buffered = [...p.list]
      if (buffered.length) queueMicrotask(() => this.callback({ getEntries: () => buffered }, this, tells ? { droppedEntriesCount: p.dropped } : undefined))
    }
    takeRecords() {
      return this.pending.splice(0)
    }
  }
  const context = vm.createContext({
    URL, setTimeout, queueMicrotask, PerformanceObserver, location: new URL(url), innerWidth: 1280, innerHeight: 720,
    navigator: { userAgent: 'Chrome/150.0' },
    performance: { timeOrigin: origin, now: () => p.now, getEntriesByType: () => p.list },
    document: { visibilityState: 'visible', addEventListener() {}, querySelectorAll: (q) => ({ length: q.startsWith('script') ? own : controls }) },
  })
  context.window = context
  context.frames = []
  p.read = async (...args) => {
    const js = node('collect.mjs', ...args)
    assert.equal(js.status, 0, js.stderr)
    return JSON.parse(JSON.stringify(await vm.runInContext(`(${js.stdout})()`, context)))
  }
  return p
}

try {
  // Names: no id, no value, no address; words decide when they are given
  for (const [url, words, want] of [
    [`/api/v1/orders/8841/items?page=2&token=${TOKEN}`, [], 'api/v1/orders/{id}/items?page&token'],
    [`/api/teams/${ID}`, [], 'api/teams/{id}'],
    [`/api/users/${encodeURIComponent(MAIL)}`, [], 'api/users/{id}'],
    ['/api/files/deadbeefcafe', [], 'api/files/{id}'],
    ['/api/t/QmYwAPJzv5CZsnA', [], 'api/t/{id}'],
    ['/trpc/post.getAll?batch=1', [], 'trpc/post.getAll?batch'],
    ['/api/tenants/acme/orders', [], 'api/tenants/acme/orders'],
    ['/api/tenants/acme/orders', ['api', 'tenants', 'orders'], 'api/tenants/{id}/orders'],
    ['https://api.example.com/v2/orders/9', [], '//api.example.com/v2/orders/{id}'],
    ['https://t-4471.example.com/v2/orders', [], '//{id}.example.com/v2/orders'],
    ['/', [], '/'],
  ]) assert.equal(apiName(url, PAGE, words), want)

  // The list full before the collector came: a short count that says so, on a browser that tells how
  // many it dropped and on one that does not
  for (const tells of [true, false]) {
    const p = page({ tells })
    for (let i = 0; i < 60; i++) p.ask(`/img/${i}.svg`, i, { type: 'img' })
    for (let i = 0; i < 340; i++) p.ask('/api/ticker', 100 + i * 100)
    const r = count(save(await p.read('--moment', 'idle')))
    assert.equal(r.moments[0].requests, 190)
    assert.equal(r.moments[0].complete, false)
    assert.match(r.text, tells ? /UNDERCOUNT: the browser had dropped 150 entries/ : /UNDERCOUNT: the browser list was already full/)
    assert.match(r.text, /at least 190/)
    assert.equal(r.budget.length, 0, 'a limit was drawn from an undercount')
  }

  // The collector there first: the list still stops at 250, the count does not
  const polling = async (origin, extra = 0) => {
    const p = page({ origin, controls: 1 })
    p.ask('/api/config', 10, { ms: 20 })
    p.ask('/api/teams', 32, { ms: 20 })
    p.ask(`/api/teams/${ID}`, 53, { ms: 20 })
    p.ask(`/api/me?token=${TOKEN}`, 12)
    p.ask(`/api/me?token=${TOKEN}`, 13)
    p.now = 2000
    const load = await p.read('--moment', 'load')
    for (let i = 0; i < 300 + extra; i++) p.ask('/api/ticker', 2000 + i * 100)
    for (let i = 0; i < 10; i++) {
      p.ask(`/api/users/${encodeURIComponent(MAIL)}/orders`, 2100 + i * 3000, { bytes: 100 + i })
      p.ask(`/api/users/${encodeURIComponent(MAIL)}/orders`, 2800 + i * 3000, { bytes: 200 + i })
    }
    p.now = 32_000
    return { p, load, idle: await p.read('--moment', 'idle', '--again') }
  }
  const one = await polling(1_700_000_000_000)
  assert.equal(one.p.list.length, 250)
  const reads = [save(one.load), save(one.idle)]
  const r = count(...reads, '--condition', 'data=sample')
  assert.equal(r.moments[1].requests, 320)
  assert.ok(r.moments.every((m) => m.complete))
  const api = (m, n) => r.moments[m].apis.find((a) => a.name === n)
  assert.deepEqual(api(1, 'api/ticker'), { name: 'api/ticker', requests: 300, perMinute: 600, periodMs: 100, kb: 0.1, medianMs: 5, slowestMs: 5, notFromServer: 0, methods: [], signs: ['repeats', 'same size each time'] })
  assert.deepEqual([api(1, 'api/users/{id}/orders').signs, api(1, 'api/users/{id}/orders').periodMs], [['two loops'], 3000])
  assert.deepEqual(api(0, 'api/me?token').signs, ['same address asked again 1x'])
  assert.deepEqual(r.moments[0].chain, { apis: ['api/config', 'api/teams', 'api/teams/{id}'], ms: 63 })
  assert.deepEqual(r.budget.map((b) => b.limit), [361, 25])

  // A read taken late ends where it was asked to, and what came after goes to the next one
  const late = page()
  for (let i = 0; i < 41; i++) late.ask('/api/stats', i * 1000)
  const cut = [await late.read('--moment', 'load', '--seconds', '5'), await late.read('--moment', 'idle', '--seconds', '30', '--again'), await late.read('--moment', 'action:next', '--again')]
  assert.deepEqual(cut.map((c) => [c.from, c.to, c.rows.length]), [[0, 5000, 5], [5000, 35_000, 30], [35_000, 40_005, 6]])
  assert.equal(count(...cut.map(save)).moments.reduce((a, m) => a + m.requests, 0), 41)

  const act = page()
  act.ask('/api/stats', 1000)
  const parts = [await act.read('--moment', 'load')]
  act.ask('/api/stats', 2000)
  parts.push(await act.read('--moment', 'between', '--again'))
  act.ask('/api/save', 3000)
  parts.push(await act.read('--moment', 'action:save', '--again'))
  const apart = count(...parts.map(save), '--network', save(`[GET] ${PAGE}api/stats => [200]\n[GET] ${PAGE}api/stats => [200]\n[GET] ${PAGE}api/save => [200]`), '--page', PAGE)
  assert.deepEqual([apart.moments.map((m) => [m.moment, m.requests]), apart.onlyInNetworkList], [[['load', 1], ['action:save', 1]], []])

  // A reload or a page left: never a page that seems to ask nothing
  const next = page({ origin: 1_700_000_040_000 })
  next.now = 3000
  const gone = await next.read('--moment', 'idle', '--again')
  assert.equal(gone.reinstall, true)
  const never = count(...reads, save(gone))
  assert.match(never.text, /the new page was never read/)
  const refused = node('request-table.mjs', save(gone))
  assert.equal(refused.status, 1, 'a page never read was counted as one that asks nothing')
  const back = count(...reads, save(gone), save(await next.read('--moment', 'idle')))
  assert.ok(back.moments.some((m) => !m.complete && /reloaded or left during this moment: 8 s/.test(m.reasons.join())))
  const pages = page({ url: `${PAGE}cart`, origin: 1_700_000_034_000 })
  pages.ask('/api/cart', 10)
  const two = count(...reads, save(await pages.read('--moment', 'load')))
  assert.deepEqual(two.moments.map((m) => [m.page, m.moment, m.complete]), [['/', 'load', true], ['/', 'idle', true], ['cart', 'load', true]])
  assert.match(two.losses.join(), /last read of \/ and the next page, cart: 2 s/)
  const missing = count(reads[1])
  assert.match(missing.text, /1 read\(s\) of this page before it are missing/)
  const wiped = page({ scripts: 3 })
  assert.match(count(save(await wiped.read('--moment', 'load'))).text, /UNDERCOUNT: the page had cleared its own list/)

  // Quiet: only once load, idle and the browser tool's list all say so
  const quiet = async (controls) => {
    const p = page({ controls })
    p.now = 2000
    const load = save(await p.read('--moment', 'load'))
    p.now = 32_000
    return [load, save(await p.read('--moment', 'idle', '--again'))]
  }
  const list = (...lines) => ['--network', save(lines.join('\n')), '--page', PAGE]
  const still = await quiet(0)
  assert.match(count(...still).verdict, /^quiet as far as the page shows/)
  assert.equal(count(...still, ...list(`1. [GET] ${PAGE} => [200] OK`, `2. [GET] ${PAGE}site.css => [200] OK`)).verdict, 'quiet, and no control on the page')
  assert.match(count(still[0], ...list('')).verdict, /^unknown: load and idle/)
  assert.match(count(...(await quiet(2)), ...list('')).verdict, /^quiet, with 2 control/)
  const worker = count(...still, ...list(`reqid=4 GET ${PAGE}api/sync?token=${TOKEN} [success - 200]`, `reqid=5 POST ${PAGE}api/log/${ID} [success - 204]`))
  assert.match(worker.verdict, /^active: only the browser tool's list/)
  assert.deepEqual(worker.onlyInNetworkList.map((n) => [n.methods.join(), n.name]), [['GET', 'api/sync?token'], ['POST', 'api/log/{id}']])
  assert.equal(count('--network', save(`[GET] ${PAGE}api/a => [200]\n`.repeat(1000)), '--page', PAGE, '--moment', 'idle', '--seconds', '30').moments[0].complete, false)

  const first = `[GET] ${PAGE}api/a => [200]\n[GET] ${PAGE}api/b => [200]\n`
  const window = ['--moment', 'idle', '--seconds', '30', '--page', PAGE]
  assert.deepEqual(count('--since', save(first), '--network', save(`${first}[GET] ${PAGE}api/a => [200]\n`), ...window).moments[0].apis.map((a) => [a.name, a.requests]), [['api/a', 1]])
  assert.equal(node('request-table.mjs', '--since', save(first), '--network', save(`[GET] ${PAGE}api/a => [200]\n`), ...window).status, 1)

  // A HAR file: its cookies, headers and bodies stay where they are
  const har = count('--har', join(here, 'sample.har'), '--moment', 'idle', '--seconds', '30')
  assert.deepEqual(har.moments[0].apis.map((a) => [a.name, a.methods.join(), a.requests, a.periodMs]), [['api/stats?token', 'GET', 3, 10_000], ['api/orders/{id}', 'POST', 1, null]])
  assert.doesNotMatch(har.text, /planted/)

  // Two measurements: compared under one set of conditions, refused otherwise
  const again = await polling(1_700_000_900_000, 1)
  const before = r.file
  const after = [save(again.load), save(again.idle)]
  const same = node('request-table.mjs', '--compare', before, count(...after, '--condition', 'data=sample').file)
  assert.equal(same.status, 0, same.stderr)
  assert.doesNotMatch(same.stdout, /\| (fewer|more) \|/)
  const differ = node('request-table.mjs', '--compare', before, count(...after, '--condition', 'data=empty').file)
  assert.equal(differ.status, 1)
  assert.match(differ.stderr, /data: sample before, empty after/)
  assert.match(node('request-table.mjs', '--compare', before, never.file).stderr, /conditions differ/)

  // A read changed after the page gave it, a result already there, and arguments that mean nothing
  assert.equal(node('request-table.mjs', save({ ...one.idle, to: one.idle.to + 1 })).status, 1)
  assert.equal(count(save(`### Result\n${JSON.stringify(one.load)}\n### Done`)).moments[0].requests, 5)
  assert.equal(node('request-table.mjs', reads[0], '--out', before).status, 2)
  for (const args of [['--moment', 'Idle'], ['--moment', 'action:a b'], ['--moment', 'idle', '--seconds', 'x'], ['--bogus'], []]) assert.equal(node('collect.mjs', ...args).status, 2)
  for (const args of [['--bogus'], [], ['--har', join(here, 'sample.har')], ['--compare', reads[0], reads[1]], ['--out']]) assert.equal(node('request-table.mjs', ...args).status, 2)

  const made = JSON.parse(node('request-table.mjs', '--report-dir').stdout).path
  const mode = statSync(made).mode & 0o777
  rmSync(made, { recursive: true })
  assert.ok(process.platform === 'win32' || mode === 0o700)

  // Nothing planted in an address is in any read or result, the lists handed in left aside
  for (let i = 1; i <= files; i++)
    for (const k of ['f', 'r']) {
      let t
      try {
        t = readFileSync(join(dir, `${k}${i}.json`), 'utf8')
      } catch {
        continue
      }
      if (k === 'f' && !t.includes('"v":1')) continue
      for (const v of PLANTED) assert.ok(!t.includes(v) && !t.includes(encodeURIComponent(v)), `a planted value reached ${k}${i}.json`)
    }
  console.log('OK request-audit scripts: names, a full list, reloads, quiet pages, HAR, comparison')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
