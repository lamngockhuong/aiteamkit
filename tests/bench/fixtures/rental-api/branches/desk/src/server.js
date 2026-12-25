import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { calendarFor, firstFree } from './availability.js';
import { bookkeepingFile } from './bookkeeping.js';
import { bookingsPage, createBooking, pickupsOn } from './bookings.js';
import { cancelBooking } from './cancellations.js';
import { listTools } from './catalog.js';
import { depositFor, leftToPay } from './deposits.js';
import { extendBooking } from './extensions.js';
import { handOver, stillOut, takeBack } from './handovers.js';
import { addNote } from './notes.js';
import { receiptFor } from './receipts.js';
import { statementFor } from './statements.js';
import { bookingOf, customerOf, listBookings } from './store.js';

const ok = (body, status = 200) => ({ status, body });
const missing = { status: 404, body: { error: 'not found' } };

function readJson(text) {
  let body = null;
  try { body = JSON.parse(text); } catch { /* answered below */ }
  if (body === null || typeof body !== 'object') throw new RangeError('the body must be a JSON object');
  return body;
}

const found = (body, status) => (body ? ok(body, status) : missing);

function book(text) {
  const booking = createBooking(readJson(text));
  return ok({ ...booking, deposit: depositFor(booking) }, 201);
}

function openBooking(id) {
  const booking = bookingOf(id);
  if (!booking) return missing;
  const { name, phone } = customerOf(booking.customerId);
  return ok({ ...booking, deposit: depositFor(booking), leftToPay: leftToPay(booking), customer: { name, phone } });
}

// Each route: the method, the path, and what answers it from the path's parts, the query and the body.
const ROUTES = [
  ['GET', /^\/tools$/, () => ok(listTools())],
  ['GET', /^\/tools\/([\w-]+)\/calendar$/, ([tool], query) => ok(calendarFor(tool, query.get('from')))],
  ['GET', /^\/tools\/([\w-]+)\/first-free$/, ([tool], query) => ok({ day: firstFree(tool, query.get('from'), Number(query.get('days') ?? 1)) })],
  ['GET', /^\/bookings$/, (_, query) => ok(bookingsPage(Number(query.get('page') ?? 1)))],
  ['POST', /^\/bookings$/, (_, query, text) => book(text)],
  ['GET', /^\/bookings\/(\d+)$/, ([id]) => openBooking(id)],
  ['POST', /^\/bookings\/(\d+)\/cancel$/, ([id], query, text) => found(cancelBooking(id, readJson(text).day))],
  ['POST', /^\/bookings\/(\d+)\/extend$/, ([id], query, text) => found(extendBooking(id, readJson(text).to))],
  ['POST', /^\/bookings\/(\d+)\/hand-over$/, ([id], query, text) => found(handOver(id, readJson(text).day))],
  ['POST', /^\/bookings\/(\d+)\/take-back$/, ([id], query, text) => found(takeBack(id, readJson(text).day))],
  ['GET', /^\/bookings\/(\d+)\/receipt$/, ([id]) => { const receipt = receiptFor(id); return found(receipt && { receipt }); }],
  ['POST', /^\/bookings\/(\d+)\/notes$/, ([id], query, text) => found(addNote(id, readJson(text)), 201)],
  ['GET', /^\/pickups$/, (_, query) => ok(pickupsOn(query.get('day')))],
  ['GET', /^\/still-out$/, (_, query) => ok(stillOut(listBookings(), query.get('day')))],
  ['GET', /^\/customers\/([\w-]+)\/statement$/, ([id], query) => ok(statementFor(id, query.get('month')))],
  ['GET', /^\/bookkeeping$/, (_, query) => ok({ file: bookkeepingFile(query.get('month')) })],
];

function route(method, url, text) {
  const { pathname, searchParams } = new URL(url, 'http://shop');
  for (const [wanted, path, answer] of ROUTES) {
    const parts = method === wanted && path.exec(pathname);
    if (parts) return answer(parts.slice(1), searchParams, text);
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
