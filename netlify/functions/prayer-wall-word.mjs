// POST /prayer/wall/word { id, text, from?, company, turnstile_token }
// A short word of encouragement for a request on the wall. Steven reads it before it's delivered.
import { db, json, isId, siteBase, REQUESTS, WORDS, newKey, clean, firstName, siteOf, notifyTo, crisisFlags, wordToSteven } from '../shared/prayer-wall.js';
import { humanCheck } from '../shared/human-check.js';

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (clean(body.company, 200)) return json({ ok: true });
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;
  if (!isId(body.id)) return json({ ok: false, error: 'Invalid request' }, 400);
  const text = clean(body.text, 200);
  if (text.length < 2) return json({ ok: false, error: 'Write a short word first.' }, 400);
  if (/https?:\/\/|www\./i.test(text)) return json({ ok: false, error: 'Please leave out links.' }, 400);
  if (crisisFlags(text).length) return json({ ok: false, crisis: crisisFlags(text), error: 'This sounds like it could be an emergency.' }, 400);

  const site = siteOf(req);
  try {
    const { data: request, error: e1 } = await db().from(REQUESTS).select('id, site, first_name, body, status, kind').eq('id', body.id).maybeSingle();
    if (e1) throw e1;
    if (!request || request.site !== site || request.status !== 'approved' || request.kind !== 'request') return json({ ok: false, error: 'This request is no longer on the wall.' }, 404);
    const word = { request_id: request.id, site, body: text, from_name: firstName(body.from) || null, review_key: newKey() };
    const { error } = await db().from(WORDS).insert(word);
    if (error) throw error;
    try { await wordToSteven(word, request, { base: siteBase(req.url), to: notifyTo(site, body) }); }
    catch (e) { console.error('word email to Steven failed:', e.message); }
    return json({ ok: true });
  } catch (err) {
    console.error('prayer-wall-word failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/prayer/wall/word' };
