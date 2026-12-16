// Every morning (about 9:20 am Central): requests that have been on the wall 30 days come down,
// and each person gets one email to renew it or tell us what God did.
import { db, REQUESTS, SITE_URL, expiryToRequester } from '../shared/prayer-wall.js';

const BASES = { live: SITE_URL, staging: 'https://staging--curious-profiterole-fae7e1.netlify.app' };

export default async () => {
  const now = new Date().toISOString();
  const { data, error } = await db().from(REQUESTS).select('*').eq('kind', 'request').eq('status', 'approved').lt('expires_at', now).limit(200);
  if (error) { console.error('prayer-wall-sweep load failed:', error); return; }
  for (const r of data) {
    const { data: claimed } = await db().from(REQUESTS).update({ status: 'expired', expiry_email_at: now }).eq('id', r.id).eq('status', 'approved').select('id');
    if (!claimed || !claimed.length) continue;
    try { await expiryToRequester(r, { base: BASES[r.site] || SITE_URL }); } catch (e) { console.error('expiry email failed:', r.id, e.message); }
  }
  console.log(`prayer-wall-sweep: ${data.length} request(s) came down`);
};

export const config = { schedule: '20 15 * * *' };
