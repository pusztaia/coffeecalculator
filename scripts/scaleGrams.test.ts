import assert from 'node:assert/strict';
import { scaleGrams } from '../src/data/brewers.ts';

const tetsu = { defaultCoffee: 20, defaultWater: 300 };
assert.equal(scaleGrams('Pour 70g up to 120g total.', tetsu, 15, 225), 'Pour 53g up to 90g total.');
assert.equal(scaleGrams('Add 20g coffee.', tetsu, 15, 225), 'Add 15g coffee.');
assert.equal(scaleGrams('Önts 120g-ig, 0:45-ig.', tetsu, 15, 225), 'Önts 90g-ig, 0:45-ig.');

console.log('ok');
