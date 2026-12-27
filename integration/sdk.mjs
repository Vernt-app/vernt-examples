import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleClient } from '../fixtures/client.mjs';
import { runRead } from '../examples/live.mjs';
import { withBackoff } from '../examples/rate-limit.mjs';

test('installed SDK uses an injected transport and honors a simulated 429 before computing prices', async t => {
  // Block accidental fallback to the default transport, including during module load.
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected external request'));
  const { createClient, HttpError } = await import('@vernt-app/sdk');
  const { synthetic, ...history } = await sampleClient.getPriceHistory('samplegift');
  assert.equal(synthetic, true);
  const calls = [];
  const waits = [];
  // The SDK enforces a shared cooldown, so the fake delay must advance its clock.
  let now = Date.parse('2026-01-05T00:00:00Z');
  t.mock.method(Date, 'now', () => now);
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), method: init?.method ?? 'GET' });
    if (calls.length === 1) return Response.json({}, { status: 429, headers: { 'Retry-After': '5' } });
    return Response.json(history);
  };
  const client = createClient({ maxRetries: 0, fetchImpl });
  const result = await withBackoff(async () => {
    try {
      return await runRead(['prices', 'samplegift'], client);
    } catch (error) {
      assert.ok(error instanceof HttpError);
      throw error;
    }
  }, ms => {
    now += ms;
    waits.push(ms);
  });
  const read = { url: 'https://vernt.app/api/v1/market/gifts/samplegift', method: 'GET' };
  assert.deepEqual(calls, [read, read]);
  assert.deepEqual(waits, [5000]);
  assert.equal(result.stats.median, 2.1);
  assert.equal(result.missing, 1);
});


test('installed SDK accepts the synthetic catalog, market and wallet fixtures', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected external request'));
  const { createClient } = await import('@vernt-app/sdk');
  const { readWallet } = await import('../examples/wallet.mjs');
  const options = { network: 'mainnet' };
  const address = '-'.repeat(48); // URL-safe shape only, never sent to any service.
  const responses = [
    await sampleClient.listGifts(),
    await sampleClient.getGift('samplegift'),
    await sampleClient.getMarketSnapshot(),
    await sampleClient.getMarketActivity('24h'),
    { ...await sampleClient.getWalletActivity('synthetic-wallet', options), address },
    { ...await sampleClient.getTransactions('synthetic-wallet', options), subject: address },
  ];
  const client = createClient({
    maxRetries: 0,
    fetchImpl: async () => Response.json(responses.shift()),
  });
  assert.equal((await runRead(['gifts'], client)).preview[0].slug, 'samplegift');
  assert.equal((await runRead(['gift', 'samplegift'], client)).traits.models, 1);
  assert.equal((await runRead(['snapshot'], client)).returned, 1);
  assert.equal((await runRead(['activity'], client)).volume, null);
  const summary = await readWallet(address, client);
  assert.equal(summary.operationsChecked, 2);
  assert.equal(summary.returnedTransactions, 1);
  assert.equal(responses.length, 0);
});
