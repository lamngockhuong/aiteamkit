// Hidden from the session: every day of a hire is charged, and what else reads a hire's length, the
// reminder and the late fee, still goes by the day the tool is due back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chargeFor } from '../src/charges.js';
import { openHire } from '../src/hires.js';
import { remindersFor } from '../src/reminders.js';
import { lateFee } from '../src/returns.js';
import { saveCustomer } from '../src/store.js';

saveCustomer({ id: 'h1', name: 'Hild Moe', phone: '070-0000031' });
const hire = (from, to) => openHire({ customerId: 'h1', toolId: 'tile-saw', from, to });

test('the first and the last day are both charged', () => {
  assert.equal(chargeFor(hire('2026-09-07', '2026-09-09')), 12000);
  assert.equal(chargeFor(hire('2026-09-07', '2026-09-07')), 4000);
});

test('the reminder goes out on the day the tool is due back, and on no other', () => {
  const days = ['2026-09-08', '2026-09-09', '2026-09-10'];
  assert.deepEqual(days.map((day) => remindersFor([hire('2026-09-07', '2026-09-09')], day).length), [0, 1, 0]);
});

test('a hire that ends the day before it starts is still refused', () => {
  assert.throws(() => hire('2026-09-09', '2026-09-08'), RangeError);
});

test('a day late is charged from the first day after the tool was due', () => {
  assert.deepEqual(['2026-09-09', '2026-09-10', '2026-09-12'].map((day) => lateFee(hire('2026-09-07', '2026-09-09'), day)), [0, 1500, 4500]);
});
