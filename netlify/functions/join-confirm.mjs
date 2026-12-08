// GET /email/join/confirm?token=…  (the link in the /join confirmation email)
// Confirms his email, turns on each list he picked, then sends him to the welcome page.
import { db, TABLE, html, isToken, applyLists } from '../shared/join-list.js';
import { simplePage } from '../shared/daily-email.js';

const bad = (status, message) => html(simplePage({
  title: 'That link didn’t work', message, buttonHref: '/join/', buttonText: 'Sign up again'
}), status);

export default async (req) => {
  const token = new URL(req.url).searchParams.get('token');
  if (!isToken(token)) return bad(400, 'This confirmation link is incomplete or has expired.');

  try {
    const supabase = db();
    const { data: sub, error } = await supabase.from(TABLE).select('*').eq('confirm_token', token).maybeSingle();
    if (error) throw error;
    if (!sub) return bad(404, 'We couldn’t find this sign-up. It may have been replaced by a newer confirmation email.');

    const now = new Date().toISOString();
    if (sub.status !== 'active') {
      const { error: upErr } = await supabase.from(TABLE).update({ status: 'active', confirmed_at: now, updated_at: now }).eq('id', sub.id);
      if (upErr) throw upErr;
    }
    const on = await applyLists(supabase, sub);
    const codes = on.map(k => k[0]).join('') + (sub.wants_text ? 't' : '') + (sub.wants_group ? 'g' : '');
    return new Response(null, { status: 302, headers: { Location: `/join/welcome/?l=${codes}`, 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('join-confirm failed:', err);
    return html(simplePage({ title: 'Something went wrong', message: 'We couldn’t confirm your email just now. Please try the link again in a minute.' }), 500);
  }
};

export const config = { path: '/email/join/confirm' };
