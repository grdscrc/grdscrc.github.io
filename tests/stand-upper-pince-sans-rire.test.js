const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { gaugeNote, pauseOf } = require('../assets/stand-upper-simulator/pince-sans-rire.js');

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
  test('a pause that is too long breaks two lines', () => {
    assert.equal(pauseOf(1.5, 0.9), '<br><br>');
  });
  test('a pause that is too short glues the words', () => {
    assert.equal(pauseOf(-1.5, 0.9), '');
  });
  test('a well-timed pause gives the dots, otherwise a plain space', () => {
    assert.equal(pauseOf(0, 0.8), '… ');
    assert.equal(pauseOf(0, 0.3), ' ');
  });
});
