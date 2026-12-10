// POST /email/join  { email, first_name, daily, weekend, updates, text, phone, text_consent, group, ref, source, company (honeypot) }
// The one sign-up form at thewrkshop.com/join. Saves his choices, emails one confirmation link
// for the email lists he picked, and tells Steven about any text or group request right away.
import { db, TABLE, json, newToken, cleanJoin, emailListsOf, sendConfirmation, notifyEmail, sendEmail, siteBase } from '../shared/join-list.js';
import { humanCheck } from '../shared/human-check.js';

const RESEND_WAIT_MINUTES = 10; // don't re-send the same confirmation more often than this
const FLAGS = ['wants_daily', 'wants_weekend', 'wants_updates', 'wants_text', 'wants_group'];

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (String(body.company || '').trim()) return json({ ok: true, status: 'pending', lists: ['daily'] }); // bots
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;

  const cleaned = cleanJoin(body);
  if (!cleaned.ok) return json({ ok: false, error: cleaned.error }, 400);
  const pick = cleaned.row;

  try {
    const supabase = db();
    const { data: existing, error: findErr } = await supabase.from(TABLE)
      .select('*').eq('email', pick.email).maybeSingle();
    if (findErr) throw findErr;

    const now = new Date();
    // A second sign-up adds to what he already asked for; it never quietly removes anything.
    const merged = {};
    for (const f of FLAGS) merged[f] = Boolean(pick[f] || existing?.[f]);
    const changed = !existing || FLAGS.some(f => merged[f] !== Boolean(existing[f]));
    const recentlySent = existing?.confirm_sent_at &&
      (now - new Date(existing.confirm_sent_at)) < RESEND_WAIT_MINUTES * 60 * 1000;
    const needsConfirm = emailListsOf(pick).length > 0 && !(recentlySent && !changed);

    const fields = {
      ...merged,
      first_name: pick.first_name || existing?.first_name || null,
      phone: pick.phone || existing?.phone || null,
      text_consent_at: pick.text_consent_at || existing?.text_consent_at || null,
      referred_by: existing?.referred_by || pick.referred_by,
      updated_at: now.toISOString()
    };
    if (pick.wants_updates) fields.updates_unsubscribed_at = null;
    if (needsConfirm) fields.confirm_sent_at = now.toISOString();

    let sub;
    if (existing) {
      const { data, error } = await supabase.from(TABLE).update(fields).eq('id', existing.id).select('*').single();
      if (error) throw error;
      sub = data;
    } else {
      const { data, error } = await supabase.from(TABLE).insert({
        ...fields, email: pick.email, status: 'pending', source: pick.source,
        confirm_token: newToken(), unsub_token: newToken()
      }).select('*').single();
      if (error) throw error;
      sub = data;
    }

    // Only confirm the email lists he picked on this form (the email shows exactly those).
    if (needsConfirm) {
      await sendConfirmation({ ...sub, wants_daily: pick.wants_daily, wants_weekend: pick.wants_weekend, wants_updates: pick.wants_updates }, siteBase(req.url));
    }

    // Steven follows up on texts and groups personally. Email problems shouldn't fail the form.
    const newText = pick.wants_text && !(existing?.wants_text && existing?.phone === pick.phone);
    const newGroup = pick.wants_group && !existing?.wants_group;
    if (newText || newGroup) {
      try { await sendEmail('/emails', notifyEmail({ ...sub, wants_text: newText, wants_group: newGroup })); }
      catch (e) { console.error('join notify failed:', e.message); }
    }

    return json({ ok: true, status: emailListsOf(pick).length ? 'pending' : 'done', lists: emailListsOf(pick) });
  } catch (err) {
    console.error('join-subscribe failed:', err);
    return json({ ok: false, error: 'Something went wrong on our end. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/email/join' };
