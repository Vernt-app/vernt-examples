import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { summarize } from './examples/prices.mjs';

export { summarize };

export async function runDemo() {
  const fixture = new URL('./fixtures/collections.json', import.meta.url);
  const result = JSON.parse(await readFile(fixture, 'utf8'));
  if (!result.synthetic) throw new Error('Expected synthetic fixture');
  return result.items.map(item => ({
    name: item.name, synthetic: true, unit: item.unit, ...summarize(item.observedPrices)
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await runDemo(), null, 2));
}
