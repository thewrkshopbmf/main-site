// POST /search/miss  { q, kind, note?, email?, first_name?, from?, company (honeypot) }
// The site search (/search/) calls this when a search finds nothing (or only loosely related
// pages), or when a visitor taps "Tell Steven what you're looking for". Emails Steven so he can
// pull something from the vault or build it. The words and the day are also saved (nothing about who
// searched; see shared/search-log.js) for his weekly report. The email also gives the visitor's
// approximate state or country (shared/visitor-place.js), which is never saved in our database.
import { json, isEmail, FROM, sendEmail } from '../shared/daily-list.js';
import { emailLayout, escapeHtml, EMAIL_COLORS as C } from '../shared/daily-email.js';
import { humanCheck } from '../shared/human-check.js';
import { logMiss } from '../shared/search-log.js';
import { siteOf } from '../shared/prayer-wall.js';
import { visitorPlace } from '../shared/visitor-place.js';

const NOTIFY_TO = process.env.SEARCH_NOTIFY_EMAIL || process.env.CONTACT_NOTIFY_EMAIL || 'steven@thewrkshop.com';
const KINDS = {
  'nothing-found': { subject: 'nothing found', line: 'Someone searched the site and found nothing.' },
  'only-related-results': { subject: 'only related pages', line: 'Someone searched the site and found only loosely related pages, nothing directly on it.' },
  'nothing-found-note': { subject: 'a note', line: 'Someone searched, found nothing, and left you a note.' },
  'not-what-i-needed': { subject: 'not what they needed', line: 'Someone searched, saw the results, and told you they didn’t find what they needed.' }
};
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max);

export default async (req, context) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (clean(body.company, 200)) return json({ ok: true }); // bots
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;

  const q = clean(body.q, 120);
  const kind = KINDS[body.kind] ? body.kind : 'nothing-found';
  const note = clean(body.note, 600);
  const email = clean(body.email, 254).toLowerCase();
  const firstName = clean(body.first_name, 60);
  const from = clean(body.from, 200).replace(/[^\w\-./?=&%#]/g, '');
  if (!q && !note) return json({ ok: false, error: 'Please type what you’re looking for.' }, 400);
  if (email && !isEmail(email)) return json({ ok: false, error: 'Please check your email address, or leave it blank.' }, 400);

  const site = siteOf(req);
  await logMiss({ site, q, kind });

  const place = visitorPlace(context?.geo);
  // seen=1: opening this link must not count as a new search and email Steven again
  const seeUrl = `https://thewrkshop.com/search/?q=${encodeURIComponent(q)}&seen=1`;
  const when = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago', dateStyle: 'medium', timeStyle: 'short' });
  const rows = [
    ['They searched for', q ? `“${q}”` : '(no search words)'],
    note ? ['Their note', note] : null,
    firstName ? ['Name', firstName] : null,
    email ? ['Email', email + ' (reply to this email to reach them)'] : ['Email', 'Not given'],
    from ? ['Came from', 'thewrkshop.com' + from] : null,
    ['Approximate location', place],
    ['When', when + ' Central']
  ].filter(Boolean);
  const k = KINDS[kind];
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${escapeHtml(k.line)}</p>
<table role="presentation" style="border-collapse:collapse;width:100%;margin:0 0 16px;">${rows.map(([a, b]) =>
    `<tr><td style="padding:6px 10px 6px 0;color:${C.muted};vertical-align:top;white-space:nowrap;">${escapeHtml(a)}</td><td style="padding:6px 0;vertical-align:top;"><b>${escapeHtml(b)}</b></td></tr>`).join('')}</table>
${q ? `<p style="margin:0 0 14px;line-height:1.6;"><a href="${escapeHtml(seeUrl)}" style="color:${C.ink};font-weight:700;">See what they saw →</a></p>` : ''}
<p style="margin:0;line-height:1.6;color:${C.muted};font-size:15px;">Something in the vault for this? Or something to build?</p>`;
  const text = [k.line, '', ...rows.map(([a, b]) => `${a}: ${b}`), q ? `\nSee what they saw: ${seeUrl}` : ''].join('\n');

  try {
    await sendEmail('/emails', {
      // On staging, a test can send Steven's copy to Resend's throw-away inbox
      from: FROM, to: [site === 'staging' && body.test_notify ? 'delivered@resend.dev' : NOTIFY_TO], ...(email ? { reply_to: email } : {}),
      subject: `${site === 'staging' ? '[Staging] ' : ''}Site search, ${k.subject}: “${q || note.slice(0, 40)}”`,
      html: emailLayout({ title: 'Someone is looking for something', preheader: q ? `They searched for “${q}”.` : 'A note from the site search.', bodyHtml }),
      text
    });
    return json(site === 'staging' && body.test_notify ? { ok: true, place } : { ok: true });
  } catch (err) {
    console.error('search-miss email failed:', err.message);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/search/miss' };
