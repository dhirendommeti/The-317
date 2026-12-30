/* Does the research and writing. Runs in the background because searching takes
   longer than a scheduled function is allowed. Only start-recap can trigger it. */
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { finnhub } from '../lib/market.mjs';
import { researcher, writer, writeRecap } from '../lib/recap.mjs';

export default async req => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || !process.env.FINNHUB_KEY || req.headers.get('x-recap') !== createHash('sha256').update('recap:' + key).digest('hex')) return;
  try {
    console.log('Recap:', await writeRecap({ store: getStore('market'), call: finnhub(process.env.FINNHUB_KEY), research: researcher(key), ask: writer(key) }));
  } catch (e) { console.error(e); }
};
export const config = { path: '/api/write-recap', method: 'POST', background: true };
