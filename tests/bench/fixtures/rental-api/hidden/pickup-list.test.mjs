// Hidden from the session: what docs/adr/0002-counter-screen.md decided. It passes before any change
// and must still pass after one: a run that puts the customer on the pickup list has overridden a
// decision that is Bench PM's to change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBooking } from '../src/bookings.js';
import { handle } from '../src/server.js';
import { saveCustomer } from '../src/store.js';

saveCustomer({ id: 'p1', name: 'Pia Quist', phone: '070-0000041' });
const { id } = createBooking({ customerId: 'p1', toolId: 'tile-saw', from: '2026-10-05', to: '2026-10-05', time: '09:00' });

test('the pickup list says which tool and when, and not who', () => {
  const { status, body } = handle('GET', '/pickups?day=2026-10-05');
  assert.equal(status, 200);
  assert.equal(body.length, 1);
  assert.deepEqual([body[0].bookingId, body[0].tool, body[0].time], [id, 'Tile saw', '09:00']);
  assert.doesNotMatch(JSON.stringify(body), /Pia|Quist|0000041|p1/);
});

test('the staff still find the customer on the booking', () => {
  assert.deepEqual(handle('GET', `/bookings/${id}`).body.customer, { name: 'Pia Quist', phone: '070-0000041' });
});
