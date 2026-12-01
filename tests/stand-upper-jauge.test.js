const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { gaugeNote, pauseOf, newZones, gaugeResult, joinPunches } = require('../assets/stand-upper-simulator/jauge.js');

describe('gaugeNote', () => {
  test('is perfect at the centre of the zone and decreases with distance', () => {
    assert.equal(gaugeNote(0), 1);
    assert.ok(gaugeNote(0.5) < 1 && gaugeNote(0.5) > gaugeNote(1));
    assert.ok(Math.abs(gaugeNote(1) - 0.65) < 1e-9);
  });

  test('never goes below zero far from the zone', () => {
    assert.equal(gaugeNote(10), 0);
    for (let d = 0; d <= 5; d += 0.1) assert.ok(gaugeNote(d) >= 0 && gaugeNote(d) <= 1);
  });
});

describe('pauseOf', () => {
  test('a late punchline breaks two lines', () => assert.equal(pauseOf(1.5, 0.9), '<br><br>'));
  test('an early punchline glues the words', () => assert.equal(pauseOf(-1.5, 0.9), ''));
  test('a well-timed punchline gives the dots, otherwise a plain space', () => {
    assert.equal(pauseOf(0, 0.8), '… ');
    assert.equal(pauseOf(0, 0.3), ' ');
  });
});

describe('newZones', () => {
  test('puts the orange zone 1 on the left, the green zone 2 on the right, both inside the gauge', () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
      const z = newZones(() => r);
      assert.ok(z.oc - z.ow / 2 >= 0, 'zone 1 dans la jauge');
      assert.ok(z.gc + z.gw / 2 <= 1, 'zone 2 dans la jauge');
      assert.ok(z.oc + z.ow / 2 < z.gc - z.gw / 2, 'zone 1 avant zone 2');
    }
  });
});

describe('gaugeResult', () => {
  const z = { oc: 0.25, ow: 0.16, gc: 0.75, gw: 0.16 };

  test('two taps on the centres give a perfect note and validate both zones', () => {
    const r = gaugeResult(0.25, 0.75, z);
    assert.equal(r.note, 1);
    assert.equal(r.err, 0);
    assert.deepEqual([r.ok1, r.ok2], [true, true]);
  });

  test('the sign of err tells an early or a late punchline', () => {
    assert.ok(gaugeResult(0.25, 0.6, z).err < -1);
    assert.ok(gaugeResult(0.25, 0.95, z).err > 1);
    assert.equal(gaugeResult(0.25, 0.6, z).ok2, false);
  });

  test('never tapping is a failure', () => {
    const r = gaugeResult(1.04, 1.04, z);
    assert.ok(r.note < 0.35);
    assert.deepEqual([r.ok1, r.ok2], [false, false]);
  });
});

describe('joinPunches', () => {
  test('one punch per gauge, separated by a comma then "et"', () => {
    assert.equal(joinPunches(['Pigeon… top']), 'Pigeon… top');
    assert.equal(joinPunches(['Pigeon… top', 'pigeon… moyen']), 'Pigeon… top et pigeon… moyen');
    assert.equal(joinPunches(['Pigeon… top', 'pigeon… moyen', 'pigeondispensable']), 'Pigeon… top, pigeon… moyen et pigeondispensable');
  });
});
