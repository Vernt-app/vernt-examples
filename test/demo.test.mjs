import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, runDemo } from '../demo.mjs';
test('observations are summarized without modifying inputs', () => {
  const prices = [3, 1, 2];
  assert.deepEqual(summarize(prices), {count: 3, minimum: 1, median: 2, maximum: 3});
  assert.deepEqual(prices, [3, 1, 2]);
});
test('invalid or empty data is rejected', () => {
  for (const values of [[], [NaN], [-1], ['2']]) assert.throws(() => summarize(values));
});
test('offline demo uses synthetic data', async () => {
  const result = await runDemo();
  assert.equal(result[0].synthetic, true);
  assert.equal(result[0].name, 'Demo Comet');
  assert.equal(result[0].median, 2.1);
});
