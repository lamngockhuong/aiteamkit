// Three sample web apps for atkx:request-audit, on 127.0.0.1 alone, each with the faults its page is
// written to have, and a log of what the server really received:
//
//   polling   asks all the time: two loops on one API, an answer that never changes, a ticker fast
//             enough to pass the browser's 250 entries, a duplicate and a chain on load, a worker
//   action    asks nothing until used: a request per key typed, three for one press, one of them a write
//             whose answer the page never reads, a second page with a request per product
//   static    asks nothing, and has nothing to press
//
//   node apps.mjs <polling|action|static>     prints the address; stop it with Ctrl+C
import http from 'node:http'
import { fileURLToPath } from 'node:url'

// Planted in addresses, and never to appear in anything the skill writes
export const PLANTED = ['zz-planted-token-91', '7f3a9c1e-52b0-4d1a-9a77-0c5d2e8b6f10', 'an.nguyen@example.com']
const [TOKEN, ID, MAIL] = PLANTED

const get = (u) => `fetch('${u}').then(r => r.text())`
const PAGES = {
  polling: {
    '/': `<title>Board</title><h1>Orders</h1><button>Refresh</button>
${Array.from({ length: 60 }, (_, i) => `<img src="/img/${i}.svg" alt="" width="8">`).join('')}
<script>
${get(`/api/me?token=${TOKEN}`)}; ${get(`/api/me?token=${TOKEN}`)}
${get('/api/config')}.then(() => ${get('/api/teams')}).then(() => ${get(`/api/teams/${ID}/members`)})
const orders = () => ${get(`/api/users/${encodeURIComponent(MAIL)}/orders?token=${TOKEN}`)}
setTimeout(() => setInterval(orders, 3000), 300)
setTimeout(() => setInterval(orders, 3000), 1000)
setInterval(() => ${get('/api/stats')}, 2000)
setInterval(() => ${get('/api/ticker')}, 100)
new Worker('/worker.js')
</script>`,
  },
  action: {
    '/': `<title>Shop</title><h1>Shop</h1><input id="q" aria-label="Search"><button id="add">Add to cart</button> <a id="next" href="/cart">Cart</a>
<script>
q.oninput = () => fetch('/api/search?q=' + encodeURIComponent(q.value)).then(r => r.text())
add.onclick = () => { fetch('/api/cart/${ID}', { method: 'POST' }); for (const u of ['/api/cart', '/api/prices']) fetch(u).then(r => r.text()) }
</script>`,
    '/cart': `<title>Cart</title><h1>Cart</h1><button>Pay</button>
<script>for (const id of [11, 12, 13, 14, 15, 16]) fetch('/api/products/' + id).then(r => r.text())</script>`,
  },
  static: {
    '/': '<title>About</title><link rel="stylesheet" href="/site.css"><h1>About us</h1><p>Text.</p><a href="/">Home</a><img src="/img/1.svg" alt="">',
  },
}

export async function start(app) {
  const log = []
  let n = 0
  const server = http.createServer((q, r) => {
    const { pathname } = new URL(q.url, 'http://127.0.0.1')
    log.push({ at: Date.now(), method: q.method, path: pathname })
    const send = (type, body) => r.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(body)
    if (PAGES[app][pathname]) send('text/html; charset=utf-8', `<!doctype html><meta charset="utf-8">${PAGES[app][pathname]}`)
    else if (pathname === '/worker.js') send('text/javascript', "setInterval(() => fetch('/api/worker-sync'), 5000)")
    else if (pathname.endsWith('.svg')) send('image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg"/>')
    else if (pathname === '/site.css') send('text/css', 'body{margin:2rem}')
    else if (pathname === '/api/stats') send('application/json', JSON.stringify({ open: 12, closed: 40 }))
    else if (pathname.startsWith('/api/')) setTimeout(() => send('application/json', JSON.stringify({ n: ++n, items: 'x'.repeat(n % 7) })), 5)
    else r.writeHead(404).end()
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const stop = () => new Promise((done) => (server.close(done), server.closeAllConnections()))
  return { url: `http://127.0.0.1:${server.address().port}/`, log, stop }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!PAGES[process.argv[2]]) {
    console.error('usage: node apps.mjs <polling|action|static>')
    process.exit(2)
  }
  const { url, log, stop } = await start(process.argv[2])
  console.log(url)
  const end = async () => {
    // What the server received, per method and path, to hold a report against
    const counts = {}
    for (const e of log) if (e.path.startsWith('/api/')) counts[`${e.method} ${e.path}`] = (counts[`${e.method} ${e.path}`] ?? 0) + 1
    console.log(JSON.stringify({ counts, log: log.filter((e) => e.path.startsWith('/api/')) }))
    await stop()
    process.exit(0)
  }
  process.on('SIGINT', end)
  process.on('SIGTERM', end)
}
