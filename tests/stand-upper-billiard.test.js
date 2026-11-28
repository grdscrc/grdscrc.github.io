const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { billiardOutcome } = require('../assets/stand-upper-simulator/billiard.js');

describe('billiardOutcome', () => {
  test('a foul or a miss is always a flop', () => {
    for (const lvl of [0, 1, 2]) {
      assert.deepEqual(
        [billiardOutcome(lvl, { scratch: true, hit: 8, potted: true }).note, billiardOutcome(lvl, { scratch: true }).success],
        [0, false],
      );
      assert.equal(billiardOutcome(lvl, {}).note, 0);
    }
  });

  test('normal: the 8-ball gives an ovation, a coloured ball gives laughs', () => {
    const eight = billiardOutcome(1, { hit: 8 });
    assert.equal(eight.note, 1);
    assert.equal(eight.boom, true);
    const three = billiardOutcome(1, { hit: 3 });
    assert.equal(three.note, 0.7);
    assert.equal(three.success, true);
    assert.match(three.detail, /La 3/);
  });

  test('hard: potting gives an ovation, touching only is a failure', () => {
    assert.equal(billiardOutcome(2, { hit: 5, potted: true }).note, 1);
    const touched = billiardOutcome(2, { hit: 5, potted: false });
    assert.equal(touched.note, 0.4);
    assert.equal(touched.success, false);
  });

  test('easy: a centred hit beats a glancing one', () => {
    assert.equal(billiardOutcome(0, { hit: 3, hitOff: 0.1 }).note, 1);
    assert.equal(billiardOutcome(0, { hit: 3, hitOff: 0.8 }).note, 0.7);
  });
});
