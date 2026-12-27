import { setTimeout as sleep } from 'node:timers/promises';

// Use a client with maxRetries: 0 so only this layer owns the retry budget.
export async function withBackoff(read, wait = sleep) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await read();
    } catch (error) {
      if (attempt >= 2 || ![429, 502, 503, 504].includes(error?.status)) throw error;
      const delay = Math.max(2000 * (2 ** attempt), error.retryAfterMs ?? 0);
      if (!Number.isFinite(delay) || delay > 30000) throw error;
      await wait(delay);
    }
  }
}

export async function simulateBackoff() {
  const responses = [
    new Response(null, { status: 429, headers: { 'Retry-After': '5' } }),
    new Response(null, { status: 503 }),
    Response.json({ available: true }),
  ];
  const delaysMs = [];
  const data = await withBackoff(async () => {
    const response = responses.shift();
    if (response.ok) return response.json();
    throw Object.assign(new Error('Simulated HTTP failure'), {
      status: response.status, retryAfterMs: Number(response.headers.get('Retry-After')) * 1000,
    });
  }, ms => delaysMs.push(ms));
  return { delaysMs, data };
}
