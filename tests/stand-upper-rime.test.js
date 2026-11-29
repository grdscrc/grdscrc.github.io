const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { RHYMES, VALID, RH_LABEL, famOf, stem, fakeRhyme, pickOptions, fadeLeft, FADE_MS } = require('../assets/stand-upper-simulator/rime.js');

describe('stem', () => {
  test('removes the written rhyme ending, the longest one first', () => {
    assert.equal(stem('Camion'), 'cami-');
    assert.equal(stem('Chapeau'), 'chap-');
    assert.equal(stem('Kyste'), 'ky-');
    assert.equal(stem('Parking'), 'park-');
    assert.equal(stem('Dromadaire'), 'dromad-');
  });

  test('short stems are shared by several rhymes', () => {
    for (const w of ['Verre', 'Vente', 'Veau', 'Vue']) assert.equal(stem(w), 'v-');
    assert.equal(famOf('Vente'), 'ante');
    assert.equal(famOf('Verre'), 'er');
  });

  test('every family has a label and every word a stem', () => {
    for (const k of Object.keys(RHYMES)) {
      assert.ok(RH_LABEL[k], `label for ${k}`);
      for (const w of VALID[k]) assert.match(stem(w), /-$/);
    }
  });
});

describe('pickOptions', () => {
  // petit générateur déterministe pour rejouer les tirages
  const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  test('returns n options with exactly one stem that rhymes', () => {
    for (const rh of Object.keys(RHYMES)) {
      for (const n of [2, 4, 6]) {
        for (let s = 1; s <= 30; s++) {
          const { good, opts } = pickOptions(rh, n, seeded(s));
          assert.equal(opts.length, n, `${rh} n=${n}`);
          assert.ok(opts.includes(good));
          const okStems = new Set(VALID[rh].map(stem));
          assert.equal(opts.filter((o) => okStems.has(stem(o))).length, 1, `${rh}: ${opts.map(stem)}`);
        }
      }
    }
  });

  test('never shows the same stem twice, and keeps very short stems out of the decoys', () => {
    for (let s = 1; s <= 200; s++) {
      const rh = Object.keys(RHYMES)[s % 12];
      const { good, opts } = pickOptions(rh, 6, seeded(s));
      assert.equal(new Set(opts.map(stem)).size, opts.length);
      for (const o of opts) if (o !== good) assert.ok(stem(o).length > 3, `decoy ${o}`);
    }
  });
});

describe('fakeRhyme', () => {
  test('glues the chosen start to the written ending of the right word', () => {
    assert.equal(fakeRhyme('Cochon', 'Verre'), 'cocherre');
    assert.equal(fakeRhyme('Camion', 'Chapeau'), 'camieau');
    assert.equal(fakeRhyme('Parking', 'Tante'), 'parkante');
  });
});

describe('fadeLeft', () => {
  test('suggestions are fully visible at first and gone after about 7 seconds', () => {
    assert.equal(FADE_MS, 7000);
    assert.equal(fadeLeft(0), 1);
    assert.ok(fadeLeft(3500) > 0.5);
    assert.equal(fadeLeft(7000), 0);
    assert.equal(fadeLeft(9000), 0);
  });
  test('the fade never goes back up', () => {
    for (let t = 0; t < 7000; t += 100) assert.ok(fadeLeft(t + 100) <= fadeLeft(t));
  });
});
