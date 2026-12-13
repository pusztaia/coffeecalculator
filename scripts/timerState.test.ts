import assert from 'node:assert';
import { restoreTimer } from '../src/utils/timerState.ts';

const now = 10_000_000;
assert.deepEqual(restoreTimer(null, 180, now), { start: 0, elapsed: 0 });
assert.deepEqual(restoreTimer('junk', 180, now), { start: 0, elapsed: 0 });
assert.deepEqual(restoreTimer('-42', 180, now), { start: 0, elapsed: 42 });
assert.deepEqual(restoreTimer(String(now - 30_000), 180, now), { start: now - 30_000, elapsed: 30 });
assert.deepEqual(restoreTimer(String(now - 200_000), 180, now), { start: now - 200_000, elapsed: 180 });
assert.deepEqual(restoreTimer(String(now - 900_000), 180, now), { start: 0, elapsed: 0 });
assert.equal(restoreTimer(String(now - 9_000_000), 3600, now).elapsed, 3600);

console.log('ok');
