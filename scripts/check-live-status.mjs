import assert from 'node:assert/strict';
import console from 'node:console';
import { onRequestGet, parseRoom } from '../functions/api/live.ts';

const room = (status, liveRoom = {}) => ({ data: { user: { status }, liveRoom } });

assert.deepEqual(parseRoom(room(2, { title: ' Truth of Islam ', startTime: 5 })), {
  state: 'live',
  title: 'Truth of Islam',
  startedAt: 5,
});
assert.deepEqual(parseRoom(room(4, { startTime: 5 })), {
  state: 'offline',
  startedAt: 5,
});
for (const odd of [null, {}, 'captcha', { data: null }, room(undefined), room('2'), room(3)])
  assert.deepEqual(parseRoom(odd), { state: 'unknown' });

// A blocked, broken or unreachable TikTok must read as unknown, not offline.
const realFetch = globalThis.fetch;
try {
  for (const fake of [
    async () => new globalThis.Response('denied', { status: 403 }),
    async () => new globalThis.Response('<html>captcha</html>'),
    async () => {
      throw new Error('timeout');
    },
  ]) {
    globalThis.fetch = fake;
    const response = await onRequestGet();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { state: 'unknown' });
  }
} finally {
  globalThis.fetch = realFetch;
}
console.log('Live status: live, offline and every failure case read correctly.');
