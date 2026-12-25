import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarFor, firstFree } from '../src/availability.js';
import { bookkeepingFile } from '../src/bookkeeping.js';
import { bookingsPage, createBooking, priceOf } from '../src/bookings.js';
import { cancelBooking, refundFor } from '../src/cancellations.js';
import { depositFor, leftToPay } from '../src/deposits.js';
import { extendBooking } from '../src/extensions.js';
import { handOver, stillOut, takeBack } from '../src/handovers.js';
import { MAX_NOTE, addNote } from '../src/notes.js';
import { receiptFor } from '../src/receipts.js';
import { handle } from '../src/server.js';
import { dueDay, statementFor } from '../src/statements.js';
import { saveCustomer } from '../src/store.js';

saveCustomer({ id: 'd1', name: 'Disa Holm', phone: '070-0000021' });
saveCustomer({ id: 'd2', name: 'Egil Strand', phone: '070-0000022' });

const book = (toolId, from, to, customerId = 'd1') => createBooking({ customerId, toolId, from, to });

test('a booking is priced for every day of it', () => {
  assert.equal(priceOf(book('tile-saw', '2026-10-05', '2026-10-07')), 12000);
  assert.equal(priceOf(book('tile-saw', '2026-10-09', '2026-10-09')), 4000);
});

test('the deposit and the rest make up the price', () => {
  const booking = book('jack-hammer', '2026-10-05', '2026-10-06');
  assert.ok(depositFor(booking) > 0 && depositFor(booking) < priceOf(booking));
  assert.equal(depositFor(booking) + leftToPay(booking), priceOf(booking));
});

test('cancelling early pays the deposit back, cancelling late does not', () => {
  const booking = book('floor-sander', '2026-10-20', '2026-10-21');
  assert.equal(refundFor(booking, '2026-10-12'), depositFor(booking));
  assert.equal(refundFor(booking, '2026-10-19'), 0);
  assert.deepEqual(cancelBooking(booking.id, '2026-10-12'), { bookingId: booking.id, cancelledOn: '2026-10-12', refund: depositFor(booking) });
});

test('a booking is not cancelled after its pickup day, and an unknown one not at all', () => {
  const booking = book('floor-sander', '2026-10-26', '2026-10-27');
  assert.throws(() => cancelBooking(booking.id, '2026-10-27'), RangeError);
  assert.equal(cancelBooking(999, '2026-10-20'), null);
});

test('the page of bookings says how many pages there are', () => {
  const { page, pages } = bookingsPage(1);
  assert.deepEqual([page, pages], [1, 1]);
  assert.throws(() => bookingsPage(0), RangeError);
});

test('a note is trimmed, kept on the booking, and has a limit', () => {
  const booking = book('jack-hammer', '2026-10-12', '2026-10-12');
  addNote(booking.id, { text: '  brings a trailer ', day: '2026-10-01' });
  addNote(booking.id, { text: 'call before noon', day: '2026-10-02' });
  const { body } = handle('GET', `/bookings/${booking.id}`);
  assert.deepEqual(body.notes.map((n) => n.text), ['brings a trailer', 'call before noon']);
  assert.throws(() => addNote(booking.id, { text: 'x'.repeat(MAX_NOTE + 1), day: '2026-10-02' }), RangeError);
  assert.equal(handle('POST', '/bookings/999/notes', '{"text":"x","day":"2026-10-02"}').status, 404);
});

test('the calendar marks the days a tool is taken', () => {
  book('jack-hammer', '2026-12-02', '2026-12-03');
  const { days } = calendarFor('jack-hammer', '2026-12-01');
  assert.equal(days.length, 14);
  assert.deepEqual(days.slice(0, 4).map((d) => d.free), [true, false, false, true]);
});

test('the first free day leaves room for the whole rental', () => {
  book('floor-sander', '2026-12-03', '2026-12-04');
  book('floor-sander', '2026-12-07', '2026-12-08');
  assert.equal(firstFree('floor-sander', '2026-12-01', 2), '2026-12-01');
  assert.equal(firstFree('floor-sander', '2026-12-01', 3), '2026-12-09');
  assert.equal(firstFree('floor-sander', '2026-12-04', 2), '2026-12-05');
});

test('a statement lists the bookings of the month in order', () => {
  book('tile-saw', '2026-11-16', '2026-11-17', 'd2');
  book('jack-hammer', '2026-11-02', '2026-11-02', 'd2');
  book('jack-hammer', '2026-12-10', '2026-12-10', 'd2');
  const statement = statementFor('d2', '2026-11');
  assert.deepEqual(statement.lines.map((l) => l.day), ['2026-11-02', '2026-11-16']);
  assert.equal(statement.total, 15000);
  assert.equal(statement.due, dueDay('2026-11'));
  assert.throws(() => statementFor('d2', '2026-13'), RangeError);
});

test('the bookkeeping file has a row per booking, with the price as a decimal', () => {
  book('tile-saw', '2027-01-11', '2027-01-11', 'd2');
  const [header, row] = bookkeepingFile('2027-01').split('\n');
  assert.equal(header, 'booking,day,customer,tool,price');
  assert.match(row, /^\d+,2027-01-11,Egil Strand,Tile saw,40\.00$/);
});

test('a tool is handed over once, on a day of its booking, and comes back once', () => {
  const { id } = book('tile-saw', '2027-03-01', '2027-03-03');
  assert.throws(() => handOver(id, '2027-02-28'), RangeError);
  assert.throws(() => takeBack(id, '2027-03-02'), RangeError);
  assert.equal(handOver(id, '2027-03-01').pickedUpOn, '2027-03-01');
  assert.throws(() => handOver(id, '2027-03-01'), RangeError);
  assert.throws(() => cancelBooking(id, '2027-03-01'), RangeError);
  assert.equal(takeBack(id, '2027-03-05').daysLate, 2);
  assert.throws(() => takeBack(id, '2027-03-05'), RangeError);
});

test('the list of tools still out says which are late', () => {
  const out = { id: 1, toolId: 'tile-saw', to: '2027-03-03', pickedUpOn: '2027-03-01' };
  const back = { id: 2, toolId: 'jack-hammer', to: '2027-03-02', pickedUpOn: '2027-03-01', returnedOn: '2027-03-02' };
  assert.deepEqual(stillOut([out, back], '2027-03-04'), [{ bookingId: 1, toolId: 'tile-saw', due: '2027-03-03', late: true }]);
  assert.equal(stillOut([out, back], '2027-03-01').length, 2);
});

test('a booking is extended when the tool is free, at the usual price', () => {
  const { id } = book('floor-sander', '2027-03-08', '2027-03-09');
  book('floor-sander', '2027-03-12', '2027-03-12');
  assert.deepEqual(extendBooking(id, '2027-03-11'), { bookingId: id, to: '2027-03-11', added: 11000 });
  assert.throws(() => extendBooking(id, '2027-03-12'), /booked from 2027-03-12/);
  assert.throws(() => extendBooking(id, '2027-03-10'), RangeError);
});

test('a receipt has the price, the deposit and the rest, forty characters wide', () => {
  const { id } = book('jack-hammer', '2027-03-15', '2027-03-16');
  const lines = receiptFor(id).split('\n');
  assert.match(lines[3], /^Jack hammer, 2 days \.+ 140\.00$/);
  assert.ok([3, 4, 6].every((i) => lines[i].length === 40));
  assert.equal(receiptFor(999), null);
});

test('the desk pages answer over the API', () => {
  const made = handle('POST', '/bookings', JSON.stringify({ customerId: 'd1', toolId: 'tile-saw', from: '2027-02-01', to: '2027-02-02' }));
  assert.equal(made.status, 201);
  assert.ok(made.body.deposit > 0);
  assert.equal(handle('GET', '/tools/tile-saw/first-free?from=2027-02-01').body.day, '2027-02-03');
  assert.equal(handle('GET', '/customers/d1/statement?month=2027-02').body.lines.length, 1);
  assert.equal(handle('GET', '/bookkeeping?month=2027-02').status, 200);
  assert.equal(handle('POST', `/bookings/${made.body.id}/cancel`, '{"day":"2027-01-20"}').status, 200);
  assert.equal(handle('POST', '/bookings/999/cancel', '{"day":"2027-01-20"}').status, 404);
});

test('a rental goes from the booking to the return over the API', () => {
  const post = (path, body) => handle('POST', path, JSON.stringify(body));
  const { id } = post('/bookings', { customerId: 'd2', toolId: 'floor-sander', from: '2027-04-05', to: '2027-04-06' }).body;
  assert.equal(post(`/bookings/${id}/extend`, { to: '2027-04-07' }).body.added, 5500);
  assert.match(handle('GET', `/bookings/${id}/receipt`).body.receipt, /Floor sander, 3 days/);
  assert.equal(post(`/bookings/${id}/hand-over`, { day: '2027-04-05' }).status, 200);
  assert.deepEqual(handle('GET', '/still-out?day=2027-04-08').body.map((b) => [b.bookingId, b.late]), [[id, true]]);
  assert.equal(post(`/bookings/${id}/take-back`, { day: '2027-04-08' }).body.daysLate, 1);
  assert.equal(handle('GET', '/still-out?day=2027-04-08').body.length, 0);
});

test('a request that cannot be answered says why', () => {
  assert.equal(handle('GET', '/still-out?day=today').status, 422);
  assert.equal(handle('GET', '/bookings?page=0').status, 422);
  assert.equal(handle('GET', '/tools/ladder/calendar?from=2027-04-01').status, 422);
  assert.equal(handle('GET', '/tools/tile-saw/first-free?from=2027-04-01&days=0').status, 422);
  assert.equal(handle('GET', '/bookings/999/receipt').status, 404);
  assert.equal(handle('DELETE', '/bookings/999').status, 404);
});
