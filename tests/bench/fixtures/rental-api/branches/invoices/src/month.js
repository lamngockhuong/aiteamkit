// A month's invoices, from the files the till exports to data/.

import { readFileSync } from 'node:fs';
import { invoiceFor } from './invoices.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));

export function invoicesOf(month) {
  const customers = new Map(read('customers').map((c) => [c.id, c]));
  return read(`rentals-${month}`).map((rental) => invoiceFor(customers.get(rental.customerId), rental));
}
