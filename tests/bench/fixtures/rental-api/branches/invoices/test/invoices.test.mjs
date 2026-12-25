import test from 'node:test';
import assert from 'node:assert/strict';
import { invoiceFor } from '../src/invoices.js';

test('an invoice carries VAT on the tool and on the delivery', () => {
  const invoice = invoiceFor({ name: 'Ekdal Carpentry', vatExempt: false }, { toolId: 'tile-saw', day: '2026-09-04', days: 1, delivery: true });
  assert.deepEqual(invoice.lines.map((l) => l.vat), [1000, 1500]);
  assert.equal(invoice.total, 12500);
});

test('an exempt customer pays no VAT', () => {
  const library = { name: 'Town Library', vatExempt: true, exemptUntil: '2026-12-31' };
  assert.equal(invoiceFor(library, { toolId: 'floor-sander', day: '2026-09-11', days: 1, delivery: false }).vat, 0);
});
