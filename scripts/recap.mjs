#!/usr/bin/env node
/* The midday and closing recaps on the Markets page.

   A scheduled Claude task does the research and writing. This file does the math
   and the checking, and everything lives on GitHub so a new recap never needs a
   Netlify deploy:
     1. The task pushes request.json to the recap-request branch.
     2. .github/workflows/recap-facts.yml runs "facts" and saves facts.json to the
        recaps branch.
     3. The task writes draft.json from those facts and runs "publish", which
        refuses any draft the facts don't support, then pushes recap.json.
     4. ticker.js reads recap.json from the recaps branch.

   node scripts/recap.mjs facts <midday|close> <id> <out.json>
   node scripts/recap.mjs publish <draft.json> <facts.json> <recap.json>        */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const list = readFileSync(new URL('../ticker.js', import.meta.url), 'utf8').match(/const STOCK_TICKERS = (\[[\s\S]*?\n\]);/)[1];
export const COMPANIES = Function('return ' + list)().map(({ sym, name, sector, state }) => ({ sym, name, sector, state }));

export const dateET = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(t));
const minutesET = t => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' }).format(new Date(t)).split(':'); return h * 60 + +m; };
const mean = list => list.reduce((s, x) => s + x.pct, 0) / list.length;
const r2 = n => Math.round(n * 100) / 100;
const slot = c => ({ sym: c.sym, name: c.name, sector: c.sector, state: c.state, pct: r2(c.pct), price: c.price });

/* Null unless every company has a price from today that suits the session, so
   holidays and outages produce nothing. */
export function buildFacts(quotes, spy, now, session) {
  const date = dateET(now), min = minutesET(now);
  const all = COMPANIES.map(c => ({ ...c, ...quotes[c.sym] }));
  if (session === 'close' ? min < 980 : min < 690 || min > 950) return null;
  if (session === 'midday' && all.some(c => !(now - c.at < 15 * 60_000))) return null;
  if (all.some(c => typeof c.pct !== 'number' || dateET(c.traded) !== date)) return null;
  const sorted = [...all].sort((a, b) => b.pct - a.pct);
  const biggest = [...all].sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))[0];
  const group = key => {
    const g = {};
    for (const c of all) (g[c[key]] ||= []).push(c);
    return Object.entries(g).filter(([, l]) => l.length >= 3).map(([name, l]) => ({ name, avg: r2(mean(l)), count: l.length })).sort((a, b) => b.avg - a.avg);
  };
  const without = test => { const l = all.filter(c => c.sym !== biggest.sym && test(c)); return l.length ? r2(mean(l)) : null; };
  const same = key => c => c[key] === biggest[key];
  return {
    session, date, at: Math.min(...all.map(c => session === 'close' ? c.traded : c.at)), total: all.length, up: all.filter(c => c.pct > 0).length, down: all.filter(c => c.pct < 0).length,
    average: r2(mean(all)), sp500: typeof spy === 'number' ? r2(spy) : null,
    leaders: sorted.slice(0, 3).map(slot), laggards: sorted.slice(-3).reverse().map(slot),
    sectors: group('sector'), states: group('state'),
    biggest: { ...slot(biggest), othersCount: all.length - 1, averageWithoutIt: without(() => true), stateAverage: r2(mean(all.filter(same('state')))), stateAverageWithoutIt: without(same('state')), sectorAverage: r2(mean(all.filter(same('sector')))), sectorAverageWithoutIt: without(same('sector')) },
  };
}

const forms = n => [Math.abs(n).toFixed(2), Math.abs(n).toFixed(1), String(Math.abs(n))];
const CAUSE = /\b(because|due to|driven by|thanks to|on news|after (it|the company|reporting|announcing)|following)\b/i;
const NO_CAUSE = /\b(nothing|no) (clear |obvious |single )?(\w+ )?(reason|trigger|news)/i;

/* Returns the reasons a draft can't run. An empty list means it can. */
export function check(draft, facts) {
  const bad = [];
  const paras = Array.isArray(draft?.paragraphs) ? draft.paragraphs : [];
  if (typeof draft?.headline !== 'string' || !draft.headline.trim() || draft.headline.length > 90) bad.push('headline');
  if (paras.length < 2 || paras.length > 4 || paras.some(p => typeof p.text !== 'string' || !p.text.trim() || p.text.length > 340)) bad.push('length');
  if (bad.length) return bad;

  const { biggest: b } = facts;
  const movers = [...facts.leaders, ...facts.laggards, b];
  const shared = [facts.average, facts.sp500, b.averageWithoutIt, b.stateAverage, b.stateAverageWithoutIt, b.sectorAverage, b.sectorAverageWithoutIt, ...facts.sectors.map(g => g.avg), ...facts.states.map(g => g.avg)].filter(n => n !== null);
  const counts = new Set([facts.total, facts.up, facts.down, b.othersCount, ...facts.sectors.map(g => g.count), ...facts.states.map(g => g.count)].map(String));
  const prices = new Set(movers.flatMap(m => [m.price.toFixed(2), String(m.price)]));

  for (const p of [{ text: draft.headline, source: null }, ...paras]) {
    if (/[—–!]/.test(p.text)) bad.push('punctuation');
    if (/\b(should (buy|sell)|undervalued|overvalued|price target|good time to)\b/i.test(p.text)) bad.push('advice');
    if (p.source && (!/^https:\/\/[^\s"<>]+$/.test(p.source.url || '') || !p.source.name || p.source.name.length > 40)) bad.push('source ' + JSON.stringify(p.source));
    if (CAUSE.test(p.text) && !NO_CAUSE.test(p.text) && !p.source) bad.push('unsourced reason');
    for (const raw of p.text.split(/(?<=[.?])\s+/)) {
      const about = movers.filter(m => raw.includes(m.name) || raw.includes(m.sym));
      let s = raw.replace(/S&P 500/g, '');
      for (const c of COMPANIES) s = s.replaceAll(c.name, '');
      /* A percentage in a sentence that names a company must be that company's, or an average */
      const pcts = [...shared, ...(about.length ? about : movers).map(m => m.pct)];
      for (const [, sign, money, num, pct] of s.matchAll(/([+\-\u2212]?)(\$?)(\d[\d,]*(?:\.\d+)?)(%?)/g)) {
        const n = num.replace(/,/g, '');
        const ok = money ? prices.has(n) : pct ? pcts.some(v => forms(v).includes(n) && (!sign || (sign === '+') === (v >= 0))) : counts.has(n);
        if (!ok) bad.push('number ' + sign + money + num + pct);
      }
    }
  }
  return bad;
}

export function finish(draft, facts) {
  const b = facts.biggest;
  return {
    session: facts.session, date: facts.date, at: facts.at, headline: draft.headline,
    paragraphs: draft.paragraphs.map(p => ({ text: p.text, ...(p.source ? { source: { name: p.source.name, url: p.source.url } } : {}) })),
    stats: { average: facts.average, sp500: facts.sp500, up: facts.up, down: facts.down, without: Math.abs(b.pct) >= 4 ? { name: b.name, average: b.averageWithoutIt } : null },
  };
}

async function main([mode, a, b, c]) {
  const read = f => JSON.parse(readFileSync(f, 'utf8'));
  if (mode === 'facts') {
    const now = Date.now();
    const { quotes } = await (await fetch('https://the-317.com/api/quotes')).json();
    const spy = await fetch('https://finnhub.io/api/v1/quote?symbol=SPY', { headers: { 'X-Finnhub-Token': process.env.FINNHUB_KEY || '' } }).then(r => r.json()).then(q => dateET(q.t * 1000) === dateET(now) ? q.dp : null).catch(() => null);
    const facts = buildFacts(quotes, spy, now, a);
    writeFileSync(c, JSON.stringify({ id: b, ...(facts || { skip: 'No complete set of prices for this session. The market may be closed.' }) }, null, 1));
  } else if (mode === 'publish') {
    const draft = read(a), facts = read(b), bad = facts.skip ? [facts.skip] : check(draft, facts);
    if (bad.length) { console.error('Not published:\n- ' + bad.join('\n- ')); process.exit(1); }
    writeFileSync(c, JSON.stringify(finish(draft, facts), null, 1));
    console.log('Checked and saved.');
  } else { console.error('Use facts or publish'); process.exit(1); }
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main(process.argv.slice(2));
