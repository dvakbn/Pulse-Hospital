import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/booking-status.mjs';
const url = 'https://pulse-test.invalid/api/booking-status';

test('published capabilities disclose demo mode, not patient data or secrets', async () => {
  const response = await handler.fetch(new Request(url));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  assert.deepEqual(await response.json(), {
    mode: 'demo', appointmentsEnabled: false, smsEnabled: false, whatsappEnabled: false
  });
});

test('HEAD has no body and unsupported methods are rejected', async () => {
  const head = await handler.fetch(new Request(url, { method: 'HEAD' }));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  const write = await handler.fetch(new Request(url, { method: 'POST' }));
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('allow'), 'GET, HEAD');
});

test('unexpected inputs are rejected without echoing them', async () => {
  const response = await handler.fetch(new Request(url + '?unexpected=sample'));
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'No query parameters accepted' });
});
