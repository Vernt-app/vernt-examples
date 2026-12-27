import { loadSummary } from './view.mjs';

const select = document.querySelector('#scenario');
const status = document.querySelector('#status');
const report = document.querySelector('#report');
const rows = document.querySelector('tbody');
const messages = {
  loading: 'Loading sample observations…',
  empty: 'No floor observations for this period.',
  error: 'Could not load sample prices. Choose Observations to try again.',
};

function render(update) {
  report.hidden = true;
  rows.replaceChildren();
  if (update.state !== 'ready') {
    status.textContent = messages[update.state];
    return;
  }
  const { unit, stats, fetchedAt, missing } = update.report;
  status.textContent = stats.count + ' observed floors · ' + missing + ' missing';
  document.querySelector('#median').textContent = stats.median + ' ' + unit;
  document.querySelector('#range').textContent = stats.minimum + ' – ' + stats.maximum + ' ' + unit;
  document.querySelector('#as-of').textContent = 'Sample as of ' + fetchedAt;
  for (const point of update.points) {
    const row = rows.insertRow();
    const date = document.createElement('th');
    date.scope = 'row';
    date.textContent = point.date;
    row.append(date);
    row.insertCell().textContent = point.floor === null ? 'No quote' : point.floor + ' ' + unit;
  }
  report.hidden = false;
}

async function preview() {
  const scenario = select.value;
  if (scenario === 'loading') return render({ state: 'loading' });
  select.disabled = true;
  await loadSummary(async () => {
    if (scenario === 'error') throw new Error('Simulated read failure');
    const response = await fetch('/history.json');
    if (!response.ok) throw new Error('Fixture unavailable');
    const history = await response.json();
    if (scenario === 'empty') history.points = [];
    return history;
  }, render);
  select.disabled = false;
}

select.addEventListener('change', preview);
globalThis.Telegram?.WebApp?.ready?.();
await preview();
