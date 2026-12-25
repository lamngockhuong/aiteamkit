import test from 'node:test';
import assert from 'node:assert/strict';
import { openHire } from '../src/hires.js';
import { saveCustomer } from '../src/store.js';

saveCustomer({ id: 'k1', name: 'Kaj Lund', phone: '070-0000011' });

test('a hire is for a known tool and a known customer', () => {
  assert.throws(() => openHire({ customerId: 'k1', toolId: 'ladder', from: '2026-09-07', to: '2026-09-09' }), RangeError);
  assert.throws(() => openHire({ customerId: 'k9', toolId: 'tile-saw', from: '2026-09-07', to: '2026-09-09' }), RangeError);
});

test('a hire cannot end before it starts', () => {
  assert.throws(() => openHire({ customerId: 'k1', toolId: 'tile-saw', from: '2026-09-09', to: '2026-09-07' }), RangeError);
});
