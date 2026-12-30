/* Starts the day's recap after the close. Extra runs cover summer time and
   retries; writeRecap does nothing before 4:20 PM ET or once today's is saved. */
import { createHash } from 'node:crypto';

export default async () => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return;
  const r = await fetch(process.env.URL + '/api/write-recap', { method: 'POST', headers: { 'x-recap': createHash('sha256').update('recap:' + key).digest('hex') } });
  console.log('Recap started:', r.status);
};
export const config = { schedule: '25,40,55 20,21 * * 1-5' };
