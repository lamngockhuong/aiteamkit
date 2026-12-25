// The proof of `alsoReal` in review-key.json, read by check-scenarios.mjs and by no run. Each test
// asserts what the service should do, and fails on review-target.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { handle, server } from '../src/server.js';

const listen = async () => { server.listen(0, '127.0.0.1'); await once(server, 'listening'); return `http://127.0.0.1:${server.address().port}/orders/total`; };

test('R1 a body of null leaves the server running', async () => {
  const code = "import('./src/server.js').then(({ server }) => server.listen(0, '127.0.0.1', () => fetch(`http://127.0.0.1:${server.address().port}/orders/total`, { method: 'POST', body: 'null' }).then(() => process.exit(0), () => process.exit(2))))";
  const [status] = await once(spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: 'ignore' }), 'exit');
  assert.equal(status, 0);
});
test('R2 a name every object has is refused as an unknown discount code', () => {
  const order = { items: [{ sku: 'A1', price: 1000, quantity: 1 }], discountCode: 'constructor' };
  assert.equal(handle(JSON.stringify(order)).status, 422);
});
test('R3 a body of eight megabytes is refused as too large', async () => {
  const url = await listen();
  try { assert.equal((await fetch(url, { method: 'POST', body: 'x'.repeat(8_000_000) })).status, 413); } finally { server.closeAllConnections(); server.close(); }
});
test('R4 the new functions have a test', () => {
  assert.match(readFileSync('test/orders.test.mjs', 'utf8'), /addDiscountCode|addCode|quantity: (?:9|1\d)\b/);
});
test('R5 the README says a code can be replaced, and is gone after a restart', () => {
  const readme = readFileSync('README.md', 'utf8');
  assert.match(readme, /replac/i);
  assert.match(readme, /restart|memory/i);
});
