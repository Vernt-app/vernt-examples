import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createClient } from '../vernt-sdk/src/index.js';

export function summarize(prices) {
  if (!prices.length || prices.some(p => typeof p !== 'number' || !Number.isFinite(p) || p < 0)) {
    throw new TypeError('Expected non-empty finite non-negative prices');
  }
  const sorted = [...prices].sort((a,b) => a-b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid-1] + sorted[mid]) / 2;
  return {count: sorted.length, minimum: sorted[0], median, maximum: sorted.at(-1)};
}

export async function runDemo() {
  const fixture = JSON.parse(await readFile(new URL('./fixtures/collections.json', import.meta.url), 'utf8'));
  const client = createClient({
    baseUrl: 'https://demo.invalid',
    fetchImpl: async (url) => {
      if (url !== 'https://demo.invalid/demo/collections') return Response.json({}, {status: 404});
      return Response.json(fixture);
    }
  });
  const result = await client.get('/demo/collections');
  if (!result.synthetic) throw new Error('Expected synthetic fixture');
  return result.items.map(item => ({
    name: item.name, synthetic: true, unit: item.unit, ...summarize(item.observedPrices)
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await runDemo(), null, 2));
}
