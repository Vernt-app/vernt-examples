import { sampleClient as client, snapshots } from '../fixtures/client.mjs';
import { handleUpdate } from './bot.mjs';
import { inspectGift, listPreview, recentActivity } from './node.mjs';
import { priceSummary } from './prices.mjs';
import { simulateBackoff } from './rate-limit.mjs';
import { readWallet } from './wallet.mjs';
import { compareWatchlist } from './watchlist.mjs';

const demos = {
  async node() {
    const catalog = await listPreview(client);
    const gift = await inspectGift(catalog.preview[0].slug, client);
    return { catalog, gift, market: await recentActivity(client) };
  },
  prices: async () => priceSummary(await client.getPriceHistory('samplegift')),
  bot: () => handleUpdate({ message: { text: '/floor samplegift', chat: { id: 42 } } }, client),
  wallet: () => readWallet('synthetic-wallet', client),
  watchlist: () => compareWatchlist(['samplegift', 'other'], ...snapshots),
  'rate-limit': simulateBackoff,
};

const example = process.argv[2];
if (!Object.hasOwn(demos, example)) throw new RangeError('Select a documented example');
const result = await demos[example]();
console.log(JSON.stringify({ synthetic: true, example, result }, null, 2));
