#!/usr/bin/env node
// Prints the JavaScript the browser automation evaluates in the measured page. It starts nothing and
// opens no address.
//
//   node collect.mjs --moment <load|idle|between|action:<name>> [--seconds <n>] [--words a,b,c] [--again]
//
// Each evaluation is one read: the requests that finished since the read before it, named inside the
// page, so no URL, id or parameter value leaves it. --seconds ends the read that long after the one
// before it, however late it is taken, so two runs hold the same window; what came later goes to the
// next read. A read of between holds what no moment is asked about, so that the next one starts clean.
// --again prints a short form for a page that already holds the collector; when the page was reloaded or left it answers { reinstall: true }, and
// the full form has to be sent again.
//
// Where the numbers come from, and what guards them:
// - The page's resource timing list holds 250 entries by default, files and images included, and
//   says nothing once it is full. A PerformanceObserver keeps receiving entries after that, so the
//   collector counts from one, and reports how many the list had already dropped before it came.
// - The list dies with the document. Every read carries its document's start time and a number, so
//   request-table.mjs sees a reload, a page left, or a read that is missing.
import { fileURLToPath } from 'node:url'
import { apiName } from './lib/api-name.mjs'

// Runs in the page; uses nothing outside itself and its arguments
export async function pageCollector(name, words, moment, seconds) {
  let s = window.__requestAudit
  if (!s) {
    const listed = performance.getEntriesByType('resource').length
    s = { seq: 0, from: 0, fresh: [], other: 0, keys: new Map(), dropped: 0, hidden: 0, droppedKnown: false }
    // The list was already full, on a browser that does not say how many it dropped
    s.full = listed >= 250
    // The page loaded files of its own, yet its list is empty: something cleared it
    s.cleared = listed === 0 && document.querySelectorAll('script[src^="http"],script[src^="/"],link[rel=stylesheet][href]').length > 0
    s.add = (e) => {
      if (!['fetch', 'xmlhttprequest', 'beacon'].includes(e.initiatorType)) return void s.other++
      if (!s.keys.has(e.name)) s.keys.set(e.name, s.keys.size + 1)
      const cross = new URL(e.name).origin !== location.origin
      const hiddenSize = cross && !e.transferSize && !e.decodedBodySize
      s.fresh.push([
        name(e.name, location.href, words),
        s.keys.get(e.name),
        Math.round(e.startTime),
        Math.round(e.duration),
        hiddenSize ? null : e.decodedBodySize,
        e.responseStatus ?? null,
        !cross && !e.transferSize && e.decodedBodySize > 0 ? 1 : 0,
      ])
    }
    const first = new Promise((done) => {
      s.observer = new PerformanceObserver((list, _, options) => {
        if (typeof options?.droppedEntriesCount === 'number') {
          s.dropped += options.droppedEntriesCount
          s.droppedKnown = true
        }
        list.getEntries().forEach(s.add)
        done()
      })
      s.observer.observe({ type: 'resource', buffered: true })
    })
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && s.hidden++)
    if (listed) await Promise.race([first, new Promise((r) => setTimeout(r, 2000))])
    s.read = (m, length) => {
      s.observer.takeRecords().forEach(s.add)
      const now = Math.round(performance.now())
      const to = length ? Math.min(now, s.from + length * 1000) : now
      const inside = s.fresh.filter((r) => r[2] + r[3] <= to)
      const names = [...new Set(inside.map((r) => r[0]))].sort()
      const read = {
        v: 1,
        doc: Math.round(performance.timeOrigin),
        seq: ++s.seq,
        moment: m,
        page: name(location.href.split(/[?#]/)[0], location.href, words),
        from: s.from,
        to,
        asked: length || null,
        naming: words.length ? 'words' : 'shape',
        names,
        // [name, address number, start ms, duration ms, bytes or null, status, 1 when not from the server]
        rows: inside.map((r) => [names.indexOf(r[0]), ...r.slice(1)]),
        otherFiles: s.other,
        dropped: s.dropped,
        full: s.full && !s.droppedKnown,
        cleared: s.cleared,
        controls: document.querySelectorAll('input:not([type=hidden]),select,textarea,button,[role=button],[contenteditable]').length,
        frames: window.frames.length,
        serviceWorker: Boolean(navigator.serviceWorker?.controller),
        visibility: document.visibilityState,
        hidden: s.hidden,
        viewport: `${innerWidth}x${innerHeight}`,
        browser: (navigator.userAgent.match(/(Firefox|Edg|Chrome|Version)\/\d+/) || ['unknown'])[0],
      }
      s.fresh = s.fresh.filter((r) => r[2] + r[3] > to)
      s.other = 0
      s.hidden = 0
      s.from = to
      // A copy retyped by hand with one figure changed no longer adds up
      let h = 2166136261
      for (const c of JSON.stringify(read)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0
      return { ...read, sum: h }
    }
    window.__requestAudit = s
  }
  return s.read(moment, seconds)
}

export function source(moment, words = [], seconds = 0) {
  return `async () => (${pageCollector})(${apiName}, ${JSON.stringify(words)}, ${JSON.stringify(moment)}, ${seconds})`
}

export function again(moment, seconds = 0) {
  const m = JSON.stringify(moment)
  return `() => window.__requestAudit ? window.__requestAudit.read(${m}, ${seconds}) : ({ v: 1, reinstall: true, moment: ${m}, doc: Math.round(performance.timeOrigin) })`
}

export const MOMENT = /^(load|idle|between|action:[a-z0-9-]{1,40})$/

if (process.argv[1] && fileURLToPath(import.meta.url) === (await import('node:fs')).realpathSync(process.argv[1])) {
  const args = process.argv.slice(2)
  const refuse = (m) => {
    console.error(m)
    process.exit(2)
  }
  let moment
  let words = []
  let short = false
  let seconds = 0
  while (args.length) {
    const a = args.shift()
    if (a === '--again') short = true
    else if (a === '--moment') moment = args.shift()
    else if (a === '--seconds') seconds = Number(args.shift())
    else if (a === '--words') words = (args.shift() ?? '').split(',').map((w) => w.trim()).filter(Boolean)
    else refuse(`unknown argument: ${a}`)
  }
  if (!MOMENT.test(moment ?? '')) refuse('--moment takes load, idle, between, or action:<name> in lower case, digits and hyphens')
  if (!(seconds >= 0 && seconds <= 3600)) refuse('--seconds takes a number up to 3600')
  console.log(short ? again(moment, seconds) : source(moment, words, seconds))
}
