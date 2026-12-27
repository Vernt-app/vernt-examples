import { pathToFileURL } from 'node:url';
import { inspectGift, listPreview, recentActivity } from './node.mjs';
import { priceSummary } from './prices.mjs';
import { walletCoverage } from './wallet.mjs';

// Each command makes one read. No polling, persistence, wallet connection or signing.
export async function runRead(args, client) {
  const [command, subject] = args;
  if (args.length === 1) {
    if (command === 'gifts') return listPreview(client);
    if (command === 'activity') return recentActivity(client);
    if (command === 'snapshot') {
      const { source, observedAt, stale, collections } = await client.getMarketSnapshot();
      return { source, observedAt, stale, returned: collections.length };
    }
  }
  if (args.length === 2 && subject?.trim()) {
    if (command === 'wallet') return walletCoverage(subject, client);
    if (command === 'gift') return inspectGift(subject, client);
    if (command === 'prices') return priceSummary(await client.getPriceHistory(subject));
  }
  throw new RangeError('Expected gifts, gift SLUG, prices SLUG, activity, snapshot or wallet ADDRESS');
}

async function main() {
  const { createClient, HttpError } = await import('@vernt-app/sdk');
  try {
    const result = await runRead(process.argv.slice(2), createClient({ maxRetries: 0 }));
    console.log(JSON.stringify({ source: 'VERNT public API', result }, null, 2));
  } catch (error) {
    if (error instanceof HttpError) {
      console.error('HTTP request failed.', { status: error.status, retryAfterMs: error.retryAfterMs });
    } else {
      console.error('Read failed. Check the command, public identifier and network.');
    }
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error('Cannot load the SDK. Follow the optional installation steps in README.md.');
    process.exitCode = 1;
  });
}
