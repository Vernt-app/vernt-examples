import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { priceSummary } from '../examples/prices.mjs';
import { compareWatchlist } from '../examples/watchlist.mjs';
import { handleUpdate } from '../examples/bot.mjs';
import { readWallet } from '../examples/wallet.mjs';
import { withBackoff } from '../examples/rate-limit.mjs';
import { runRead } from '../examples/live.mjs';
import { sampleClient, snapshots } from '../fixtures/client.mjs';

test('price statistics preserve zero, omit gaps and report partial coverage', () => {
  const report = priceSummary({
    unit: 'GRAM', points: [{ floor: null }, { floor: 2 }, { floor: 0 }],
  });
  assert.equal(report.missing, 1);
  assert.deepEqual(report.stats, { count: 2, minimum: 0, median: 1, maximum: 2 });
  assert.equal(priceSummary({ points: [{ floor: null }] }).stats, null);
  assert.throws(() => priceSummary({ points: [{ floor: -1 }] }));
});

test('the watchlist skips stale, unavailable and incomparable observations', () => {
  const [before, after] = snapshots;
  const watched = ['samplegift', 'absent'];
  assert.deepEqual(compareWatchlist(watched, before, after), [{
    slug: 'samplegift', from: '2.40', to: '2.60', currency: 'GRAM',
    marketplace: 'Example', observedAt: '2026-01-04T00:00:00Z',
  }]);
  assert.deepEqual(compareWatchlist(watched, before, { ...after, stale: true }), []);
  assert.deepEqual(compareWatchlist(watched, after, before), []);
  for (const change of [{ currency: 'USD' }, { marketplace: 'Other' },
    { basis: 'other' }, { amount: '2.4' }, null]) {
    const next = structuredClone(after);
    const item = next.collections[0];
    item.floor = change && { ...item.floor, ...change };
    assert.deepEqual(compareWatchlist(watched, before, next), []);
  }
});

test('bot returns a plain reply for one command without exposing update data', async () => {
  const message = { text: '/floor samplegift', chat: { id: 42 }, from: { id: 73 } };
  const reply = await handleUpdate({ message }, sampleClient);
  assert.equal(reply.chat_id, 42);
  assert.match(reply.text, /2\.60 GRAM/);
  assert.match(reply.text, /2026-01-04/);
  assert.equal(reply.parse_mode, undefined);
  assert.equal(await handleUpdate({ message: { ...message, text: '/floor ../secret' } }, {}), null);
  assert.equal(await handleUpdate({}, {}), null);
  const stale = { getMarketSnapshot: async () => ({ ...snapshots[1], stale: true }) };
  assert.match((await handleUpdate({ message }, stale)).text, /unavailable/i);
});

test('wallet summary is scoped to mainnet and omits address and transaction identifiers', async () => {
  const result = await readWallet('synthetic-wallet', sampleClient);
  assert.equal(result.network, 'mainnet');
  assert.equal(result.operationsChecked, 2);
  assert.equal(result.returnedTransactions, 1);
  assert.doesNotMatch(JSON.stringify(result), /synthetic-wallet|synthetic-hash/);
});

test('rate limiting respects retry hints and uses increasing delays on temporary failures', async () => {
  const waits = [];
  const failures = [{ status: 429, retryAfterMs: 3500 }, { status: 503 }];
  const output = await withBackoff(async () => {
    if (failures.length) throw failures.shift();
    return 'ok';
  }, ms => waits.push(ms));
  assert.equal(output, 'ok');
  assert.deepEqual(waits, [3500, 4000]);
});

test('backoff stops on permanent failures, long delays and exhausted attempts', async () => {
  for (const [failure, expected] of [[{ status: 401 }, 1], [{ status: 429, retryAfterMs: 90000 }, 1],
    [{ status: 503 }, 3], [new TypeError(), 1]]) {
    let calls = 0;
    await assert.rejects(withBackoff(async () => {
      calls++;
      throw failure;
    }, () => {}), error => error === failure);
    assert.equal(calls, expected);
  }
});

test('explicit reads use one selected SDK method and omit a supplied wallet address', async () => {
  const result = await runRead(['wallet', 'synthetic-wallet'], {
    getWalletActivity: sampleClient.getWalletActivity,
  });
  assert.equal(result.operationsChecked, 2);
  assert.doesNotMatch(JSON.stringify(result), /synthetic-wallet/);
  assert.equal((await runRead(['prices', 'samplegift'], sampleClient)).stats.median, 2.1);
  await assert.rejects(runRead(['unsupported'], {}));
  await assert.rejects(runRead(['prices'], {}));
});

for (const command of ['node', 'prices', 'watchlist', 'wallet', 'bot', 'rate-limit']) {
  test(command + ' CLI runs offline with labeled synthetic output', () => {
    const output = execFileSync(process.execPath, ['examples/run.mjs', command], { encoding: 'utf8' });
    const parsed = JSON.parse(output);
    assert.equal(parsed.synthetic, true);
    assert.ok(parsed.result);
  });
}


test('one-shot SDK examples retain null activity and launch prices', async () => {
  const page = await runRead(['gifts'], sampleClient);
  assert.deepEqual(page.preview, [{ slug: 'samplegift', name: 'Sample Gift', observedAt: '2026-01-05T00:00:00Z' }]);
  const gift = await runRead(['gift', page.preview[0].slug], sampleClient);
  assert.equal(gift.launchStars, null);
  assert.deepEqual(gift.traits, { models: 1, symbols: 0, backdrops: 0 });
  const activity = await runRead(['activity'], sampleClient);
  assert.equal(activity.volume, null);
  assert.equal(activity.sales, 3);
  assert.equal((await runRead(['snapshot'], sampleClient)).returned, 1);
});

test('the watchlist preserves decimal precision, deduplicates slugs and respects unavailable floors', () => {
  const [before, after] = structuredClone(snapshots);
  const watched = ['samplegift', 'samplegift'];
  before.collections[0].floor.amount = '2.400000000000000001';
  after.collections[0].floor.amount = '2.400000000000000002';
  const changes = compareWatchlist(watched, before, after);
  assert.equal(changes.length, 1);
  assert.equal(changes[0].from, '2.400000000000000001');
  assert.equal(changes[0].to, '2.400000000000000002');
  for (const invalid of ['-2', 'NaN', '1e99', '', 3, null]) {
    after.collections[0].floor.amount = invalid;
    assert.deepEqual(compareWatchlist(watched, before, after), []);
  }
});

test('a malformed or non-text bot update is ignored before reading market data', async () => {
  assert.equal(await handleUpdate(null, {}), null);
  const message = { text: ['/floor samplegift'], chat: { id: 1 } };
  assert.equal(await handleUpdate({ message }, {}), null);
});


test('unknown trait counts stay null while reported empty arrays count as zero', async () => {
  const discovery = { slug: 'samplegift', name: 'Sample Gift' };
  const client = { getGift: async () => ({ discovery, symbols: [] }) };
  const gift = await runRead(['gift', 'samplegift'], client);
  assert.deepEqual(gift.traits, { models: null, symbols: 0, backdrops: null });
});
