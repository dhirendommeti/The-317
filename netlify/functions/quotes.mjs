import { getStore } from '@netlify/blobs';
import { finnhub, refreshQuotes, json } from '../lib/market.mjs';

export default async () => {
  const store = getStore('market');
  try {
    const quotes = process.env.FINNHUB_KEY
      ? await refreshQuotes({ store, call: finnhub(process.env.FINNHUB_KEY) })
      : await store.get('quotes', { type: 'json' }) || {};
    const have = Object.keys(quotes).length;
    return json({ quotes }, have ? 30 : 0, have ? 200 : 503);
  } catch (e) {
    console.error(e);
    return json({ error: 'Prices are unavailable' }, 0, 503);
  }
};
export const config = { path: '/api/quotes', method: 'GET' };
