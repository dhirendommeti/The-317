import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { build } from 'esbuild';
const bundle = async f => { const out = mkdtempSync('/tmp/r-') + '/m.mjs'; await build({ entryPoints: [new URL('../netlify/lib/' + f, import.meta.url).pathname], bundle: true, format: 'esm', platform: 'node', outfile: out }); return import(out); };
const m = await bundle('recap.mjs'), { mentions, COMPANIES } = await bundle('market.mjs');

const NOW = Date.parse('2026-12-29T16:25:00-05:00'), CLOSE = Date.parse('2026-12-29T16:00:00-05:00');
const quotes = Object.fromEntries(COMPANIES.map((c, i) => [c.sym, { price: 50, pct: i % 2 ? 0.3 : -0.2, traded: CLOSE, at: NOW }]));
Object.assign(quotes.WHR, { price: 20.47, pct: -9.4648 }); Object.assign(quotes.MPC, { price: 376.57, pct: 3.0626 });
const facts = m.buildFacts(quotes, -0.34, NOW);
const heads = [{ id: 'h1', sym: 'WHR', headline: 'Whirlpool cuts outlook', source: 'Yahoo', url: 'https://x.co' }];
const draft = (a, b = 'Marathon Petroleum led at +3.06%.', source = null) => ({ headline: 'Whirlpool did the damage', paragraphs: [{ text: a, source }, { text: b, source: null }] });
const fails = (d, re) => assert.match(m.check(d, facts, heads).join('; '), re);
function store(seed) { const d = new Map(Object.entries(seed)); return { d, get: async k => structuredClone(d.get(k) ?? null), setJSON: async (k, v) => { d.set(k, v); return { modified: true }; } }; }
const call = async (p, q) => p === 'quote' ? { dp: -0.34, t: CLOSE / 1000 } : [];
const research = async () => ({ notes: 'Whirlpool cut its outlook.', sources: [{ id: 's1', url: 'https://x.co/a', title: 'Whirlpool cuts outlook', name: 'x.co', quotes: [] }] });

test('a correct draft passes', () => assert.deepEqual(m.check(draft('Whirlpool fell 9.5% to $20.47. The S&P 500 slipped 0.34%.'), facts, heads), []));
test('made-up and misplaced numbers are rejected', () => {
  fails(draft('Whirlpool fell 9.7% today.'), /number 9.7%/);
  fails(draft('Whirlpool fell to $21.10.'), /number \$21.10/);
  fails(draft('Whirlpool gained +9.46% today.'), /number \+9.46%/);
  fails(draft('Whirlpool rose 3.06% today.'), /number 3.06%/);
  fails(draft('It is down 71% this year.'), /number 71%/);
});
test('a reason needs a real headline', () => {
  fails(draft('Whirlpool fell because demand is weak.'), /unsourced/);
  fails(draft('Whirlpool fell because it cut its outlook.', undefined, 'h9'), /source h9/);
  assert.deepEqual(m.check(draft('Whirlpool fell because it cut its outlook.', undefined, 'h1'), facts, heads), []);
});
test('dashes, advice and overlong drafts are rejected', () => {
  fails(draft('Whirlpool fell — hard.'), /punctuation/); fails(draft('Investors should buy Whirlpool.'), /advice/); fails(draft('x'.repeat(400)), /length/); fails({}, /headline/);
});
test('nothing is written before the close, on holidays, or with prices missing', () => {
  assert.equal(m.buildFacts(quotes, 0, Date.parse('2026-12-29T15:25:00-05:00')), null);
  assert.equal(m.buildFacts(quotes, 0, Date.parse('2027-01-01T16:25:00-05:00')), null);
  const { WHR, ...missing } = quotes; assert.equal(m.buildFacts(missing, 0, NOW), null);
});
test('one recap a day, and a rejected draft is never saved', async () => {
  const s = store({ quotes }); let asks = 0;
  const good = async () => { asks++; return draft('Whirlpool fell 9.5%.'); };
  assert.match(await m.writeRecap({ store: s, call, research, ask: async () => draft('Whirlpool fell 88%.'), now: NOW }), /rejected/);
  assert.ok(!s.d.has('recap'));
  assert.equal(await m.writeRecap({ store: s, call, research, ask: good, now: NOW }), 'written');
  assert.equal(await m.writeRecap({ store: s, call, research, ask: good, now: NOW }), 'already written');
  assert.equal(asks, 1); assert.equal(s.d.get('recap').date, '2026-12-29');
});
test('the writing request is well formed and keeps the key out of the body', async () => {
  let seen; const ask = m.writer('SECRET', async (u, o) => { seen = o; return { ok: true, json: async () => ({ content: [{ type: 'thinking' }, { type: 'text', text: '{"headline":"x","paragraphs":[]}' }] }) }; });
  assert.equal((await ask('hi')).headline, 'x'); assert.equal(seen.headers['x-api-key'], 'SECRET'); assert.ok(!seen.body.includes('SECRET'));
});
test('research searches the web, resumes when paused, and keeps only cited pages', async () => {
  const cite = url => ({ type: 'web_search_result_location', url, title: 'T', cited_text: 'q' }), bodies = [];
  const replies = [{ stop_reason: 'pause_turn', content: [{ type: 'web_search_tool_result', content: [{ url: 'https://uncited.co' }] }] }, { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Weak demand.', citations: [cite('https://www.a.co/1'), cite('https://www.a.co/1'), cite('http://bad.co')] }] }];
  const out = await m.researcher('K', async (u, o) => { bodies.push(JSON.parse(o.body)); return { ok: true, json: async () => replies[bodies.length - 1] }; })([facts.biggest], '2026-12-29');
  assert.equal(bodies[0].tools[0].name, 'web_search'); assert.equal(bodies[1].messages.length, 2);
  assert.deepEqual(out.sources.map(x => [x.id, x.name]), [['s1', 'a.co']]); assert.equal(out.notes, 'Weak demand.');
});
test('headlines must name the company', () => {
  for (const [s, h] of [['F', 'Tesla merger talks resume'], ['SPG', 'Macerich Acquires Westland Mall for $125M'], ['CME', 'Intercontinental Expands With MarketAxess Buyout'], ['ALL', 'Atlantic Lithium drops as takeover vote delayed'], ['DOW', 'Dow Dips Amid Tesla Merger Drama']]) assert.ok(!mentions(h, s), h);
  for (const [s, h] of [['UNP', 'Union Pacific fumbles latest STB directives for Norfolk Southern merger'], ['PGR', 'Progressive to acquire Fetch Pet Insurance'], ['GM', 'GM to acquire factory in Brazil'], ['CASY', 'Casey’s to acquire 20-store Oklahoma chain'], ['MPC', 'CVR Energy to acquire two US refineries from Marathon for $4.2bn'], ['SPG', 'Simon Agrees To Acquire University Village'], ['ABBV', 'AbbVie-Raynovent Obesity Drug Deal Cools Takeover Talk']]) assert.ok(mentions(h, s), h);
  for (const c of COMPANIES) assert.ok(mentions(c.name + ' to acquire Widget', c.sym), c.sym);
});
