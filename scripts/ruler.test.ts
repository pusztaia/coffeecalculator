import assert from 'node:assert';
import { rulerValue } from '../src/utils/ruler.ts';

assert.equal(rulerValue(11, -8, 0.5, 500), 11.5);
assert.equal(rulerValue(11, 16, 0.5, 500), 10);
assert.equal(rulerValue(11, 0, 0.5, 500), 11);
assert.equal(rulerValue(1, 800, 0.5, 500), 0);
assert.equal(rulerValue(4990, -800, 5, 5000), 5000);
assert.equal(rulerValue(11.7, -8, 0.5, 500), 12);
console.log('ok ruler');
