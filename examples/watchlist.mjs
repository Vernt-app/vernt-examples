// Compare decimal strings exactly, including values beyond Number precision.
function canonicalAmount(value) {
  if (typeof value !== 'string' || !/^\d+(?:\.\d+)?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return whole.replace(/^0+(?=\d)/, '') + '.' + fraction.replace(/0+$/, '');
}

export function compareWatchlist(slugs, before, after) {
  if (before.stale || after.stale || before.source !== after.source) return [];
  const bySlug = snapshot => new Map(snapshot.collections.map(item => [item.slug, item.floor]));
  const older = bySlug(before);
  const newer = bySlug(after);
  const changes = [];
  for (const slug of new Set(slugs)) {
    const previous = older.get(slug);
    const current = newer.get(slug);
    if (!previous || !current || !(Date.parse(current.observedAt) > Date.parse(previous.observedAt))) continue;
    const { currency, marketplace, basis, observedAt } = current;
    if (previous.currency !== currency || previous.marketplace !== marketplace || previous.basis !== basis) continue;
    const from = canonicalAmount(previous.amount);
    const to = canonicalAmount(current.amount);
    if (from && to && from !== to) {
      changes.push({ slug, from: previous.amount, to: current.amount, currency, marketplace, observedAt });
    }
  }
  return changes;
}
