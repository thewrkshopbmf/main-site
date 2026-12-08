// POST /every-room/respond  { c, relationship, name?, ratings: { room: 1-5 | null }, note?, company }
// Saves one answer from someone he invited, and emails him (if he left an email) that someone answered.
import { db, json, siteBase, CHECKS, RESPONSES, MAX_RESPONSES, isInviteCode, cleanResponse, answeredEmail, sendEmail } from '../shared/every-room.js';

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (String(body.company || '').trim()) return json({ ok: true }); // bots
  if (!isInviteCode(body.c)) return json({ ok: false, error: 'This invite link is incomplete.' }, 400);

  const cleaned = cleanResponse(body);
  if (!cleaned.ok) return json({ ok: false, error: cleaned.error }, 400);

  try {
    const supabase = db();
    const { data: check, error: findErr } = await supabase.from(CHECKS)
      .select('id, owner_key, first_name, email, response_count').eq('invite_code', body.c).maybeSingle();
    if (findErr) throw findErr;
    if (!check) return json({ ok: false, error: 'We couldn’t find this invite. Ask him to send the link again.' }, 404);
    if (check.response_count >= MAX_RESPONSES) return json({ ok: false, error: 'This invite has reached its limit. Ask him for a new link.' }, 400);

    const { error } = await supabase.from(RESPONSES).insert({ ...cleaned.row, check_id: check.id });
    if (error) throw error;
    await supabase.from(CHECKS).update({ response_count: check.response_count + 1, last_response_at: new Date().toISOString() }).eq('id', check.id);

    if (check.email) {
      try { await sendEmail('/emails', answeredEmail(check, cleaned.row, siteBase(req.url))); }
      catch (e) { console.error('every-room answered email failed:', e.message); }
    }
    return json({ ok: true });
  } catch (err) {
    console.error('every-room-respond failed:', err);
    return json({ ok: false, error: 'Something went wrong on our end. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/every-room/respond' };
