// A server-side Telegram handler. Return a plain sendMessage body to the caller.
export async function handleUpdate(update, client) {
  const message = update?.message;
  if (typeof message?.text !== 'string' || !Number.isSafeInteger(message.chat?.id)) return null;
  const match = /^\/floor ([a-z0-9-]{1,80})$/.exec(message.text);
  if (!match) return null;

  const snapshot = await client.getMarketSnapshot();
  const floor = snapshot.collections.find(item => item.slug === match[1])?.floor;
  const text = floor && !snapshot.stale
    ? [match[1], floor.amount + ' ' + floor.currency, floor.marketplace, floor.observedAt].join(' · ')
    : 'A current floor is unavailable.';
  return { chat_id: message.chat.id, text };
}
