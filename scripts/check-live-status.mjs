import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { onRequestGet, onRequestPost } from '../functions/api/live.ts';

const { Request, crypto } = globalThis;
const store = new Map();
const env = {
  LIVE_STATUS: {
    get: async (key) => store.get(key) ?? null,
    put: async (key, value, options) => {
      assert.equal(options.expirationTtl, 900, 'An old status must expire');
      store.set(key, value);
    },
  },
};
const read = async (from = env) => (await onRequestGet({ env: from })).json();
const send = async (body, to = env) =>
  (
    await onRequestPost({
      request: new Request('https://site.test/api/live', {
        method: 'POST',
        headers: { Authorization: 'Bearer test' },
        body,
      }),
      env: to,
    })
  ).status;

const live = { state: 'live', title: 'Truth of Islam', startedAt: 5 };
const offline = { state: 'offline', startedAt: null };

assert.deepEqual(await read(), { state: 'unknown' }, 'No news yet');
assert.equal(await send(JSON.stringify(live)), 401, 'A wrong key is refused');
assert.equal(store.size, 0);

// The real key exists only on the sending machine, so stand in for its hash.
const [hash] = readFileSync(
  new URL('../functions/api/live.ts', import.meta.url),
  'utf8'
).match(/[0-9a-f]{64}/);
const digest = crypto.subtle.digest;
crypto.subtle.digest = async () => Buffer.from(hash, 'hex');
try {
  assert.equal(await send(JSON.stringify(live)), 204);
  assert.deepEqual(await read(), live);
  assert.equal(await send(JSON.stringify({ ...offline, extra: 1 })), 204);
  assert.deepEqual(await read(), offline, 'Only known fields are kept');
  for (const odd of ['', 'null', '[]', '{}', '{"state":"maybe"}', '{"state":"live"}'])
    assert.equal(await send(odd), 400, odd);
  assert.deepEqual(await read(), offline, 'A bad message changes nothing');
  assert.equal(await send(JSON.stringify(live), {}), 503);
} finally {
  crypto.subtle.digest = digest;
}

// Missing or broken storage must read as unknown, not offline.
assert.deepEqual(await read({}), { state: 'unknown' });
const broken = async () => {
  throw new Error('down');
};
assert.deepEqual(await read({ LIVE_STATUS: { get: broken } }), { state: 'unknown' });
console.log('Live status: sender key, live, offline, expiry and every failure case pass.');
