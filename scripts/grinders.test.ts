import assert from 'node:assert/strict';
import { BREW_METHODS, GRINDERS, describeSetting, formatSetting, getGrinder, getGrinderSetting, getRpm, parseDial } from '../src/data/grinders.ts';

for (const g of GRINDERS) {
  for (const m of BREW_METHODS) {
    const [min, max] = g.ranges[m.id];
    assert.ok(min <= max, `${g.id} ${m.id}`);
    for (const roast of ['light', 'medium', 'dark'] as const) {
      const s = getGrinderSetting(g, roast, m.id);
      assert.ok(s.min <= s.recommended && s.recommended <= s.max, `${g.id} ${m.id} ${roast}`);
      assert.ok(s.min >= min && s.max <= max, `${g.id} ${m.id} ${roast} bounds`);
    }
  }
}

const c2 = getGrinder('timemore-c2');
assert.deepEqual(getGrinderSetting(c2, 'light', 'aeropress'), { min: 11, max: 17, recommended: 14 });
assert.deepEqual(getGrinderSetting(c2, 'medium', 'aeropress'), { min: 18, max: 23, recommended: 21 });
assert.deepEqual(getGrinderSetting(c2, 'dark', 'aeropress'), { min: 24, max: 30, recommended: 27 });
assert.equal(getGrinderSetting(c2, 'medium', 'aeropress-inverted').recommended, 21);

const ultra = getGrinder('1zpresso-k-ultra');
assert.equal(parseDial('0.5', ultra.dial!), 50);
assert.equal(formatSetting(ultra, 50), '0.5.0');
assert.equal(formatSetting(ultra, parseDial('1', ultra.dial!)), '1.0.0');
assert.equal(formatSetting(ultra, parseDial('0.2.4', ultra.dial!)), '0.2.4');

const jxPro = getGrinder('1zpresso-jx-pro');
assert.equal(formatSetting(jxPro, parseDial('3.7.3', jxPro.dial!)), '3.7.3');
assert.equal(parseDial('1.0.0', jxPro.dial!), 40);

assert.equal(getGrinder('nope').id, 'timemore-c2');

const df64 = getGrinder('df64v2');
assert.deepEqual(df64.ranges['espresso'], [8, 27]);
assert.equal(df64.ceiling, 90);
for (const roast of ['light', 'medium', 'dark'] as const) {
  const rpm = getRpm(df64, roast)!;
  assert.ok(rpm >= 800 && rpm <= 1800, roast);
}
assert.ok(getRpm(df64, 'light')! <= 1000);
assert.ok(getRpm(df64, 'medium')! >= 1200 && getRpm(df64, 'dark')! >= 1200);
assert.equal(getRpm(getGrinder('timemore-c2'), 'light'), undefined);
assert.match(describeSetting(df64, 'light', 'aeropress', 'en'), /steps.*900 RPM/);

console.log('ok');
