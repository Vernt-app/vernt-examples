import { readFile } from 'node:fs/promises';

const history = JSON.parse(await readFile(new URL('./history.json', import.meta.url), 'utf8'));
if (history.synthetic !== true) throw new Error('Synthetic history required');

const gift = {
  slug: history.collection, name: 'Sample Gift', kind: 'collection', id: 'fictional',
  firstSeen: '2026-01-01T00:00:00Z', observedAt: history.fetchedAt, aliases: [],
};

export const snapshots = history.points.slice(2, 4).map(({ date, floor }) => {
  const observedAt = date + 'T00:00:00Z';
  return {
    source: 'Synthetic market', observedAt, stale: false,
    collections: [{
      slug: gift.slug, name: gift.name,
      floor: { amount: floor.toFixed(2), currency: history.unit, marketplace: 'Example',
        observedAt, basis: 'listing' },
    }],
  };
});

function requireSample(slug) {
  if (slug !== gift.slug) throw new RangeError('Unknown sample');
}

function checkWallet(address, { network }) {
  if (network !== 'mainnet' || address !== 'synthetic-wallet') throw new RangeError('Unknown fixture');
}

// Only the fields consumed by these examples. No transport or credentials.
export const sampleClient = {
  async listGifts() { return [gift]; },
  async getGift(slug) {
    requireSample(slug);
    return { discovery: gift, models: [{ id: '1', name: 'Blue' }], symbols: [], backdrops: [] };
  },
  async getPriceHistory(slug) {
    requireSample(slug);
    return history;
  },
  async getMarketSnapshot() { return snapshots[1]; },
  async getMarketActivity() {
    return { asOf: gift.observedAt, sales: 3, volume: null, recent: [] };
  },
  async getWalletActivity(address, options) {
    checkWallet(address, options);
    return { address, network: options.network, status: 'sample',
      observedAt: gift.observedAt, coverage: { operationsChecked: 2 } };
  },
  async getTransactions(address, options) {
    checkWallet(address, options);
    return { subject: address, view: 'transactions', network: options.network, observedAt: gift.observedAt,
      entries: [{ hash: 'synthetic-hash', at: gift.observedAt, feeNano: '1', operation: 'sample' }] };
  },
};
