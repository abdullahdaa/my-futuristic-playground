import test from 'node:test';
import assert from 'node:assert/strict';
import { multiply, commutative, distributive, verifyAllArithmetic, factorPairs, snakeOrder, DESIGNS } from '../src/logic/math.js';
import { checkStory, splitSentences } from '../src/logic/story.js';

test('designs make 24', () => {
  assert.equal(multiply(4, 6), 24);
  assert.equal(multiply(3, 8), 24);
  assert.equal(multiply(6, 4), 24);
  assert.equal(multiply(8, 3), 24);
});

test('commutative text', () => {
  assert.equal(commutative(DESIGNS[0]).text, '4 × 6 = 6 × 4 = 24');
  assert.equal(commutative(DESIGNS[1]).text, '3 × 8 = 8 × 3 = 24');
});

test('distributive text', () => {
  const d = distributive(DESIGNS[0], 4);
  assert.equal(d.text, '(4 × 4) + (4 × 2) = 16 + 8 = 24');
  assert.throws(() => distributive(DESIGNS[0], 6));
});

test('all arithmetic verifies', () => {
  const lines = verifyAllArithmetic();
  assert.ok(lines.length >= 5);
});

test('factor pairs up to 8', () => {
  assert.deepEqual(factorPairs(24, 8), [[3, 8], [4, 6], [6, 4], [8, 3]]);
});

test('snake order covers every tile once', () => {
  const o = snakeOrder(4, 6);
  assert.equal(o.length, 24);
  assert.equal(new Set(o.map((p) => p.r + ',' + p.c)).size, 24);
  for (let i = 1; i < o.length; i++) {
    const d = Math.abs(o[i].r - o[i - 1].r) + Math.abs(o[i].c - o[i - 1].c);
    assert.equal(d, 1, 'each hop is to a neighbour tile');
  }
});

test('story checks', () => {
  assert.equal(splitSentences('One day, I went. First, I saw it! Next, ok? Then, yes. I felt happy.').length, 5);
  const good = checkStory('One day, I went to the park. First, I saw tiles. Next, I played. Then, I spun the wheel. I felt happy.');
  assert.ok(good.allOk);
  const bad = checkStory('one day i went to ___');
  assert.equal(bad.allOk, false);
  assert.equal(bad.checks.find((c) => c.id === 'cap').ok, false);
  assert.equal(bad.checks.find((c) => c.id === 'end').ok, false);
  assert.equal(bad.checks.find((c) => c.id === 'gaps').ok, false);
});
