// GET /every-room/results?k=OWNER_KEY  -> his ratings and everyone's answers (his private answers page).
import { db, json, CHECKS, RESPONSES, isOwnerKey, inviteUrl, siteBase } from '../shared/every-room.js';

export default async (req) => {
  const key = new URL(req.url).searchParams.get('k');
  if (!isOwnerKey(key)) return json({ ok: false, error: 'This link is incomplete.' }, 400);
  try {
    const supabase = db();
    const { data: check, error } = await supabase.from(CHECKS)
      .select('id, first_name, self_ratings, self_taps, invite_code, created_at').eq('owner_key', key).maybeSingle();
    if (error) throw error;
    if (!check) return json({ ok: false, error: 'We couldn’t find these answers.' }, 404);
    const { data: responses, error: rErr } = await supabase.from(RESPONSES)
      .select('relationship, name, ratings, taps, note, created_at').eq('check_id', check.id).order('created_at');
    if (rErr) throw rErr;
    return json({
      ok: true, first_name: check.first_name, self: check.self_ratings, self_taps: check.self_taps || null, created_at: check.created_at,
      invite_url: inviteUrl(check.invite_code, siteBase(req.url)), responses: responses || []
    });
  } catch (err) {
    console.error('every-room-results failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/every-room/results' };
