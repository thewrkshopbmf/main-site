// Prayer Wall (/prayer/wall/): shared server logic for the Netlify functions.
//
// How it works
// - Anyone can share a request (email required, first name optional) or an answered prayer.
// - Nothing goes on the wall until Steven approves it from the review link in his email.
// - "Just for Steven" requests, and anything that sounds like an emergency, are never posted.
//   Emergencies are flagged URGENT in Steven's email, and the person sees help lines right away.
// - Standing with someone and giving thanks are anonymous and never counted in public.
//   The person who posted gets at most one "someone is standing with you" email a day.
// - Words of encouragement are read by Steven before they're shown or delivered.
// - Requests stay up 30 days; then the person gets an email to renew, update or mark answered.
// - Staging and live share one database, so every row carries `site` and each site only sees its own.
import { randomBytes, randomUUID } from 'node:crypto';
import { db, json, isEmail, sendEmail, FROM, SITE_URL } from './daily-list.js';
import { emailLayout, escapeHtml, EMAIL_COLORS as C } from './daily-email.js';
import { siteBase } from './join-list.js';
import { PW_SCRIPTURE as S } from './prayer-scripture.js';

export { db, json, isEmail, siteBase, randomUUID, SITE_URL };
export const REQUESTS = 'prayer_requests';
export const WORDS = 'prayer_words';
export const DAYS_ON_WALL = 30;
const NOTIFY_TO = process.env.PRAYER_NOTIFY_EMAIL || process.env.CONTACT_NOTIFY_EMAIL || 'steven@thewrkshop.com';
const TEST_INBOX = 'delivered@resend.dev'; // Resend's test address: accepts and discards

export const CATS = Object.keys(S).filter(k => k !== 'praise');
export const newKey = () => randomBytes(24).toString('hex');
export const isKey = (k) => /^[a-f0-9]{48}$/.test(String(k || ''));
export const isId = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(String(v || ''));
export const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]+/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, max);
export const firstName = (v) => clean(v, 30).split(/\s+/)[0] || '';

// Which site sent this request. Staging rows stay off the live wall and vice versa.
export function siteOf(req) {
  try { return /^[\w-]+--curious-profiterole-fae7e1\.netlify\.app$/.test(new URL(req.url).hostname) ? 'staging' : 'live'; }
  catch { return 'live'; }
}
// Staging-only: send Steven's copy to the test inbox while testing.
export function notifyTo(site, body) { return site === 'staging' && body && body.test_notify ? TEST_INBOX : NOTIFY_TO; }
const tag = (site) => (site === 'staging' ? '[Staging] ' : '');

// ---------- Scripture ----------
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function pickVerses(cats, seed) {
  cats = (cats && cats.length ? cats : ['other']).filter(c => S[c]);
  if (!cats.length) cats = ['other'];
  const h = hash(seed || 'x');
  const a = S[cats[0]].verses, out = [a[h % a.length]];
  if (cats[1]) { const b = S[cats[1]].verses; out.push(b[(h >>> 8) % b.length]); }
  else out.push(a[(h % a.length + 1 + ((h >>> 8) % (a.length - 1))) % a.length]);
  return out.map(v => ({ ref: v.ref, text: v.text }));
}
export const praiseVerse = (seed) => { const v = S.praise.verses[hash(seed) % S.praise.verses.length]; return { ref: v.ref, text: v.text }; };
export const starterFor = (cats) => (S[(cats || [])[0]] || S.other).starter;
export const label = (k) => (S[k] && S[k].label) || k;

// ---------- crisis safeguard (same words as the page) ----------
const CRISIS = [
  ['suicide', /\b(suicid\w*|kill(ing)? myself|end(ing)? (my life|it all)|take my (own )?life|want(ed|ing)? to die|don'?t want to (live|be here|wake up)|no reason to live|better off (dead|without me)|hurt(ing)? myself|self[- ]?harm\w*|cut(ting)? myself)\b/],
  ['others', /\b(kill (him|her|them|someone|somebody)|going to hurt (him|her|them|someone|somebody))\b/],
  ['home', /\b(abus(e|es|ed|ing) me|abusive (husband|wife|partner|boyfriend|girlfriend|spouse)|being abused|(hits|hit|hitting|beats|beat|beating|chokes|choked|choking) me|threaten(s|ed|ing)? to kill|afraid for my (life|safety)|(not|un)safe at home|domestic (violence|abuse))\b/],
  ['child', /\b(child abuse|abus(ing|ed|es) (my|a|the|our|his|her) (child|kid|son|daughter|children|kids)|molest\w*|grooming (my|a|our) (child|kid|son|daughter))\b/],
  ['assault', /\b(rape[ds]?|raping|sexual(ly)? assault(ed)?)\b/],
  ['medical', /\b(overdos(e|ed|ing)|not breathing|can'?t breathe|having a (heart attack|stroke|seizure)|unconscious|poison(ed|ing))\b/]
];
export function crisisFlags(text) {
  const t = String(text || '').toLowerCase().replace(/[‘’]/g, "'");
  return CRISIS.filter(([, re]) => re.test(t)).map(([k]) => k);
}
const CRISIS_LABEL = { suicide: 'thoughts of suicide or self-harm', others: 'possible danger to someone else', home: 'abuse or danger at home', child: 'a child in danger', assault: 'sexual assault', medical: 'a medical emergency or overdose' };
const HELP_LINES = [
  ['In danger right now', 'Call 911.'],
  ['Thinking about ending your life', 'Call or text 988 (Suicide & Crisis Lifeline), any time. Veterans: call 988 and press 1, or text 838255.'],
  ['Abuse at home', 'National Domestic Violence Hotline: 1-800-799-7233, or text START to 88788.'],
  ['A child being hurt', 'Childhelp: call or text 1-800-422-4453.'],
  ['Sexual assault', 'RAINN: 1-800-656-4673.'],
  ['Overdose or poisoning', 'Call 911. Poison Help: 1-800-222-1222.'],
  ['Outside the U.S.', 'Call your local emergency number, or find a free helpline at findahelpline.com.']
];

// ---------- email pieces ----------
const P = 'margin:0 0 14px;line-height:1.6;';
const btn = (href, text) => `<p style="margin:0 0 14px;"><a href="${escapeHtml(href)}" style="display:inline-block;background:${C.ink};color:${C.onInk};padding:12px 20px;border-radius:999px;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:15px;">${escapeHtml(text)}</a></p>`;
const quote = (text) => `<blockquote style="margin:0 0 16px;padding:10px 14px;border-left:4px solid ${C.ink};background:${C.wash};color:${C.text};line-height:1.6;">${escapeHtml(text).replace(/\n/g, '<br>')}</blockquote>`;
const versesHtml = (vs, title) => `<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:${C.muted};">${escapeHtml(title)}</p>` +
  vs.map(v => `<p style="margin:0 0 10px;font-style:italic;line-height:1.6;color:${C.ink};">${escapeHtml(v.text)}<br><span style="font-style:normal;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${C.muted};">${escapeHtml(v.ref)}</span></p>`).join('');
const versesText = (vs) => vs.map(v => `"${v.text}" (${v.ref})`).join('\n');
const helpHtml = () => `<div style="margin:0 0 16px;padding:12px 14px;border:1px solid #ebc2b2;border-left:4px solid #a0412d;background:#fdf1ec;">` +
  `<p style="margin:0 0 8px;font-weight:700;color:#6d2a1c;">If you or someone else is in danger, please reach out now:</p>` +
  HELP_LINES.map(([a, b]) => `<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;"><b>${escapeHtml(a)}:</b> ${escapeHtml(b)}</p>`).join('') + `</div>`;
const helpText = () => 'If you or someone else is in danger, please reach out now:\n' + HELP_LINES.map(([a, b]) => `${a}: ${b}`).join('\n');
const scriptureNote = `<p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:${C.muted};">Scripture: Berean Standard Bible.</p>`;

async function mail({ to, subject, title, preheader, bodyHtml, text, replyTo }) {
  return sendEmail('/emails', {
    from: FROM, to: [to], ...(replyTo ? { reply_to: replyTo } : {}),
    subject, html: emailLayout({ title, preheader, bodyHtml: bodyHtml + scriptureNote }), text: text + '\n\nScripture: Berean Standard Bible.'
  });
}

export const wallUrl = (base) => `${base}/prayer/wall/`;
export const reviewUrl = (base, key, type = 'r') => `${base}/prayer/wall/review/?${type}=${key}`;
export const ownerUrl = (base, key) => `${base}/prayer/wall/update/?k=${key}`;
const fmtWhen = (d = new Date()) => d.toLocaleString('en-US', { timeZone: 'America/Chicago', dateStyle: 'medium', timeStyle: 'short' }) + ' Central';

// To Steven: a new request or answered prayer.
export async function notifySteven(row, { base, to }) {
  const urgent = row.crisis_flags && row.crisis_flags.length;
  const praise = row.kind === 'praise';
  const vis = row.status === 'private' ? (urgent ? 'Kept private automatically (sounds like an emergency)' : 'Just for Steven (never posted)') : 'Wants it on the wall, waiting for you';
  const rows = [
    ['From', (row.first_name || 'Anonymous') + ` (${row.email})`],
    praise ? null : ['About', row.cats.length ? row.cats.map(label).join(', ') : 'Not chosen'],
    ['Who sees it', vis],
    row.wants_reach ? ['Asked for', 'Someone to reach out and pray with them'] : null,
    ['When', fmtWhen()]
  ].filter(Boolean);
  const table = `<table role="presentation" style="border-collapse:collapse;width:100%;margin:0 0 16px;">${rows.map(([a, b]) =>
    `<tr><td style="padding:5px 10px 5px 0;color:${C.muted};vertical-align:top;white-space:nowrap;font-family:Arial,Helvetica,sans-serif;font-size:14px;">${escapeHtml(a)}</td><td style="padding:5px 0;vertical-align:top;font-family:Arial,Helvetica,sans-serif;font-size:14px;"><b>${escapeHtml(b)}</b></td></tr>`).join('')}</table>`;
  const urgentHtml = urgent ? `<p style="${P}padding:10px 14px;background:#fdf1ec;border-left:4px solid #a0412d;color:#6d2a1c;"><b>This may be an emergency:</b> ${escapeHtml(row.crisis_flags.map(f => CRISIS_LABEL[f]).join(', '))}. They were shown 911, 988 and the matching hotlines right away, and it was kept off the wall. Reply to this email to reach them.</p>` : '';
  const bodyHtml = urgentHtml +
    (praise && row.was ? `<p style="${P}color:${C.muted};">They were praying for: ${escapeHtml(row.was)}</p>` : '') +
    quote(row.body) + table +
    (row.status === 'pending' ? btn(reviewUrl(base, row.review_key), praise ? 'Review and post it' : 'Review and post it') +
      `<p style="${P}color:${C.muted};font-size:15px;">On that page you can post it, keep it private, or decline it.</p>` : '') +
    (row.verses && row.verses.length ? versesHtml(row.verses, 'Scripture they were given') : '');
  const text = [urgent ? `MAY BE AN EMERGENCY: ${row.crisis_flags.map(f => CRISIS_LABEL[f]).join(', ')}. Shown 911/988 and hotlines; kept off the wall.\n` : '',
    praise && row.was ? `They were praying for: ${row.was}` : '', row.body, '', ...rows.map(([a, b]) => `${a}: ${b}`),
    row.status === 'pending' ? `\nReview and post it: ${reviewUrl(base, row.review_key)}` : ''].filter(s => s !== '').join('\n');
  const who = row.first_name || 'Anonymous';
  const subject = tag(row.site) + (urgent ? `URGENT Prayer Wall: ${who} may be in danger` : praise ? `Answered prayer from ${who}` : row.status === 'private' ? `Private prayer request from ${who}` : `Prayer request from ${who}, waiting for you`);
  return mail({ to, subject, title: urgent ? 'This may be an emergency' : praise ? 'God moved' : 'A new prayer request', preheader: row.body.slice(0, 90), bodyHtml, text, replyTo: row.email });
}

// To the person who shared: we got it.
export async function confirmToRequester(row, { base }) {
  const name = row.first_name ? `, ${row.first_name}` : '';
  const urgent = row.crisis_flags && row.crisis_flags.length;
  if (row.kind === 'praise') {
    const v = praiseVerse(row.id);
    const bodyHtml = `<p style="${P}">Praise God${escapeHtml(name)}. Thank you for coming back to tell us what He did.</p>` +
      `<p style="${P}">${row.status === 'private' ? 'This one is just for Steven, and it won’t be posted.' : 'Steven will read it, and then it goes on God moved, where people still waiting can read it.'}</p>` +
      versesHtml([v], 'Giving thanks with you');
    return mail({ to: row.email, subject: tag(row.site) + 'Thank you for telling us what God did', title: 'Giving thanks with you', preheader: 'We got your answered prayer.', bodyHtml,
      text: `Praise God${name}. Thank you for coming back to tell us what He did.\n\n${versesText([v])}` });
  }
  const status = urgent ? 'Your request went privately to Steven, who will read it personally. Please don’t wait on a reply: if you or someone else is in danger, reach out to the help below now.'
    : row.status === 'private' ? 'Your request is going to Steven only. It won’t be posted, and he’ll pray over it personally.'
    : 'Your request is with Steven. Once he’s read it, it goes up on the wall, and we’ll let you know when people are standing with you.';
  const bodyHtml = (urgent ? helpHtml() : '') +
    `<p style="${P}">Thank you${escapeHtml(name)}. We’re with you.</p><p style="${P}">${escapeHtml(status)}</p>` +
    (row.wants_reach ? `<p style="${P}">You asked for someone to pray with you. Someone from TheWrkShop will email you to find a time.</p>` : '') +
    versesHtml(row.verses, 'Scripture for you') +
    `<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:${C.muted};">We’re praying this with you</p><p style="${P}font-style:italic;">${escapeHtml(starterFor(row.cats))}</p>` +
    (row.status === 'private' ? '' : `<p style="${P}color:${C.muted};font-size:15px;">Keep this email. This link lets you update your request, renew it after 30 days, take it down, or tell us how God answered:</p>` + btn(ownerUrl(base, row.owner_key), 'Update my request'));
  const text = [urgent ? helpText() + '\n' : '', `Thank you${name}. We're with you.`, status, row.wants_reach ? 'Someone from TheWrkShop will email you to find a time to pray together.' : '',
    '', versesText(row.verses), '', starterFor(row.cats), row.status === 'private' ? '' : `\nUpdate my request: ${ownerUrl(base, row.owner_key)}`].filter(s => s !== '').join('\n');
  return mail({ to: row.email, subject: tag(row.site) + (urgent ? 'Please reach out for help now, and we’re praying' : 'We got your prayer request'), title: 'We’re with you', preheader: 'Scripture for you while your request is read.', bodyHtml, text });
}

export async function approvedToRequester(row, { base }) {
  const name = row.first_name ? `, ${row.first_name}` : '';
  const bodyHtml = `<p style="${P}">Your request is on the Prayer Wall${escapeHtml(name)}. People can pray for you and stand with you now.</p>` +
    btn(wallUrl(base), 'See the wall') +
    `<p style="${P}color:${C.muted};font-size:15px;">It stays up for ${DAYS_ON_WALL} days. Any time, you can update it, take it down, or tell us how God answered:</p>` + btn(ownerUrl(base, row.owner_key), 'Update my request');
  return mail({ to: row.email, subject: tag(row.site) + 'Your prayer request is on the wall', title: 'You’re on the wall', preheader: 'People can stand with you in prayer now.', bodyHtml,
    text: `Your request is on the Prayer Wall${name}.\n\nSee the wall: ${wallUrl(base)}\nUpdate my request: ${ownerUrl(base, row.owner_key)}` });
}

export async function keptPrivateToRequester(row) {
  const name = row.first_name ? `, ${row.first_name}` : '';
  const bodyHtml = `<p style="${P}">Thank you${escapeHtml(name)}. Steven read your request and is keeping it private, to pray over it personally rather than posting it on the wall.</p><p style="${P}">You are not carrying this alone.</p>`;
  return mail({ to: row.email, subject: tag(row.site) + 'Steven is praying over your request', title: 'Prayed over personally', preheader: 'Your request is being prayed over.', bodyHtml,
    text: `Thank you${name}. Steven read your request and is keeping it private, to pray over it personally rather than posting it on the wall.` });
}

export async function standToRequester(row, { base }) {
  const name = row.first_name ? `${row.first_name}, someone` : 'Someone';
  const bodyHtml = `<p style="${P}">${escapeHtml(name)} stood with you in prayer today on the Prayer Wall.</p>` + quote(row.body) +
    `<p style="${P}">You are not carrying this alone.</p>` + btn(ownerUrl(base, row.owner_key), 'Update my request');
  return mail({ to: row.email, subject: tag(row.site) + 'Someone is standing with you in prayer', title: 'You’re not alone', preheader: 'Someone prayed for you today.', bodyHtml,
    text: `${name} stood with you in prayer today on the Prayer Wall.\n\nYou are not carrying this alone.\n\nUpdate my request: ${ownerUrl(base, row.owner_key)}` });
}

export async function wordToSteven(word, request, { base, to }) {
  const bodyHtml = `<p style="${P}">Someone sent a word of encouragement to ${escapeHtml(request.first_name || 'an anonymous request')}.</p>` + quote(word.body) +
    `<p style="${P}color:${C.muted};font-size:15px;">From: ${escapeHtml(word.from_name || 'Anonymous')}<br>Their request: ${escapeHtml(request.body.slice(0, 200))}</p>` +
    btn(reviewUrl(base, word.review_key, 'w'), 'Review this word');
  return mail({ to, subject: tag(word.site) + `A word for ${request.first_name || 'an anonymous request'}, waiting for you`, title: 'A word of encouragement', preheader: word.body.slice(0, 90), bodyHtml,
    text: `A word for ${request.first_name || 'an anonymous request'}:\n${word.body}\nFrom: ${word.from_name || 'Anonymous'}\n\nReview it: ${reviewUrl(base, word.review_key, 'w')}` });
}

export async function wordToRequester(word, request, { base }) {
  const bodyHtml = `<p style="${P}">Someone sent you a word of encouragement on the Prayer Wall:</p>` + quote(word.body) +
    `<p style="${P}color:${C.muted};">— ${escapeHtml(word.from_name || 'Anonymous')}</p>` + btn(ownerUrl(base, request.owner_key), 'Update my request');
  return mail({ to: request.email, subject: tag(word.site) + 'A word of encouragement for you', title: 'A word for you', preheader: word.body.slice(0, 90), bodyHtml,
    text: `Someone sent you a word of encouragement on the Prayer Wall:\n\n${word.body}\n— ${word.from_name || 'Anonymous'}` });
}

export async function expiryToRequester(row, { base }) {
  const name = row.first_name ? `, ${row.first_name}` : '';
  const bodyHtml = `<p style="${P}">Your request has been on the Prayer Wall for ${DAYS_ON_WALL} days${escapeHtml(name)}, so it came down today.</p>` + quote(row.body) +
    `<p style="${P}">Still praying for this? You can put it back up for another ${DAYS_ON_WALL} days. Has God answered? Tell us, and it goes on God moved for others to read.</p>` +
    btn(ownerUrl(base, row.owner_key), 'Renew it or tell us what God did');
  return mail({ to: row.email, subject: tag(row.site) + 'Your prayer request: renew it, or tell us what God did', title: 'Still praying?', preheader: 'Your request came down after 30 days.', bodyHtml,
    text: `Your request has been on the Prayer Wall for ${DAYS_ON_WALL} days${name}, so it came down today.\n\nRenew it or tell us what God did: ${ownerUrl(base, row.owner_key)}` });
}

// Public shape of a request for the wall (no email, keys or counts).
export function publicRequest(r, words = []) {
  return { id: r.id, name: r.first_name || '', cats: r.cats || [], text: r.body, verses: r.verses || [], created_at: r.created_at, expires_at: r.expires_at,
    words: words.map(w => ({ text: w.body, from: w.from_name || 'Anonymous' })) };
}
