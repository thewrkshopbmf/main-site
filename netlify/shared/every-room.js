// Every Room Check: "Ask the people who see you" (Netlify functions only).
// He creates an invite (his room ratings + first name, optional email). He sends the invite link to
// his wife, kids or friends; each answers for the rooms they see; the answers show up on his private
// answers page, side by side with his. His hidden-room answer is never sent here.
import { randomBytes } from 'node:crypto';
import { db, json, isEmail, sendEmail, FROM, SITE_URL } from './daily-list.js';
import { emailLayout, escapeHtml, EMAIL_COLORS as C } from './daily-email.js';
import { siteBase } from './join-list.js';

export { db, json, siteBase };
export const CHECKS = 'every_room_checks';
export const RESPONSES = 'every_room_responses';
export const ROOM_IDS = ['home', 'work', 'church', 'friends', 'online', 'talk', 'alone', 'mind', 'pressure'];
export const SELF_ONLY = ['mind']; // only he can see his thought life
export const RELATIONSHIPS = { wife: 'His wife', son: 'His son', daughter: 'His daughter', family: 'Other family', friend: 'A friend', coworker: 'A coworker', other: 'Someone else' };
export const MAX_RESPONSES = 40;

// Statement ids per room (must match tools/every-room/rooms-data.js). Score = 3 + (best - drift) x 2/3.
export const ROOM_ITEMS = {"home": {"drift": ["home.d1", "home.d2", "home.d3"], "best": ["home.b1", "home.b2", "home.b3"]}, "work": {"drift": ["work.d1", "work.d2", "work.d3"], "best": ["work.b1", "work.b2", "work.b3"]}, "church": {"drift": ["church.d1", "church.d2", "church.d3"], "best": ["church.b1", "church.b2", "church.b3"]}, "friends": {"drift": ["friends.d1", "friends.d2", "friends.d3"], "best": ["friends.b1", "friends.b2", "friends.b3"]}, "online": {"drift": ["online.d1", "online.d2", "online.d3"], "best": ["online.b1", "online.b2", "online.b3"]}, "talk": {"drift": ["talk.d1", "talk.d2", "talk.d3"], "best": ["talk.b1", "talk.b2", "talk.b3"]}, "alone": {"drift": ["alone.d1", "alone.d2", "alone.d3"], "best": ["alone.b1", "alone.b2", "alone.b3"]}, "mind": {"drift": ["mind.d1", "mind.d2", "mind.d3"], "best": ["mind.b1", "mind.b2", "mind.b3"]}, "pressure": {"drift": ["pressure.d1", "pressure.d2", "pressure.d3"], "best": ["pressure.b1", "pressure.b2", "pressure.b3"]}};
export const NONE_TAP = 'none';

// One room's taps -> clean list (or null when skipped / "I don't see him here").
function cleanTaps(id, raw) {
  if (!Array.isArray(raw) || !raw.length) return null;
  if (raw.includes(NONE_TAP)) return [NONE_TAP];
  const allowed = [...ROOM_ITEMS[id].drift, ...ROOM_ITEMS[id].best];
  const taps = [...new Set(raw.filter(t => allowed.includes(t)))];
  return taps.length ? taps : null;
}
export function scoreTaps(id, taps) {
  if (!taps) return null;
  if (taps.includes(NONE_TAP)) return 3;
  const b = taps.filter(t => ROOM_ITEMS[id].best.includes(t)).length;
  const d = taps.filter(t => ROOM_ITEMS[id].drift.includes(t)).length;
  return Math.max(1, Math.min(5, Math.round(3 + (b - d) * 2 / 3)));
}
// { room: [ids] } -> { taps, ratings }. allowNull: invited people may skip rooms they don't see.
export function cleanAllTaps(raw, { allowNull = false, skip = [] } = {}) {
  const taps = {}, ratings = {};
  let answered = 0;
  for (const id of ROOM_IDS) {
    if (skip.includes(id)) { taps[id] = null; ratings[id] = null; continue; }
    const t = cleanTaps(id, raw && raw[id]);
    if (!t && !allowNull) return null;
    taps[id] = t; ratings[id] = scoreTaps(id, t);
    if (t) answered++;
  }
  return answered ? { taps, ratings } : null;
}

export const ownerKey = () => randomBytes(24).toString('hex');
export const inviteCode = () => randomBytes(9).toString('base64url');
export const isOwnerKey = (k) => /^[a-f0-9]{48}$/.test(String(k || ''));
export const isInviteCode = (c) => /^[A-Za-z0-9_-]{12}$/.test(String(c || ''));

export const inviteUrl = (code, base = SITE_URL) => `${base}/tools/every-room/ask/?c=${code}`;
export const resultsUrl = (key, base = SITE_URL) => `${base}/tools/every-room/results/?k=${key}`;

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// { room: 1-5 } -> clean object. allowNull: invited people may skip rooms they don't see.
export function cleanRatings(raw, { allowNull = false } = {}) {
  const out = {};
  let answered = 0;
  for (const id of ROOM_IDS) {
    const v = raw && raw[id];
    if (v === null || v === undefined || v === '') {
      if (!allowNull) return null;
      out[id] = null;
      continue;
    }
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 5) return null;
    out[id] = n;
    answered++;
  }
  return answered ? out : null;
}

export function cleanCheck(body = {}) {
  const first_name = clean(body.first_name, 40);
  if (!first_name) return { ok: false, error: 'Add your first name so they know who’s asking.' };
  const email = clean(body.email, 254).toLowerCase();
  if (email && !isEmail(email)) return { ok: false, error: 'That email doesn’t look right. Fix it or leave it blank.' };
  const all = cleanAllTaps(body.self_taps);
  if (!all) return { ok: false, error: 'Please finish the check first.' };
  return { ok: true, row: { first_name, email: email || null, self_ratings: all.ratings, self_taps: all.taps } };
}

export function cleanResponse(body = {}) {
  const relationship = RELATIONSHIPS[body.relationship] ? body.relationship : null;
  if (!relationship) return { ok: false, error: 'Please choose how you know him.' };
  const all = cleanAllTaps(body.taps, { allowNull: true, skip: SELF_ONLY });
  if (!all) return { ok: false, error: 'Please answer at least one room where you see him.' };
  return { ok: true, row: { relationship, name: clean(body.name, 40) || null, ratings: all.ratings, taps: all.taps, note: String(body.note ?? '').trim().slice(0, 600) || null } };
}

const button = (href, label) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:${C.ink};color:${C.onInk};padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-family:Arial,Helvetica,sans-serif;">${label}</a>`;

// Sent once when he creates the invite (only if he gave an email): his two links.
export function linksEmail(check, base) {
  const r = resultsUrl(check.owner_key, base), i = inviteUrl(check.invite_code, base);
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${escapeHtml(check.first_name)}, here are your Every Room Check links. Keep this email.</p>
<p style="margin:0 0 6px;line-height:1.6;"><b>Your answers page</b> (just for you). Their answers show up here next to yours:</p>
<p style="margin:12px 0 22px;">${button(r, 'Open my answers page')}</p>
<p style="margin:0 0 6px;line-height:1.6;"><b>Your invite link</b> to send to your wife, your kids or a friend:</p>
<p style="margin:0 0 14px;line-height:1.6;word-break:break-all;"><a href="${escapeHtml(i)}" style="color:${C.ink};">${escapeHtml(i)}</a></p>
<p style="margin:0 0 14px;line-height:1.6;color:${C.muted};font-size:15px;">We’ll email you each time someone answers.</p>`;
  return {
    from: FROM, to: [check.email],
    subject: 'Your Every Room Check links',
    html: emailLayout({ title: 'Your Every Room Check', preheader: 'Your answers page and the link to send.', bodyHtml, footerHtml: 'You asked TheWrkShop to email you about your Every Room Check. This isn’t a mailing list.<br>— TheWrkShop' }),
    text: `${check.first_name}, here are your Every Room Check links. Keep this email.\n\nYour answers page (just for you): ${r}\n\nYour invite link to send: ${i}\n\nWe'll email you each time someone answers.\n— TheWrkShop\n`
  };
}

// Sent to him each time someone answers (never includes the answers themselves).
export function answeredEmail(check, response, base) {
  const r = resultsUrl(check.owner_key, base);
  const who = response.name ? `${response.name} (${RELATIONSHIPS[response.relationship].replace(/^His /, 'your ').replace(/^A /, 'a ')})` : RELATIONSHIPS[response.relationship].replace(/^His /, 'Your ').replace(/^A /, 'A ');
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${escapeHtml(who)} just answered your Every Room Check.</p>
<p style="margin:22px 0;">${button(r, 'See their answers next to yours')}</p>
<p style="margin:0 0 14px;line-height:1.6;color:${C.muted};font-size:15px;">Before you look, take a moment and pray: “Search me, God, and know my heart.” Then receive it. Don’t defend it.</p>`;
  return {
    from: FROM, to: [check.email],
    subject: `${who} answered your Every Room Check`,
    html: emailLayout({ title: 'Someone answered', preheader: 'See how they see you, next to how you see yourself.', bodyHtml, footerHtml: 'You asked TheWrkShop to email you when someone answers your Every Room Check.<br>— TheWrkShop' }),
    text: `${who} just answered your Every Room Check.\n\nSee their answers next to yours: ${r}\n\n— TheWrkShop\n`
  };
}

export { sendEmail };
