// POST /prayer/wall/stand { id }  -> someone stood with this request (anonymous, never shown as a number).
// POST /prayer/wall/stand { id, thanks: true } -> someone gave thanks for an answered prayer.
// The person who posted gets at most one "someone is standing with you" email a day.
import { db, json, isId, siteBase, REQUESTS, standToRequester } from '../shared/prayer-wall.js';

const DAY = 20 * 3600 * 1000; // a little under a day, so a morning pray-er can reach them again next morning

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (!isId(body.id)) return json({ ok: false, error: 'Invalid request' }, 400);
  try {
    if (body.thanks) {
      const { error } = await db().rpc('prayer_thanks', { p_id: body.id });
      if (error) throw error;
      return json({ ok: true });
    }
    const { data, error } = await db().rpc('prayer_stand', { p_id: body.id });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return json({ ok: false, error: 'This request is no longer on the wall.' }, 404);
    const last = row.last_stand_email_at ? new Date(row.last_stand_email_at).getTime() : 0;
    if (Date.now() - last > DAY) {
      // Claim the send first so two people standing at once don't send two emails.
      const { data: claimed } = await db().from(REQUESTS).update({ last_stand_email_at: new Date().toISOString() })
        .eq('id', row.id).or(`last_stand_email_at.is.null,last_stand_email_at.lt.${new Date(Date.now() - DAY).toISOString()}`).select('id');
      if (claimed && claimed.length) {
        try { await standToRequester(row, { base: siteBase(req.url) }); }
        catch (e) { console.error('stand email failed:', e.message); }
      }
    }
    return json({ ok: true });
  } catch (err) {
    console.error('prayer-wall-stand failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again.' }, 500);
  }
};

export const config = { path: '/prayer/wall/stand' };
