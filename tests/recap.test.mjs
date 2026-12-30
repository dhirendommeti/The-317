import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { build } from 'esbuild';
const bundle = async f => { const out = mkdtempSync('/tmp/r-') + '/m.mjs'; await build({ entryPoints: [new URL('../netlify/lib/' + f, import.meta.url).pathname], bundle: true, format: 'esm', platform: 'node', outfile: out }); return import(out); };
const m = await import('../scripts/recap.mjs'), { mentions } = await bundle('market.mjs'), { COMPANIES } = m;

const NOW = Date.parse('2026-12-29T16:25:00-05:00'), CLOSE = Date.parse('2026-12-29T16:00:00-05:00');
const quotes = Object.fromEntries(COMPANIES.map((c, i) => [c.sym, { price: 50, pct: i % 2 ? 0.3 : -0.2, traded: CLOSE, at: NOW }]));
Object.assign(quotes.WHR, { price: 20.47, pct: -9.4648 }); Object.assign(quotes.MPC, { price: 376.57, pct: 3.0626 });
const facts = m.buildFacts(quotes, -0.34, NOW, 'close');
const SRC = { name: 'x.co', url: 'https://x.co/a' };
const draft = (a, b = 'Marathon Petroleum led at +3.06%.', source = null) => ({ headline: 'Whirlpool did the damage', paragraphs: [{ text: a, source }, { text: b, source: null }] });
const fails = (d, re) => assert.match(m.check(d, facts).join('; '), re);

test('a correct draft passes', () => assert.deepEqual(m.check(draft('Whirlpool fell 9.5% to $20.47. The S&P 500 slipped 0.34%.'), facts), []));
test('made-up and misplaced numbers are rejected', () => {
  fails(draft('Whirlpool fell 9.7% today.'), /number 9.7%/);
  fails(draft('Whirlpool fell to $21.10.'), /number \$21.10/);
  fails(draft('Whirlpool gained +9.46% today.'), /number \+9.46%/);
  fails(draft('Whirlpool rose 3.06% today.'), /number 3.06%/);
  fails(draft('It is down 71% this year.'), /number 71%/);
});
test('a reason needs a source', () => {
  fails(draft('Whirlpool fell because demand is weak.'), /unsourced/);
  fails(draft('Whirlpool fell because it cut its outlook.', undefined, { name: 'x', url: 'javascript:alert(1)' }), /source/);
  assert.deepEqual(m.check(draft('Whirlpool fell because it cut its outlook.', undefined, SRC), facts), []);
});
test('dashes, advice and overlong drafts are rejected', () => {
  fails(draft('Whirlpool fell — hard.'), /punctuation/); fails(draft('Investors should buy Whirlpool.'), /advice/); fails(draft('x'.repeat(400)), /length/); fails({}, /headline/);
});
test('no facts before the close, on holidays, or with prices missing or stale', () => {
  const at = t => Date.parse(t), live = t => Object.fromEntries(Object.entries(quotes).map(([k, q]) => [k, { ...q, traded: at(t) - 60_000, at: at(t) - 60_000 }]));
  assert.equal(m.buildFacts(quotes, 0, at('2026-12-29T15:25:00-05:00'), 'close'), null);
  assert.equal(m.buildFacts(quotes, 0, at('2027-01-01T16:25:00-05:00'), 'close'), null);
  assert.equal(m.buildFacts(quotes, 0, at('2027-01-01T12:25:00-05:00'), 'midday'), null);
  const { WHR, ...missing } = quotes; assert.equal(m.buildFacts(missing, 0, NOW, 'close'), null);
  const noon = '2026-12-30T12:24:00-05:00', summer = '2027-07-07T12:24:00-04:00';
  assert.equal(m.buildFacts(live(noon), 0, at(noon), 'midday').session, 'midday');
  assert.equal(m.buildFacts(live(summer), 0, at(summer), 'midday').date, '2027-07-07');
  assert.equal(m.buildFacts(live(noon), 0, at(noon) + 20 * 60_000, 'midday'), null);
  assert.equal(m.buildFacts(live(noon), 0, at(noon), 'close'), null);
});
test('the saved recap has what the page needs', () => {
  const r = m.finish(draft('Whirlpool fell because it cut its outlook.', undefined, SRC), facts);
  assert.equal(r.date, '2026-12-29'); assert.equal(r.at, CLOSE); assert.deepEqual(r.paragraphs[0].source, SRC); assert.equal(r.stats.without.name, 'Whirlpool');
});
test('headlines must name the company', () => {
  for (const [s, h] of [['F', 'Tesla merger talks resume'], ['SPG', 'Macerich Acquires Westland Mall for $125M'], ['CME', 'Intercontinental Expands With MarketAxess Buyout'], ['ALL', 'Atlantic Lithium drops as takeover vote delayed'], ['DOW', 'Dow Dips Amid Tesla Merger Drama']]) assert.ok(!mentions(h, s), h);
  for (const [s, h] of [['UNP', 'Union Pacific fumbles latest STB directives for Norfolk Southern merger'], ['PGR', 'Progressive to acquire Fetch Pet Insurance'], ['GM', 'GM to acquire factory in Brazil'], ['CASY', 'Casey’s to acquire 20-store Oklahoma chain'], ['MPC', 'CVR Energy to acquire two US refineries from Marathon for $4.2bn'], ['SPG', 'Simon Agrees To Acquire University Village'], ['ABBV', 'AbbVie-Raynovent Obesity Drug Deal Cools Takeover Talk']]) assert.ok(mentions(h, s), h);
  for (const c of COMPANIES) assert.ok(mentions(c.name + ' to acquire Widget', c.sym), c.sym);
});
