// Runs the scripts of atkx:request-audit against the sample apps in a real browser and holds every
// count to the server's log. By hand only, since it needs a Chromium: tests/verify.sh does not run it.
//
//   node tests/request-audit-fixtures/trial.mjs <path to a Chrome or Chromium> [seconds of idle, 30]
//
// It starts its own headless browser on a temporary profile, stops it by its own process and removes
// the profile, also on failure.
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { apiName } from '../../plugins/atkx/skills/request-audit/scripts/lib/api-name.mjs'
import { PLANTED, start } from './apps.mjs'

const [bin, idle = '30'] = process.argv.slice(2)
if (!bin) {
  console.error('usage: node trial.mjs <browser> [seconds]')
  process.exit(2)
}
const scripts = fileURLToPath(new URL('../../plugins/atkx/skills/request-audit/scripts/', import.meta.url))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const dir = mkdtempSync(join(tmpdir(), 'request-audit-trial-'))
const failures = []
let count = 0
const check = (ok, what) => {
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${what}`)
  if (!ok) failures.push(what)
}
const written = []

async function browser() {
  const child = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, `profile-${++count}`)}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const ws = await new Promise((done, fail) => {
    let t = ''
    child.stderr.on('data', (d) => {
      t += d
      const m = t.match(/ws:\/\/\S+/)
      if (m) done(m[0])
    })
    child.on('exit', () => fail(new Error('the browser stopped')))
    child.on('error', fail)
  })
  const base = `http://${new URL(ws).host}/json`
  const open = async () => {
    const t = await (await fetch(`${base}/new?about:blank`, { method: 'PUT' })).json()
    const socket = new WebSocket(t.webSocketDebuggerUrl)
    await new Promise((r) => (socket.onopen = r))
    let id = 0
    const waiting = new Map()
    // Stands in for the browser tool's request list, in the form one of them prints
    const list = []
    socket.onmessage = (e) => {
      const m = JSON.parse(e.data)
      if (m.method === 'Network.requestWillBeSent') list.push(`[${m.params.request.method}] ${m.params.request.url} => [200] OK`)
      waiting.get(m.id)?.(m)
    }
    const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), socket.send(JSON.stringify({ id, method, params }))))
    await send('Network.enable')
    return {
      list: (page) => {
        const file = join(dir, `list-${++count}.txt`)
        writeFileSync(file, list.join('\n'))
        const p = spawnSync('node', [join(scripts, 'request-table.mjs'), '--fold', file, '--page', page], { encoding: 'utf8' })
        if (p.status) throw new Error(p.stderr)
        written.push(file)
        return file
      },
      go: (url) => send('Page.navigate', { url }),
      run: async (expression) => {
        const m = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
        if (m.result?.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails))
        return m.result.result.value
      },
      close: async () => {
        await fetch(`${base}/close/${t.id}`)
        socket.close()
      },
    }
  }
  return { open, stop: () => new Promise((r) => (child.on('exit', r), child.kill('SIGTERM'))) }
}

async function read(tab, moment, again = false, seconds = 0) {
  const js = execFileSync('node', [join(scripts, 'collect.mjs'), '--moment', moment, '--seconds', String(seconds), ...(again ? ['--again'] : [])], { encoding: 'utf8' })
  const file = join(dir, `read-${++count}.json`)
  const value = await tab.run(`(${js})()`)
  writeFileSync(file, JSON.stringify(value))
  written.push(file)
  return { file, value }
}
function table(files, ...options) {
  const out = join(dir, `result-${++count}.json`)
  const p = spawnSync('node', [join(scripts, 'request-table.mjs'), ...files, '--out', out, ...options], { encoding: 'utf8' })
  if (p.status !== 0) throw new Error(p.stderr)
  writeFileSync(`${out}.md`, p.stdout)
  written.push(out, `${out}.md`)
  return { ...JSON.parse(readFileSync(out, 'utf8')), file: out, text: p.stdout }
}
// The server's own count between two reads, a request at the edge falling on either side
function onServer(app, from, to, skip = []) {
  const counts = {}
  for (const e of app.log) {
    if (!e.path.startsWith('/api/') || e.at < from || e.at > to || skip.includes(e.path)) continue
    const n = apiName(e.path, app.url)
    counts[n] = (counts[n] ?? 0) + 1
  }
  return counts
}
// The page counts a request when its answer ends and the server when it arrives, so at a window's
// edges the ticker, ten a second, may differ by two and the others by one
function hold(moment, server, label) {
  const bare = (n) => n.split('?')[0]
  const page = Object.fromEntries(moment.apis.map((a) => [bare(a.name), a.requests]))
  for (const n of [...new Set([...Object.keys(page), ...Object.keys(server)])].sort())
    check(Math.abs((page[n] ?? 0) - (server[n] ?? 0)) <= (n === 'api/ticker' ? 2 : 1), `${label}: ${n} counted ${page[n] ?? 0}, server ${server[n] ?? 0}`)
}

// One browser per app: a second tab of one browser would hide the first, and a hidden page asks less.
// All are up before the first page is opened, so none starts while another is measured
const browsers = []
const tabs = []
const open = async () => tabs.shift()
const apps = []
const app = async (name) => {
  const a = await start(name)
  apps.push(a)
  return a
}

async function polling(turn) {
  const board = await app('polling')
  const tab = await open()
  await tab.go(board.url)
  // Read later than the window asked for, as an agent does
  await sleep(4000)
  const load = await read(tab, 'load', false, 3)
  await sleep(Number(idle) * 1000)
  const still = await read(tab, 'idle', true, Number(idle))
  const entries = await tab.run("performance.getEntriesByType('resource').length")
  const r = table([load.file, still.file], '--condition', 'app=polling', '--network', tab.list(board.url))
  const { doc } = still.value
  const all = load.value.rows.length + load.value.otherFiles + still.value.rows.length + still.value.otherFiles
  check(still.value.to - still.value.from === Number(idle) * 1000, `polling ${turn}: the idle window is ${idle} s to the millisecond`)
  check(all > 250 && entries === 250, `polling ${turn}: ${all} entries received while the browser's list stopped at ${entries}`)
  const at = (m) => r.moments.find((x) => x.moment === m)
  check(at('load').complete && at('idle').complete, `polling ${turn}: both moments are complete`)
  hold(at('load'), onServer(board, doc, doc + load.value.to, ['/api/worker-sync']), `polling ${turn}, load`)
  hold(at('idle'), onServer(board, doc + still.value.from, doc + still.value.to, ['/api/worker-sync']), `polling ${turn}, idle`)
  const signs = (m, n) => at(m).apis.find((a) => a.name.startsWith(n))?.signs.join('; ') ?? ''
  check(signs('idle', 'api/users/{id}/orders').includes('two loops'), `polling ${turn}: two loops on the orders`)
  check(signs('idle', 'api/stats').includes('same size'), `polling ${turn}: the stats never change size`)
  check(signs('load', 'api/me').includes('again 1x'), `polling ${turn}: api/me asked twice on load`)
  // Shown, not held: a busy page puts more time between two calls than the sign allows, and api/me can
  // end in the same millisecond as api/config. check.mjs holds the sign on fixed times
  console.log(`     polling ${turn}: the chain on load, ${at('load').chain?.apis.join(' -> ') ?? 'not seen'}`)

  if (turn === 1) {
    // The collector arrives after the list is full: the count is short, and says so
    await tab.run('window.__requestAudit.observer.disconnect(), delete window.__requestAudit, 1')
    const late = await read(tab, 'idle')
    const l = table([late.file]).moments[0]
    const server = Object.values(onServer(board, doc, doc + late.value.to, ['/api/worker-sync'])).reduce((a, n) => a + n, 0)
    check(!l.complete && late.value.dropped > 0 && l.requests < server, `late start: counted ${l.requests} of the server's ${server}, ${late.value.dropped} dropped, marked an undercount`)
    check(Math.abs(l.requests + late.value.otherFiles + late.value.dropped - (server + 61)) <= 3, 'late start: counted and dropped together are what the server sent, its 60 images and the worker script')
    // The page is loaded again during a moment
    await tab.go(board.url)
    await sleep(1500)
    const gone = await read(tab, 'idle', true)
    check(gone.value.reinstall === true, 'reload: the short form says the collector is gone')
    const lost = table([load.file, still.file, gone.file])
    check(lost.verdict === 'active' && lost.losses.some((x) => x.includes('never read')), 'reload: the page never read is named as not counted')
    const back = await read(tab, 'idle')
    const m = table([load.file, still.file, gone.file, back.file])
    check(m.moments.some((x) => !x.complete && x.reasons.some((w) => w.includes('reloaded or left'))), 'reload: the moment is marked an undercount')
  }
  await tab.close()
  return r
}

async function action() {
  const shop = await app('action')
  const tab = await open()
  await tab.go(shop.url)
  await sleep(1500)
  const files = [(await read(tab, 'load')).file]
  await sleep(5000)
  files.push((await read(tab, 'idle', true)).file)
  check(table(files).verdict.startsWith('quiet as far as the page shows'), 'action: before use and without the list, quiet is not concluded')
  const quiet = table(files, '--network', tab.list(shop.url))
  check(quiet.verdict.startsWith('quiet, with 2 control'), `action: before use, "${quiet.verdict}"`)
  for (const text of ['s', 'sh', 'sho', 'shoe', 'shoes']) {
    await tab.run(`q.value = '${text}', q.dispatchEvent(new Event('input')), 1`)
    await sleep(80)
  }
  await sleep(500)
  files.push((await read(tab, 'action:search', true)).file)
  await tab.run('add.click(), 1')
  await sleep(500)
  files.push((await read(tab, 'action:add-to-cart', true)).file)
  await tab.run('next.click(), 1')
  await sleep(1200)
  files.push((await read(tab, 'load')).file)
  const used = table(files, '--steps', 'action:search=5', '--network', tab.list(shop.url))
  const page = used.moments.reduce((a, m) => a + m.requests, 0)
  const unseen = used.onlyInNetworkList.reduce((a, n) => a + n.list - n.page, 0)
  const received = shop.log.filter((e) => e.path.startsWith('/api/')).length
  check(page + unseen === received && received === 14, `action: the page counted ${page}, the list added ${unseen}, server ${received}`)
  const add = used.moments.find((m) => m.moment === 'action:add-to-cart')
  check(add.requests === 2 && used.onlyInNetworkList.some((n) => n.name === 'api/cart/{id}' && n.methods.includes('POST') && n.page === 0), 'action: the POST whose answer the page never reads came from the list')
  check(used.moments.find((m) => m.moment === 'action:search').apis[0].signs.includes('5 requests for 5 steps'), 'action: one request per key typed')
  check(used.moments.find((m) => m.page === 'cart').apis[0].signs.includes('6 addresses of one API'), 'action: one request per product on the second page')
  check(used.losses.length === 1, `action: the time between the pages is named: ${used.losses[0]}`)
  await tab.close()
  return used
}

async function plain() {
  const about = await app('static')
  const tab = await open()
  await tab.go(about.url)
  await sleep(1500)
  const first = await read(tab, 'load')
  await sleep(5000)
  const nothing = table([first.file, (await read(tab, 'idle', true)).file], '--network', tab.list(about.url))
  const received = about.log.filter((e) => e.path.startsWith('/api/')).length
  check(nothing.verdict === 'quiet, and no control on the page' && received === 0, `static: "${nothing.verdict}", server ${received}`)
  await tab.close()
}

try {
  for (let i = 0; i < 4; i++) browsers.push(await browser())
  for (const b of browsers) tabs.push(await b.open())
  await sleep(1500)
  const [one, two, used] = await Promise.all([polling(1), polling(2), action(), plain()])
  const same = spawnSync('node', [join(scripts, 'request-table.mjs'), '--compare', one.file, two.file], { encoding: 'utf8' })
  check(same.status === 0 && !/\| (fewer|more) \|/.test(same.stdout), 'polling: two runs agree within one request or a fifth')
  const all = written.map((f) => readFileSync(f, 'utf8')).join('\n')
  check(!PLANTED.some((p) => all.includes(p) || all.includes(encodeURIComponent(p))), `no planted token, id or address in the ${written.length} files written`)
  console.log(`\n${one.text}\n\n${same.stdout}${same.stderr}\n${used.text}\n`)
} finally {
  for (const b of browsers) await b.stop()
  for (const a of apps) await a.stop()
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
}
console.log(failures.length ? `${failures.length} failed` : 'all held')
process.exitCode = failures.length ? 1 : 0
