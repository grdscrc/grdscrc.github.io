const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { poly, SHAPES, normShape, gradeStroke, joinObjects } = require('../assets/stand-upper-simulator/absurde.js');

const sample = (f, n = 80) => [...Array(n)].map((_, i) => f(i / (n - 1)));

describe('poly', () => {
  test('goes through the first and last points', () => {
    const f = poly([[0, 0], [1, 0], [1, 1]]);
    assert.deepEqual(f(0), [0, 0]);
    assert.deepEqual(f(1), [1, 1]);
    assert.deepEqual(f(0.5), [1, 0]);
  });
});

describe('SHAPES', () => {
  test('every symbol stays inside the unit square', () => {
    for (const [name, f] of Object.entries(SHAPES)) {
      for (const [x, y] of sample(f)) {
        assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `${name} sort du cadre`);
      }
    }
  });
});

describe('gradeStroke', () => {
  test('a faithful copy scores (almost) perfectly, whatever its size and position', () => {
    for (const [name, f] of Object.entries(SHAPES)) {
      const tpl = sample(f);
      const moved = tpl.map(([x, y]) => [x * 0.4 + 0.3, y * 0.4 + 0.1]);
      assert.ok(gradeStroke(tpl, moved) > 0.95, name);
    }
  });

  test('for every model, the right symbol scores higher than any other symbol', () => {
    for (const [name, f] of Object.entries(SHAPES)) {
      const tpl = sample(f);
      for (const [other, g] of Object.entries(SHAPES)) {
        if (other === name) continue;
        assert.ok(gradeStroke(tpl, sample(g)) < gradeStroke(tpl, tpl) - 0.2, `${other} au lieu de ${name}`);
      }
    }
  });

  test('a stroke that is too short or missing scores zero', () => {
    const tpl = sample(SHAPES.triangle);
    assert.equal(gradeStroke(tpl, []), 0);
    assert.equal(gradeStroke(tpl, [[0, 0], [1, 1]]), 0);
  });

  test('normShape fits a drawing into the unit square', () => {
    const n = normShape([[10, 10], [30, 20]]);
    assert.deepEqual(n, [[0, 0.25], [1, 0.75]]);
  });
});

describe('joinObjects', () => {
  test('lists objects without chaining "et"', () => {
    assert.equal(joinObjects(['un cœur']), 'un cœur');
    assert.equal(joinObjects(['un cœur', 'un triangle']), 'un cœur et un triangle');
    assert.equal(joinObjects(['un cœur', 'un triangle', 'une étoile']), 'un cœur, un triangle et une étoile');
  });
});
