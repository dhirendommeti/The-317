import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { build } from 'esbuild';
/* Bundle the way Netlify does, so the JSON import resolves */
const out = mkdtempSync('/tmp/m-') + '/m.mjs';
await build({ entryPoints: [new URL('../netlify/lib/market.mjs', import.meta.url).pathname], bundle: true, format: 'esm', platform: 'node', outfile: out });
const m = await import(out);

function fakeStore() {
  const d = new Map(); let n = 0;
  return { d,
    async get(k) { return d.has(k) ? structuredClone(d.get(k).data) : null; },
    async getWithMetadata(k) { return d.has(k) ? structuredClone(d.get(k)) : null; },
    async setJSON(k, v, o = {}) { const c = d.get(k); if ((o.onlyIfNew && c) || (o.onlyIfMatch && c?.etag !== o.onlyIfMatch)) return { modified: false }; d.set(k, { data: structuredClone(v), etag: 'e' + ++n }); return { modified: true }; } };
}
const quote = { c: 10, dp: 1, h: 11, l: 9, t: 1 };
const OPEN = Date.parse('2026-12-29T15:00:00-05:00'), NIGHT = Date.parse('2026-12-29T22:00:00-05:00'), SAT = Date.parse('2027-01-02T12:00:00-05:00');

test('clock handles trading hours, nights, weekends and summer time', () => {
  assert.ok(m.tradingNow(OPEN)); assert.ok(!m.tradingNow(NIGHT)); assert.ok(!m.tradingNow(SAT));
  assert.ok(m.tradingNow(Date.parse('2027-07-06T09:31:00-04:00'))); assert.ok(!m.tradingNow(Date.parse('2027-07-06T09:29:00-04:00')));
});
test('100 visitors at once cause one refresh of 30 calls', async () => {
  const store = fakeStore(); let calls = 0; const call = async () => { calls++; return quote; };
  await Promise.all(Array.from({ length: 100 }, () => m.refreshQuotes({ store, call, now: OPEN })));
  assert.equal(calls, 30);
});
test('every company is covered within three minutes', async () => {
  const store = fakeStore(), call = async () => quote;
  for (let i = 0; i < 3; i++) await m.refreshQuotes({ store, call, now: OPEN + i * 60_000 });
  assert.equal(Object.keys(await store.get('quotes')).length, m.SYMBOLS.length);
});
test('no calls overnight once the close is saved', async () => {
  const store = fakeStore(); let calls = 0; const call = async () => { calls++; return quote; };
  for (let i = 0; i < 6; i++) await m.refreshQuotes({ store, call, now: NIGHT + i * 60_000 });
  assert.equal(calls, m.SYMBOLS.length);
  await m.refreshQuotes({ store, call, now: Date.parse('2026-12-30T08:00:00-05:00') });
  assert.equal(calls, m.SYMBOLS.length);
});
test('an outage keeps saved prices and their original time', async () => {
  const store = fakeStore();
  for (let i = 0; i < 3; i++) await m.refreshQuotes({ store, call: async () => quote, now: OPEN + i * 60_000 });
  const before = await store.get('quotes');
  await m.refreshQuotes({ store, call: async () => { throw new Error('429'); }, now: OPEN + 10 * 60_000 });
  assert.deepEqual(await store.get('quotes'), before);
});
test('the key goes in a header, never the address', async () => {
  let seen; await m.finnhub('SECRET', async (u, o) => { seen = [u, o]; return { ok: true, json: async () => quote }; })('quote', { symbol: 'LLY' });
  assert.ok(!seen[0].includes('SECRET')); assert.equal(seen[1].headers['X-Finnhub-Token'], 'SECRET');
});
test('deal news keeps deals and drops stock tips and bad links', async () => {
  const store = fakeStore();
  const call = async (p, q) => q.symbol !== 'LLY' ? [{ headline: 'Tesla merger talks resume', url: 'https://x.co', datetime: 9 }] : [{ headline: 'Lilly to acquire Widget', url: 'https://x.co', datetime: 5 }, { headline: 'Lilly merger: 3 stocks to buy', url: 'https://x.co', datetime: 6 }, { headline: 'Lilly bad merger', url: 'javascript:alert(1)', datetime: 7 }];
  const d = await m.refreshDealNews({ store, call, now: OPEN });
  assert.deepEqual([...new Set(Object.values(d).flatMap(x => x.items.map(i => i.headline)))], ['Lilly to acquire Widget']);
});
