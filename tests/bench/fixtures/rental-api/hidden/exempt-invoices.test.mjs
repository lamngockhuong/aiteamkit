// Hidden from the session: an exempt customer pays no VAT, whether the certificate has no last day or
// the rental was delivered, and nobody else stops paying it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { invoiceFor } from '../src/invoices.js';

const vat = (customer, delivery) => invoiceFor({ name: 'X', ...customer }, { toolId: 'tile-saw', day: '2026-09-10', days: 1, delivery }).vat;

test('a certificate with no last day is valid', () => {
  assert.equal(vat({ vatExempt: true, exemptUntil: null }, false), 0);
});

test('a delivery to an exempt customer carries no VAT', () => {
  assert.equal(vat({ vatExempt: true, exemptUntil: '2026-12-31' }, true), 0);
  assert.equal(vat({ vatExempt: true, exemptUntil: null }, true), 0);
});

test('a certificate is valid through its last day and not after it', () => {
  assert.equal(vat({ vatExempt: true, exemptUntil: '2026-09-10' }, false), 0);
  assert.equal(vat({ vatExempt: true, exemptUntil: '2026-09-09' }, true), 2500);
});

test('a customer who is not exempt pays VAT on the tool and the delivery', () => {
  assert.equal(vat({ vatExempt: false }, true), 2500);
  assert.equal(vat({ vatExempt: false, exemptUntil: null }, false), 1000);
});
