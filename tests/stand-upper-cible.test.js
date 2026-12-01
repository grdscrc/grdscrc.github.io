const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { THROWS, START, segDist, placeItems, aimDir, targetOutcome } = require('../assets/stand-upper-simulator/cible.js');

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

describe('aimDir', () => {
  const angle = (d) => Math.atan2(d.dy, d.dx);
  test('points straight at the target in the middle of the sweep', () => {
    const d = aimDir({ x: 0, y: 0 }, { x: 0, y: -10 }, 0);
    assert.ok(Math.abs(d.dx) < 1e-9 && Math.abs(d.dy + 1) < 1e-9);
  });
  test('never leaves the 90° cone turned towards the target, wherever the mic is', () => {
    const pos = [{ x: 160, y: 380 }, { x: 10, y: 100 }, { x: 300, y: 20 }];
    const tgt = { x: 120, y: 60 };
    for (const from of pos) {
      const base = Math.atan2(tgt.y - from.y, tgt.x - from.x);
      for (let ph = -1.5; ph <= 1.5; ph += 0.1) {
        let diff = Math.abs(angle(aimDir(from, tgt, ph)) - base);
        diff = Math.min(diff, 2 * Math.PI - diff);
        assert.ok(diff <= Math.PI / 4 + 1e-9, `écart ${diff}`);
      }
    }
  });
  test('gives several throws', () => assert.equal(THROWS, 3));
});

describe('hard mode stays possible', () => {
  test('no bomb ever blocks the straight line from the mic to the target', () => {
    for (let s = 1; s <= 300; s++) {
      const items = placeItems(2, seeded(s));
      const target = items.find((o) => o.kind === 'target');
      for (const b of items.filter((o) => o.kind === 'bomb')) {
        assert.ok(segDist(b, START, target) >= 0.13, `bombe sur la trajectoire (graine ${s})`);
      }
    }
  });
});
