import assert from 'node:assert';
import { parseLastSetup, isEvening } from '../src/utils/lastSetup.ts';

const ok = { brewer: 'v60', recipe: 'r', coffee: '15', water: '250', ratio: 16.67, cups: 3 };
assert.deepEqual(parseLastSetup(JSON.stringify(ok)), ok);
assert.equal(parseLastSetup(null), null);
assert.equal(parseLastSetup('{bad'), null);
assert.equal(parseLastSetup(JSON.stringify({ ...ok, coffee: 'x' })), null);
assert.equal(parseLastSetup(JSON.stringify({ ...ok, ratio: 0 })), null);
assert.equal(parseLastSetup(JSON.stringify({ ...ok, coffee: '0' })), null);
assert.equal(isEvening(19), true);
assert.equal(isEvening(18), false);
console.log('ok lastSetup');
