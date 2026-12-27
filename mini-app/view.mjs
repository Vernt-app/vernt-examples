import { priceSummary } from '../examples/prices.mjs';

export async function loadSummary(readHistory, render) {
  render({ state: 'loading' });
  let update;
  try {
    const history = await readHistory();
    if (history.synthetic !== true) throw new Error('Expected synthetic history');
    const report = priceSummary(history);
    update = report.stats
      ? { state: 'ready', report, points: history.points }
      : { state: 'empty' };
  } catch {
    update = { state: 'error' };
  }
  render(update);
}
