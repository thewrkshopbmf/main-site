// The requester's own page (/prayer/wall/update/?k=KEY) talks to this.
// GET  /prayer/wall/owner-api?k=KEY -> their request (no one else can see it without the key)
// POST /prayer/wall/owner-api { k, action: 'renew' | 'remove' | 'answered', text? }
//   renew:    back on the wall for another 30 days (only if it was approved before)
//   remove:   take it down now
//   answered: tell us what God did; goes to Steven, then to God moved
import {
  db, json, isKey, siteBase, randomUUID, REQUESTS, DAYS_ON_WALL, newKey, clean, crisisFlags, praiseVerse, notifySteven, notifyTo, label
} from '../shared/prayer-wall.js';

async function load(k) {
  if (!isKey(k)) return null;
  const { data, error } = await db().from(REQUESTS).select('*').eq('owner_key', k).maybeSingle();
  if (error) throw error;
  return data;
}
async function hasPendingAnswer(id) {
  const { data } = await db().from(REQUESTS).select('id').eq('linked_request_id', id).eq('kind', 'praise').in('status', ['pending', 'approved']).limit(1);
  return !!(data && data.length);
}
const view = async (r) => ({ ok: true, name: r.first_name || '', text: r.body, cats: (r.cats || []).map(label), status: r.status,
  expires_at: r.expires_at, verses: r.verses || [], answer_sent: await hasPendingAnswer(r.id), was_approved: !!r.approved_at });

export default async (req) => {
  const url = new URL(req.url);
  try {
    if (req.method === 'GET') {
      const r = await load(url.searchParams.get('k'));
      if (!r || r.kind !== 'request') return json({ ok: false, error: 'This link isn’t valid. Check that the whole link was copied from your email.' }, 404);
      return json(await view(r));
    }
    if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
    let body = {};
    try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
    const r = await load(body.k);
    if (!r || r.kind !== 'request') return json({ ok: false, error: 'This link isn’t valid.' }, 404);

    if (body.action === 'renew') {
      if (!r.approved_at || !['approved', 'expired'].includes(r.status)) return json({ ok: false, error: 'This request can’t be renewed. You can share it again from the Prayer Wall.' }, 400);
      const upd = { status: 'approved', expires_at: new Date(Date.now() + DAYS_ON_WALL * 86400000).toISOString(), expiry_email_at: null };
      const { error } = await db().from(REQUESTS).update(upd).eq('id', r.id);
      if (error) throw error;
      return json(await view({ ...r, ...upd }));
    }
    if (body.action === 'remove') {
      const { error } = await db().from(REQUESTS).update({ status: 'removed' }).eq('id', r.id);
      if (error) throw error;
      return json(await view({ ...r, status: 'removed' }));
    }
    if (body.action === 'answered') {
      const text = clean(body.text, 600);
      if (text.length < 8) return json({ ok: false, error: 'Tell us a little about what God did.' }, 400);
      if (/https?:\/\/|www\./i.test(text)) return json({ ok: false, error: 'Please leave out links.' }, 400);
      const flags = crisisFlags(text);
      const id = randomUUID();
      const praise = { id, site: r.site, kind: 'praise', email: r.email, first_name: r.first_name, cats: [], body: text, was: r.body.slice(0, 300),
        linked_request_id: r.id, status: flags.length ? 'private' : 'pending', verses: [praiseVerse(id)], crisis_flags: flags,
        owner_key: newKey(), review_key: newKey() };
      const { error } = await db().from(REQUESTS).insert(praise);
      if (error) throw error;
      try { await notifySteven(praise, { base: siteBase(req.url), to: notifyTo(r.site, body) }); } catch (e) { console.error('answered email failed:', e.message); }
      return json({ ...(await view(r)), answer_sent: true, crisis: flags });
    }
    return json({ ok: false, error: 'Unknown action' }, 400);
  } catch (err) {
    console.error('prayer-wall-owner failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/prayer/wall/owner-api' };
