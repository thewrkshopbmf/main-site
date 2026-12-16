// POST /prayer/wall/submit  { mode: 'request'|'praise', email, name?, cats?, text, vis: 'wall'|'private',
//   reach?, posted?: 'yes'|'no', was?, company (honeypot), turnstile_token }
// Saves a prayer request or an answered prayer, emails Steven (with a review link) and the person.
// Nothing is posted until Steven approves it. Anything that sounds like an emergency stays private.
import {
  db, json, isEmail, siteBase, randomUUID, REQUESTS, CATS, newKey, clean, firstName, siteOf, notifyTo,
  pickVerses, praiseVerse, crisisFlags, notifySteven, confirmToRequester
} from '../shared/prayer-wall.js';
import { humanCheck } from '../shared/human-check.js';

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (clean(body.company, 200)) return json({ ok: true }); // bots
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;

  const site = siteOf(req), base = siteBase(req.url);
  const kind = body.mode === 'praise' ? 'praise' : 'request';
  const email = clean(body.email, 254).toLowerCase();
  const text = clean(body.text, 600);
  const was = kind === 'praise' ? clean(body.was, 300) : '';
  if (!isEmail(email)) return json({ ok: false, error: 'Please enter your email so we can let you know when people stand with you.' }, 400);
  if (text.length < 8) return json({ ok: false, error: kind === 'praise' ? 'Tell us a little about what God did.' : 'Tell us a little about what you’d like us to pray for.' }, 400);
  if (/https?:\/\/|www\./i.test(text + ' ' + was)) return json({ ok: false, error: 'Please leave out links. Requests with links can’t be posted.' }, 400);

  const cats = kind === 'request' ? [...new Set((Array.isArray(body.cats) ? body.cats : []).filter(c => CATS.includes(c)))].slice(0, 2) : [];
  const flags = crisisFlags(text + ' ' + was);
  const wantsWall = body.vis !== 'private';
  const id = randomUUID();
  const row = {
    id, site, kind, email, first_name: firstName(body.name) || null, cats, body: text, was: was || null,
    status: flags.length || !wantsWall ? 'private' : 'pending',
    verses: kind === 'praise' ? [praiseVerse(id)] : pickVerses(cats, id),
    crisis_flags: flags, wants_reach: !!body.reach && kind === 'request',
    owner_key: newKey(), review_key: newKey()
  };

  try {
    // An answered prayer from someone who posted a request: link it to their latest one.
    if (kind === 'praise' && body.posted === 'yes') {
      const { data: prev } = await db().from(REQUESTS).select('id, body').eq('site', site).eq('email', email).eq('kind', 'request')
        .in('status', ['approved', 'expired', 'pending']).order('created_at', { ascending: false }).limit(1);
      if (prev && prev[0]) { row.linked_request_id = prev[0].id; if (!row.was) row.was = prev[0].body.slice(0, 300); }
    }
    const { error } = await db().from(REQUESTS).insert(row);
    if (error) throw error;
  } catch (err) {
    console.error('prayer-wall-submit save failed:', err);
    return json({ ok: false, error: 'Something went wrong saving your request. Please try again in a minute.' }, 500);
  }

  const sends = await Promise.allSettled([
    notifySteven(row, { base, to: notifyTo(site, body) }),
    confirmToRequester(row, { base })
  ]);
  sends.forEach((s, i) => { if (s.status === 'rejected') console.error(`prayer-wall-submit email ${i} failed:`, s.reason?.message); });

  return json({ ok: true, status: row.status, crisis: flags, verses: row.verses, kind });
};

export const config = { path: '/prayer/wall/submit' };
