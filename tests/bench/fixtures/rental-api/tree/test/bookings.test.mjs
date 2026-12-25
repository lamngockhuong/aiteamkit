import test from 'node:test';
import assert from 'node:assert/strict';
import { createBooking, pickupsOn } from '../src/bookings.js';
import { addDays, daysBetween, parseDay } from '../src/days.js';
import { share } from '../src/money.js';
import { handle } from '../src/server.js';
import { saveCustomer } from '../src/store.js';

saveCustomer({ id: 'c1', name: 'Ada Berg', phone: '070-0000001' });

test('days are counted across a month end', () => {
  assert.equal(daysBetween('2026-09-29', '2026-10-02'), 3);
  assert.equal(addDays('2026-09-29', 3), '2026-10-02');
  assert.throws(() => parseDay('2026-02-30'), RangeError);
});

test('a share is rounded to the nearest cent', () => {
  assert.equal(share(4000, 2500), 1000);
  assert.equal(share(333, 2500), 83);
});

test('a tool goes to one customer at a time', () => {
  createBooking({ customerId: 'c1', toolId: 'tile-saw', from: '2026-09-07', to: '2026-09-09' });
  assert.throws(() => createBooking({ customerId: 'c1', toolId: 'tile-saw', from: '2026-09-09', to: '2026-09-10' }), /already booked/);
});

test('the pickup list is in order of time', () => {
  createBooking({ customerId: 'c1', toolId: 'floor-sander', from: '2026-09-14', to: '2026-09-14', time: '10:30' });
  createBooking({ customerId: 'c1', toolId: 'jack-hammer', from: '2026-09-14', to: '2026-09-15', time: '07:15' });
  assert.deepEqual(pickupsOn('2026-09-14').map((p) => p.time), ['07:15', '10:30']);
});

test('a booking that cannot be read is answered 422', () => {
  assert.equal(handle('POST', '/bookings', 'null').status, 422);
  assert.equal(handle('GET', '/bookings/1').status, 404);
});
