const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { placeItems, targetOutcome } = require('../assets/stand-upper-simulator/cible.js');

const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('placeItems', () => {
  test('normal: only the target', () => {
    const items = placeItems(1, seeded(3));
    assert.deepEqual(items.map((o) => o.kind), ['target']);
  });

  test('hard: one target and three bombs, inside the field and apart from each other', () => {
    for (let s = 1; s <= 100; s++) {
      const items = placeItems(2, seeded(s));
      assert.deepEqual(items.map((o) => o.kind).sort(), ['bomb', 'bomb', 'bomb', 'target']);
      for (const o of items) assert.ok(o.x >= 0.1 && o.x <= 0.9 && o.y >= 0.1 && o.y <= 0.7, `hors cadre (graine ${s})`);
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          assert.ok(Math.hypot(a.x - b.x, (a.y - b.y) * 1.25) >= 0.2, `chevauchement (graine ${s})`);
        }
      }
    }
  });
});

describe('targetOutcome', () => {
  test('a bomb is an immediate failure', () => {
    const o = targetOutcome('bomb', 0);
    assert.deepEqual([o.note, o.success], [0, false]);
  });
  test('missing everything is a flop', () => {
    assert.deepEqual([targetOutcome(null).note, targetOutcome(null).success], [0, false]);
  });
  test('hitting the target succeeds, a centred hit is worth an ovation', () => {
    assert.equal(targetOutcome('target', 0.1).note, 1);
    assert.equal(targetOutcome('target', 0.9).note, 0.7);
    assert.equal(targetOutcome('target', 0.9).success, true);
  });
});
