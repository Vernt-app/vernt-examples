export function summarize(prices) {
  if (!prices.length || prices.some(p => !Number.isFinite(p) || p < 0)) {
    throw new TypeError('Expected non-empty finite non-negative prices');
  }
  const sorted = [...prices].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : sorted[mid - 1] / 2 + sorted[mid] / 2;
  return { count: sorted.length, minimum: sorted[0], median, maximum: sorted.at(-1) };
}

export function priceSummary({ collection, points, unit, fetchedAt, sourceUrl }) {
  const values = points.map(point => point.floor).filter(value => value !== null);
  return {
    collection, unit, fetchedAt, sourceUrl,
    missing: points.length - values.length,
    stats: values.length ? summarize(values) : null,
  };
}
