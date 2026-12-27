import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createPreview } from '../mini-app/server.mjs';
import { loadSummary } from '../mini-app/view.mjs';

test('each preview starts loading and finishes ready, empty or failed', async () => {
  for (const [points, state] of [[[{ floor: 1 }], 'ready'], [[], 'empty'], [[{ floor: null }], 'empty'], [null, 'error']]) {
    const updates = [];
    await loadSummary(async () => ({ synthetic: true, points }), update => updates.push(update));
    assert.deepEqual(updates.map(update => update.state), ['loading', state]);
    if (state === 'ready') assert.equal(updates[1].report.stats.median, 1);
  }
  const updates = [];
  await loadSummary(async () => ({ points: [{ floor: 1 }] }), update => updates.push(update));
  assert.equal(updates.at(-1).state, 'error');
});

test('loopback preview only serves the app and synthetic history', async t => {
  const server = createPreview().listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const read = path => fetch('http://127.0.0.1:' + server.address().port + path);
  const page = await read('/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-security-policy'), /connect-src 'self'/);
  assert.match(await page.text(), /role="status"/);
  assert.equal((await (await read('/history.json')).json()).synthetic, true);
  assert.equal((await read('/.git/config')).status, 404);
  assert.equal((await read('/examples/live.mjs')).status, 404);
});
