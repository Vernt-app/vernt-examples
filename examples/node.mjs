export async function inspectGift(slug, client) {
  const { discovery, models, symbols, backdrops, launch } = await client.getGift(slug);
  return {
    slug: discovery.slug, name: discovery.name, firstSeen: discovery.firstSeen,
    observedAt: discovery.observedAt, launchStars: launch?.stars ?? null,
    traits: {
      models: models?.length ?? null,
      symbols: symbols?.length ?? null,
      backdrops: backdrops?.length ?? null,
    },
  };
}

export async function listPreview(client) {
  const gifts = await client.listGifts();
  return { returned: gifts.length, preview: gifts.slice(0, 3).map(({ slug, name, observedAt }) =>
    ({ slug, name, observedAt })) };
}

export async function recentActivity(client) {
  const { sales, volume, asOf } = await client.getMarketActivity('24h');
  return { range: '24h', sales, volume, asOf };
}
