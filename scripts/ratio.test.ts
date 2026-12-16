import assert from 'node:assert';
import { BREWERS } from '../src/data/brewers.ts';
import { dependentValue } from '../src/utils/ratio.ts';

assert.equal(dependentValue('coffee', '15', 15), '225');
assert.equal(dependentValue('water', '200', 15), '13.3');
assert.equal(dependentValue('water', '150', 15), '10');
assert.equal(dependentValue('coffee', '0.', 18), '0');
assert.equal(dependentValue('water', '', 18), '0');

for (const recipe of BREWERS.flatMap((b) => b.recipes)) {
  assert.equal(dependentValue('coffee', String(recipe.defaultCoffee), recipe.defaultRatio), String(recipe.defaultWater), recipe.id);
}

console.log('ok');
