/* One shared copy of market data for every visitor, kept in Netlify Blobs.
   Finnhub's free key allows 60 calls a minute, so each refresh takes the
   oldest entries first and only one refresh can run at a time:
   30 quotes + 10 news lookups a minute leaves room for clicks on Movers. */
import symbols from './symbols.json';
import companies from './companies.json';

export const SYMBOLS = symbols;
export const COMPANIES = companies;
const MINUTE = 60_000, QUOTES_PER_RUN = 30, NEWS_PER_RUN = 10;

export function easternClock(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(now)).map(x => [x.type, x.value]));
  return { weekend: p.weekday === 'Sat' || p.weekday === 'Sun', minutes: +p.hour * 60 + +p.minute };
}
/* Trading hours plus 20 minutes, so closing prices are picked up */
export const tradingNow = now => { const c = easternClock(now); return !c.weekend && c.minutes >= 570 && c.minutes < 980; };
/* The last moment prices could have changed */
export function lastActive(now) {
  let t = now;
  while (!tradingNow(t)) t -= 5 * MINUTE;
  return t;
}
export const quoteIsOld = (q, now) => !q || (tradingNow(now) ? now - q.at > 90_000 : q.at < lastActive(now) - 5 * MINUTE);

async function batches(list, size, fn) {
  const out = [];
  for (let i = 0; i < list.length; i += size) {
    out.push(...await Promise.all(list.slice(i, i + size).map(fn)));
    if (i + size < list.length) await new Promise(r => setTimeout(r, 250));
  }
  return out;
}

export function finnhub(key, fetchFn = fetch) {
  return async (path, params) => {
    const r = await fetchFn(`https://finnhub.io/api/v1/${path}?${new URLSearchParams(params)}`, { headers: { 'X-Finnhub-Token': key }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('Finnhub ' + r.status);
    return r.json();
  };
}

/* Claims the next refresh slot; false means another request already has it */
async function claim(store, name, now) {
  const key = 'lock-' + name;
  const cur = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
  if (cur && now - cur.data.at < 55_000) return false;
  const res = await store.setJSON(key, { at: now }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
  return res.modified;
}

export async function refreshQuotes({ store, call, now = Date.now() }) {
  const data = await store.get('quotes', { type: 'json', consistency: 'strong' }) || {};
  const due = SYMBOLS.filter(s => quoteIsOld(data[s], now)).sort((a, b) => (data[a]?.at || 0) - (data[b]?.at || 0)).slice(0, QUOTES_PER_RUN);
  if (!due.length || !await claim(store, 'quotes', now)) return data;
  let ok = 0;
  await batches(due, 6, async s => {
    try {
      const q = await call('quote', { symbol: s });
      if (!(q.c > 0) || typeof q.dp !== 'number') return;
      data[s] = { price: q.c, pct: q.dp, high: q.h, low: q.l, traded: q.t * 1000, at: now };
      ok++;
    } catch { /* keep the last saved price */ }
  });
  if (ok) await store.setJSON('quotes', data);
  return data;
}

const DEAL = /\bacquisition of\b|\bto acquire\b|\bacquired by\b|\bacquires\b|\bmerger\b|\bmerges with\b|\bbuyout\b|\bspin[\s-]?off\b|\bdefinitive agreement\b|\bdivest|\btakeover\b/i;
const NOT_DEAL = /stocks? to buy|reasons? to buy|good stock to buy|buy now|upgrades?.*to buy|price target|best .* stocks|buy according|still .* buy|too late to buy|time to buy|(reduces?|boosts?|increases?|decreases?) (its )?stake/i;
/* Finnhub files plenty of stories under companies they never mention, so a
   headline has to name the company. These are the names headlines really use
   where the first word of ours would miss or match too much. */
const NAMES = {
  LLY: 'Lilly', STLD: 'Steel Dynamics', SPG: 'Simon', DE: 'Deere', ADM: 'ADM|Archer-Daniels', FITB: 'Fifth Third', PG: 'P&G|Procter', MMM: '3M', USB: 'U\\.S\\. Banc(?:orp)?|U\\.S\\. Bank', NTRS: 'Northern Trust',
  DOW: '^Dow(?! Jones| Dips| Falls| Rises| Slips| Drops| Gains)|Dow Inc|Dow Chemical', ITW: 'Illinois Tool|ITW', MCD: 'McDonald', CAG: 'Conagra', GWW: 'Grainger', AEP: 'American Electric|AEP', OC: 'Owens Corning', CLF: 'Cliffs',
  GM: 'GM|General Motors', GIS: 'General Mills', BBY: 'Best Buy', HOG: 'Harley', JCI: 'Johnson Controls', HRB: 'H&R Block', PFG: 'Principal Financial|Principal®|PFG', CASY: 'Casey', 'BRK-B': 'Berkshire', UNP: 'Union Pacific', YUM: 'Yum|YUM', 'BF-B': 'Brown-Forman',
};
const named = Object.fromEntries(companies.map(c => [c.sym, new RegExp('(?<![A-Za-z0-9])(' + (NAMES[c.sym] || c.name.split(/[ -]/)[0]) + ')(?![a-z])')]));
export const mentions = (headline, sym) => named[sym].test(headline);
const day = t => new Date(t).toISOString().slice(0, 10);
const slim = (n, sym) => ({ sym, headline: String(n.headline || ''), url: String(n.url || ''), source: String(n.source || ''), datetime: n.datetime });
export function dedupe(items) {
  const seen = new Set();
  return items.filter(n => n.headline && /^https?:\/\//.test(n.url)).sort((a, b) => b.datetime - a.datetime).filter(n => { const k = n.headline.toLowerCase().slice(0, 40); return !seen.has(k) && seen.add(k); });
}

export async function refreshDealNews({ store, call, now = Date.now() }) {
  const data = await store.get('deal-news', { type: 'json', consistency: 'strong' }) || {};
  const due = SYMBOLS.filter(s => !data[s] || now - data[s].at > 45 * MINUTE).sort((a, b) => (data[a]?.at || 0) - (data[b]?.at || 0)).slice(0, NEWS_PER_RUN);
  if (!due.length || !await claim(store, 'news', now)) return data;
  let ok = 0;
  await batches(due, 5, async s => {
    try {
      const list = await call('company-news', { symbol: s, from: day(now - 120 * 1440 * MINUTE), to: day(now) });
      data[s] = { at: now, items: dedupe(list.map(n => slim(n, s))).filter(n => mentions(n.headline, s) && DEAL.test(n.headline) && !NOT_DEAL.test(n.headline)).slice(0, 8) };
      ok++;
    } catch { /* keep earlier headlines */ }
  });
  if (ok) await store.setJSON('deal-news', data);
  return data;
}

export async function companyNews({ call, sym, now = Date.now() }) {
  return dedupe((await call('company-news', { symbol: sym, from: day(now - 30 * 1440 * MINUTE), to: day(now) })).map(n => slim(n, sym))).slice(0, 6);
}

export function json(body, seconds, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    'Content-Type': 'application/json',
    'Cache-Control': seconds ? 'public, max-age=0, must-revalidate' : 'no-store',
    ...(seconds ? { 'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${seconds}, stale-while-revalidate=${seconds}` } : {}),
  } });
}
