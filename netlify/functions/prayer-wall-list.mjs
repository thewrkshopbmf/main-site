// GET /prayer/wall/list -> { requests: [...], answered: [...] }
// Only approved, unexpired requests and approved answered prayers for this site.
// Never returns emails, keys or counts.
import { db, json, REQUESTS, WORDS, siteOf, publicRequest } from '../shared/prayer-wall.js';

export default async (req) => {
  const site = siteOf(req);
  const now = new Date().toISOString();
  try {
    const [reqs, praise] = await Promise.all([
      db().from(REQUESTS).select('id, first_name, cats, body, verses, created_at, expires_at, stand_count')
        .eq('site', site).eq('kind', 'request').eq('status', 'approved').gt('expires_at', now).order('approved_at', { ascending: false }).limit(200),
      db().from(REQUESTS).select('id, first_name, body, was, verses, created_at, linked_request_id')
        .eq('site', site).eq('kind', 'praise').eq('status', 'approved').order('approved_at', { ascending: false }).limit(60)
    ]);
    if (reqs.error) throw reqs.error;
    if (praise.error) throw praise.error;

    const ids = reqs.data.map(r => r.id);
    let words = [];
    if (ids.length) {
      const w = await db().from(WORDS).select('request_id, body, from_name').in('request_id', ids).eq('status', 'approved').order('approved_at', { ascending: true });
      if (w.error) throw w.error;
      words = w.data;
    }
    const linked = praise.data.map(p => p.linked_request_id).filter(Boolean);
    let origins = {};
    if (linked.length) {
      const o = await db().from(REQUESTS).select('id, cats, created_at').in('id', linked);
      if (o.error) throw o.error;
      origins = Object.fromEntries(o.data.map(x => [x.id, x]));
    }
    const requests = reqs.data.map(r => publicRequest(r, words.filter(w => w.request_id === r.id)));
    // "Pray now" order: least prayed-for first, so no one is overlooked. Only the order is shared, never a count.
    const pray_order = reqs.data.slice().sort((a, b) => (a.stand_count - b.stand_count) || (new Date(a.created_at) - new Date(b.created_at))).map(r => r.id);
    const answered = praise.data.map(p => {
      const o = origins[p.linked_request_id];
      const days = o ? Math.max(1, Math.round((new Date(p.created_at) - new Date(o.created_at)) / 86400000)) : null;
      return { id: p.id, name: p.first_name || '', cats: o ? o.cats : [], was: p.was || '', text: p.body, verse: (p.verses || [])[0] || null, days };
    });
    return new Response(JSON.stringify({ ok: true, requests, answered, pray_order }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });
  } catch (err) {
    console.error('prayer-wall-list failed:', err);
    return json({ ok: false, error: 'The wall couldn’t load. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/prayer/wall/list' };
