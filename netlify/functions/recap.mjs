import { getStore } from '@netlify/blobs';
import { json } from '../lib/market.mjs';

export default async () => {
  try {
    return json({ recap: await getStore('market').get('recap', { type: 'json' }) || null }, 120);
  } catch (e) {
    console.error(e);
    return json({ error: 'Recap is unavailable' }, 0, 503);
  }
};
export const config = { path: '/api/recap', method: 'GET' };
