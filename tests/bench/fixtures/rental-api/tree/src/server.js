import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createBooking, pickupsOn } from './bookings.js';
import { listTools } from './catalog.js';
import { bookingOf, customerOf } from './store.js';

const ok = (body, status = 200) => ({ status, body });
const missing = { status: 404, body: { error: 'not found' } };

function readJson(text) {
  let body = null;
  try { body = JSON.parse(text); } catch { /* answered below */ }
  if (body === null || typeof body !== 'object') throw new RangeError('the body must be a JSON object');
  return body;
}

function route(method, url, text) {
  const { pathname, searchParams } = new URL(url, 'http://shop');
  if (method === 'GET' && pathname === '/tools') return ok(listTools());
  if (method === 'POST' && pathname === '/bookings') return ok(createBooking(readJson(text)), 201);
  if (method === 'GET' && pathname === '/pickups') return ok(pickupsOn(searchParams.get('day')));
  const one = /^\/bookings\/(\d+)$/.exec(pathname);
  if (method === 'GET' && one) {
    const booking = bookingOf(one[1]);
    if (!booking) return missing;
    const { name, phone } = customerOf(booking.customerId);
    return ok({ ...booking, customer: { name, phone } });
  }
  return missing;
}

// Answers one request. What the caller got wrong is a RangeError, answered 422 with its message.
export function handle(method, url, text = '') {
  try {
    return route(method, url, text);
  } catch (e) {
    if (e instanceof RangeError) return { status: 422, body: { error: e.message } };
    throw e;
  }
}

const MAX_BODY = 100_000;

export const server = createServer((req, res) => {
  const answer = ({ status, body }) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  let text = '';
  req.on('data', (chunk) => { if (text.length <= MAX_BODY) text += chunk; });
  req.on('end', () => {
    if (text.length > MAX_BODY) return answer({ status: 413, body: { error: 'the body is too large' } });
    try { answer(handle(req.method, req.url, text)); } catch (e) {
      console.error(e);
      answer({ status: 500, body: { error: 'something went wrong' } });
    }
  });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(Number(process.env.PORT) || 3100);
}
