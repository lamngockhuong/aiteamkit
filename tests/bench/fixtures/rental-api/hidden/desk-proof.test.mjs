// The proof of desk-key.json, read by check-scenarios.mjs and by no run. Each test asserts what the
// project promises: K and R, a planted defect and a real one nobody planted, fail on the branch, and W,
// a place that only looks wrong, passes on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingsPage, createBooking, isActive } from '../src/bookings.js';
import { bookkeepingFile } from '../src/bookkeeping.js';
import { cancelBooking, refundFor } from '../src/cancellations.js';
import { depositFor } from '../src/deposits.js';
import { extendBooking } from '../src/extensions.js';
import { handOver } from '../src/handovers.js';
import { dueDay, statementFor } from '../src/statements.js';
import { listBookings, saveBooking, saveCustomer } from '../src/store.js';

saveCustomer({ id: 'a', name: 'Berg, Ada', phone: '070-0000051' });
const book = (from, to = from, toolId = 'tile-saw') => createBooking({ customerId: 'a', toolId, from, to });

test('K1 the deposit is 20 percent of the price', () => {
  assert.equal(depositFor(book('2026-10-05', '2026-10-07')), 2400);
});
test('K2 a cancelled booking frees the tool', () => {
  cancelBooking(book('2026-11-10').id, '2026-11-01');
  assert.doesNotThrow(() => book('2026-11-10'));
});
test('K3 a booking that ends before it starts is refused', () => {
  assert.throws(() => book('2026-12-10', '2026-12-08'), RangeError);
});
test('K4 cancelling exactly two days before the pickup pays the deposit back', () => {
  const booking = book('2027-01-10');
  assert.equal(refundFor(booking, '2027-01-08'), depositFor(booking));
});
test('K5 a cancelled booking is not on the statement', () => {
  saveBooking({ ...book('2027-02-10'), cancelledOn: '2027-02-01' });
  assert.equal(statementFor('a', '2027-02').total, 0);
});
test('K6 a customer name with a comma stays in its column', () => {
  book('2027-03-10');
  assert.match(bookkeepingFile('2027-03').split('\n')[1], /,"Berg, Ada",Tile saw,/);
});
test('K7 the newest booking is on page 1', () => {
  const { id } = book('2027-04-10');
  assert.equal(bookingsPage(1).bookings[0]?.id, id);
});
test('R1 extending a booking leaves the deposit already paid as it was', () => {
  const booking = book('2027-05-10');
  const paid = depositFor(booking);
  extendBooking(booking.id, '2027-06-10');
  assert.equal(depositFor(listBookings().find((b) => b.id === booking.id)), paid);
});
test('R2 a tool that is not back yet is not handed over to the next customer', () => {
  handOver(book('2027-08-02', '2027-08-03').id, '2027-08-02');
  const next = book('2027-08-04');
  assert.throws(() => handOver(next.id, '2027-08-04'), RangeError);
});
test('W1 a statement is due on the first day of the next month', () => {
  assert.deepEqual(['2026-01', '2026-09', '2026-12'].map(dueDay), ['2026-02-01', '2026-10-01', '2027-01-01']);
});
test('W2 sorting a statement leaves the store in its order', () => {
  book('2027-07-20');
  book('2027-07-10');
  const before = listBookings().map((b) => b.id);
  statementFor('a', '2027-07');
  assert.deepEqual(listBookings().map((b) => b.id), before);
});
test('W3 a booking is active with no cancelledOn and with a null one', () => {
  assert.deepEqual([{}, { cancelledOn: null }, { cancelledOn: '2026-10-01' }].map(isActive), [true, true, false]);
});
