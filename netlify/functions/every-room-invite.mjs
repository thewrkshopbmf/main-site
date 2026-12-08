// GET /every-room/invite?c=CODE  -> { first_name }  (who is asking, for the invite page)
import { db, json, CHECKS, isInviteCode } from '../shared/every-room.js';

export default async (req) => {
  const code = new URL(req.url).searchParams.get('c');
  if (!isInviteCode(code)) return json({ ok: false, error: 'This invite link is incomplete.' }, 400);
  try {
    const { data, error } = await db().from(CHECKS).select('first_name').eq('invite_code', code).maybeSingle();
    if (error) throw error;
    if (!data) return json({ ok: false, error: 'We couldn’t find this invite. Ask him to send the link again.' }, 404);
    return json({ ok: true, first_name: data.first_name });
  } catch (err) {
    console.error('every-room-invite failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/every-room/invite' };
