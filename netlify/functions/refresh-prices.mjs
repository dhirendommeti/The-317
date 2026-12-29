/* Keeps prices warm through the trading day even when nobody is on the site */
import { getStore } from '@netlify/blobs';
import { finnhub, refreshQuotes, tradingNow } from '../lib/market.mjs';

export default async () => {
  if (tradingNow(Date.now())) await refreshQuotes({ store: getStore('market'), call: finnhub(process.env.FINNHUB_KEY) });
};
export const config = { schedule: '*/2 13-21 * * 1-5' };
