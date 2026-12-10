// thewrkshop.com/join: one sign-up for everything (Netlify functions only).
// A man picks what he wants on one form. One confirmation email then turns on every email
// list he picked: The Daily (daily_subscribers), the Weekend 4-3-2-1 (weekend_subscribers)
// and What's New (kept on join_signups.wants_updates). Text and group requests are emailed
// to Steven so he can follow up personally (The Daily texts are sent by hand from his Mac).
import { db, json, html, isEmail, isToken, newToken, sendEmail, FROM, SITE_URL } from './daily-list.js';
import { emailLayout, escapeHtml, EMAIL_COLORS as C } from './daily-email.js';
import { addToDaily } from './weekend-list.js';

export { db, json, html, isEmail, isToken, newToken, sendEmail, FROM, SITE_URL, addToDaily };
export const TABLE = 'join_signups';
const WEEKEND_TABLE = 'weekend_subscribers';
export const NOTIFY_TO = process.env.JOIN_NOTIFY_EMAIL || 'steven@thewrkshop.com';

// Confirmation links go back to the site he signed up on (so sign-ups on the staging preview can be tested end to end).
export function siteBase(reqUrl) {
  try {
    const { origin, hostname } = new URL(reqUrl);
    if (hostname === 'thewrkshop.com' || hostname === 'www.thewrkshop.com' || /^[\w-]+--curious-profiterole-fae7e1\.netlify\.app$/.test(hostname)) return origin;
  } catch {}
  return SITE_URL;
}
export const confirmUrl = (t, base = SITE_URL) => `${base}/email/join/confirm?token=${t}`;
export const unsubscribeUrl = (t) => `${SITE_URL}/email/join/unsubscribe?token=${t}`;

// What each choice means, in the words the man sees.
export const CHOICES = {
  daily:   { label: 'The Daily', when: 'every weekday morning by email' },
  weekend: { label: 'The Weekend 4-3-2-1', when: 'every Friday afternoon' },
  updates: { label: 'What’s New at TheWrkShop', when: 'when new tools, studies and resources are ready' },
  text:    { label: 'The Daily by text', when: 'weekday mornings, sent personally by Steven' },
  group:   { label: 'A conversation about joining an online group', when: 'Steven will reach out' }
};

const yes = (v) => v === true || v === 'on' || v === 'true' || v === 1 || v === '1';
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

// Turn the form body into a clean set of choices. Returns { ok, error } or { ok, row }.
export function cleanJoin(body = {}) {
  const email = clean(body.email, 254).toLowerCase();
  if (!isEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
  const row = {
    email,
    first_name: clean(body.first_name, 60) || null,
    wants_daily: yes(body.daily),
    wants_weekend: yes(body.weekend),
    wants_updates: yes(body.updates),
    wants_text: yes(body.text),
    wants_group: yes(body.group),
    phone: null,
    source: clean(body.source, 40) || 'join',
    referred_by: clean(body.ref, 60).replace(/[^\w\- .@]/g, '') || null
  };
  if (!(row.wants_daily || row.wants_weekend || row.wants_updates || row.wants_text || row.wants_group)) {
    return { ok: false, error: 'Pick at least one thing you’d like to receive.' };
  }
  if (row.wants_text) {
    // The Daily by text is for US (+1) mobile numbers only: 10 digits, or 11 starting with 1.
    let digits = String(body.phone || '').replace(/\D/g, '');
    if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1);
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) {
      return { ok: false, error: 'The Daily by text is for US mobile numbers only. Please enter a 10-digit US number, or choose The Daily by email.' };
    }
    if (!yes(body.text_consent)) return { ok: false, error: 'Please check the box agreeing to receive the daily text.' };
    row.phone = clean(body.phone, 30);
    row.text_consent_at = new Date().toISOString();
  }
  return { ok: true, row };
}

export const emailListsOf = (s) => ['daily', 'weekend', 'updates'].filter(k => s[`wants_${k}`]);

const button = (href, label) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:${C.ink};color:${C.onInk};padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-family:Arial,Helvetica,sans-serif;">${label}</a>`;

export function confirmEmail(sub, base = SITE_URL) {
  const lists = emailListsOf(sub);
  const hi = sub.first_name ? `${escapeHtml(sub.first_name)}, one` : 'One';
  const items = lists.map(k => `<li style="margin:0 0 6px;"><b>${escapeHtml(CHOICES[k].label)}</b>, ${escapeHtml(CHOICES[k].when)}</li>`).join('');
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${hi} quick step: confirm your email and we’ll start sending you:</p>
<ul style="margin:0 0 14px;padding-left:20px;line-height:1.5;">${items}</ul>
<p style="margin:22px 0;">${button(confirmUrl(sub.confirm_token, base), 'Yes, sign me up')}</p>
<p style="margin:0 0 14px;line-height:1.6;">Your welcome gift is waiting on the next page: <b>The Pattern Finder</b>, a 3–5 minute reflection that shows what’s driving your reactions, with a 7-day practice to start changing it.</p>
<p style="margin:0 0 14px;line-height:1.6;color:${C.muted};font-size:15px;">Most men don’t fall apart in public. They drift in private. We’re glad you’re here.</p>`;
  const footerHtml = `If you didn't sign up at thewrkshop.com, you can ignore this email and you won't hear from us.<br>— TheWrkShop`;
  const textItems = lists.map(k => `- ${CHOICES[k].label}, ${CHOICES[k].when}`).join('\n');
  return {
    subject: 'Confirm your email for TheWrkShop',
    html: emailLayout({ title: 'Confirm your email', preheader: 'One click and you’re in.', bodyHtml, footerHtml }),
    text: `${sub.first_name ? sub.first_name + ', one' : 'One'} quick step: confirm your email and we'll start sending you:\n${textItems}\n\nConfirm: ${confirmUrl(sub.confirm_token, base)}\n\nYour welcome gift is waiting on the next page: The Pattern Finder, a 3-5 minute reflection that shows what's driving your reactions, with a 7-day practice.\n\nIf you didn't sign up at thewrkshop.com, ignore this email.\n— TheWrkShop\n`
  };
}

export function sendConfirmation(sub, base) {
  const mail = confirmEmail(sub, base);
  return sendEmail('/emails', { from: FROM, to: [sub.email], subject: mail.subject, html: mail.html, text: mail.text });
}

// Tell Steven about anything he follows up on by hand (a text number or a group conversation).
export function notifyEmail(sub) {
  const rows = [
    ['Name', sub.first_name || '(not given)'],
    ['Email', sub.email],
    sub.wants_text ? ['Daily by text', `${sub.phone} (agreed to receive texts ${new Date(sub.text_consent_at || Date.now()).toLocaleString('en-US', { timeZone: 'America/Chicago' })} Central)`] : null,
    sub.wants_group ? ['Online group', 'Wants a conversation about joining a group'] : null,
    ['Email lists picked', emailListsOf(sub).map(k => CHOICES[k].label).join(', ') || 'none'],
    sub.referred_by ? ['Shared by', sub.referred_by] : null
  ].filter(Boolean);
  const todo = [sub.wants_text ? 'add his number to The Daily texts' : '', sub.wants_group ? 'reach out about a group (or send him to /get-known)' : ''].filter(Boolean).join(' and ');
  const bodyHtml = `<p style="margin:0 0 14px;line-height:1.6;">Someone just signed up at thewrkshop.com/join. To do: ${escapeHtml(todo)}.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;">${rows.map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:${C.muted};vertical-align:top;">${escapeHtml(k)}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>`).join('')}</table>`;
  return {
    from: FROM, to: [NOTIFY_TO], reply_to: sub.email,
    subject: `New /join sign-up: ${[sub.wants_text ? 'Daily by text' : '', sub.wants_group ? 'group' : ''].filter(Boolean).join(' + ')} (${sub.first_name || sub.email})`,
    html: emailLayout({ title: 'New sign-up to follow up', bodyHtml }),
    text: `Someone just signed up at thewrkshop.com/join. To do: ${todo}.\n\n` + rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n'
  };
}

// Put him on the Weekend 4-3-2-1 list (already confirmed through /join). Never un-pauses someone S paused.
export async function addToWeekend(supabase, { email, first_name }) {
  const now = new Date().toISOString();
  const { data: existing, error } = await supabase.from(WEEKEND_TABLE).select('id, status').eq('email', email).maybeSingle();
  if (error) throw error;
  if (existing?.status === 'active' || existing?.status === 'paused') return 'already';
  if (existing) {
    const { error: upErr } = await supabase.from(WEEKEND_TABLE)
      .update({ status: 'active', confirmed_at: now, unsubscribed_at: null, updated_at: now }).eq('id', existing.id);
    if (upErr) throw upErr;
    return 'reactivated';
  }
  const { error: insErr } = await supabase.from(WEEKEND_TABLE).insert({
    email, first_name: first_name || null, status: 'active', wants_daily: false,
    confirm_token: newToken(), unsub_token: newToken(), source: 'join', confirm_sent_at: now, confirmed_at: now
  });
  if (insErr) throw insErr;
  return 'added';
}

// Turn on each email list he picked. Returns the list keys that are now on.
export async function applyLists(supabase, sub) {
  const on = [];
  if (sub.wants_daily) {
    try { await addToDaily(supabase, { email: sub.email, first_name: sub.first_name, source: 'join' }); on.push('daily'); }
    catch (e) { console.error('join: daily add failed', e); }
  }
  if (sub.wants_weekend) {
    try { await addToWeekend(supabase, sub); on.push('weekend'); }
    catch (e) { console.error('join: weekend add failed', e); }
  }
  if (sub.wants_updates) on.push('updates');
  return on;
}
