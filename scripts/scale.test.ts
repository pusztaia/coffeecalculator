import assert from 'node:assert/strict';
import { parseWeight } from '../src/utils/scale.ts';

const packet = (sign: number, hundredths: number) => {
  const b = new Uint8Array(20);
  b.set([0x03, 0x0b]);
  b.set([sign, hundredths >> 16, (hundredths >> 8) & 0xff, hundredths & 0xff], 6);
  b[19] = b.reduce((x, y) => x ^ y, 0);
  return new DataView(b.buffer);
};

assert.equal(parseWeight(packet(0x2b, 12345)), 123.45);
assert.equal(parseWeight(packet(0x2b, 70000)), 700);
assert.equal(parseWeight(packet(0x2d, 250)), -2.5);

const corrupt = packet(0x2b, 100);
corrupt.setUint8(19, corrupt.getUint8(19) ^ 1);
assert.equal(parseWeight(corrupt), null);
assert.equal(parseWeight(new DataView(new ArrayBuffer(6))), null);

console.log('ok');
