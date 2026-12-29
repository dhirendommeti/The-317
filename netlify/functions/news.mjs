import { getStore } from '@netlify/blobs';
import { SYMBOLS, finnhub, refreshDealNews, companyNews, dedupe, json } from '../lib/market.mjs';

export default async req => {
  const call = finnhub(process.env.FINNHUB_KEY), sym = new URL(req.url).searchParams.get('symbol');
  try {
    if (sym !== null) return SYMBOLS.includes(sym) ? json({ items: await companyNews({ call, sym }) }, 1200) : json({ error: 'Unknown symbol' }, 0, 404);
    const data = await refreshDealNews({ store: getStore('market'), call });
    const checked = Object.keys(data).length;
    return json({ items: dedupe(Object.values(data).flatMap(d => d.items)), checked }, checked < SYMBOLS.length ? 30 : 300, checked ? 200 : 503);
  } catch (e) {
    console.error(e);
    return json({ error: 'News is unavailable' }, 0, 503);
  }
};
export const config = { path: '/api/news', method: 'GET' };
