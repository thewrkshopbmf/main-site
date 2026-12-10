// POST /every-room/check  { first_name, email?, self: { room: 1-5 }, company (honeypot) }
// Creates his "Ask the people who see you" invite. Returns his invite link and his private answers link.
import { db, json, siteBase, CHECKS, cleanCheck, ownerKey, inviteCode, inviteUrl, resultsUrl, linksEmail, sendEmail } from '../shared/every-room.js';
import { humanCheck } from '../shared/human-check.js';

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (String(body.company || '').trim()) return json({ ok: false, error: 'Please try again.' }, 400); // bots
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;

  const cleaned = cleanCheck(body);
  if (!cleaned.ok) return json({ ok: false, error: cleaned.error }, 400);
  const base = siteBase(req.url);

  try {
    const { data: check, error } = await db().from(CHECKS)
      .insert({ ...cleaned.row, owner_key: ownerKey(), invite_code: inviteCode() })
      .select('owner_key, invite_code, first_name, email').single();
    if (error) throw error;

    let emailed = false;
    if (check.email) {
      try { await sendEmail('/emails', linksEmail(check, base)); emailed = true; }
      catch (e) { console.error('every-room links email failed:', e.message); }
    }
    return json({ ok: true, invite_url: inviteUrl(check.invite_code, base), results_url: resultsUrl(check.owner_key, base), emailed });
  } catch (err) {
    console.error('every-room-check failed:', err);
    return json({ ok: false, error: 'Something went wrong on our end. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/every-room/check' };
