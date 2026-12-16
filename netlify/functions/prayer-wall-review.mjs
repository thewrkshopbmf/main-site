// Steven's review page (/prayer/wall/review/) talks to this.
// GET  /prayer/wall/review-api?r=KEY  (a request or answered prayer)  |  ?w=KEY (a word of encouragement)
// POST /prayer/wall/review-api { r | w, action }
//   request/praise actions: approve (post it), private (keep it just for Steven), decline
//   word actions: approve (show it and email it to the person), decline
// The key comes only from Steven's email. The page asks before acting, so link scanners can't approve.
import {
  db, json, isKey, siteBase, REQUESTS, WORDS, DAYS_ON_WALL, label,
  approvedToRequester, keptPrivateToRequester, wordToRequester
} from '../shared/prayer-wall.js';

const STATUS_TEXT = { pending: 'Waiting for you', approved: 'On the wall', private: 'Kept private', declined: 'Declined', answered: 'Answered (moved to God moved)', expired: 'Came down after 30 days', removed: 'Taken down by the person who shared it' };

async function load(params) {
  if (isKey(params.r)) {
    const { data, error } = await db().from(REQUESTS).select('*').eq('review_key', params.r).maybeSingle();
    if (error) throw error;
    return data ? { type: 'r', row: data } : null;
  }
  if (isKey(params.w)) {
    const { data, error } = await db().from(WORDS).select('*').eq('review_key', params.w).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const { data: request } = await db().from(REQUESTS).select('*').eq('id', data.request_id).maybeSingle();
    return { type: 'w', row: data, request };
  }
  return null;
}

function view(item) {
  if (item.type === 'w') return { ok: true, type: 'word', status: item.row.status, text: item.row.body, from: item.row.from_name || 'Anonymous',
    for_name: item.request?.first_name || 'Anonymous', for_text: item.request?.body || '' };
  const r = item.row;
  return { ok: true, type: r.kind, status: r.status, status_text: STATUS_TEXT[r.status] || r.status, name: r.first_name || 'Anonymous', email: r.email,
    cats: (r.cats || []).map(label), text: r.body, was: r.was || '', verses: r.verses || [], crisis: r.crisis_flags || [], wants_reach: r.wants_reach, created_at: r.created_at };
}

export default async (req) => {
  const url = new URL(req.url);
  try {
    if (req.method === 'GET') {
      const item = await load({ r: url.searchParams.get('r'), w: url.searchParams.get('w') });
      if (!item) return json({ ok: false, error: 'This review link isn’t valid. Check that the whole link was copied.' }, 404);
      return json(view(item));
    }
    if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
    let body = {};
    try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
    const item = await load(body);
    if (!item) return json({ ok: false, error: 'This review link isn’t valid.' }, 404);
    const base = siteBase(req.url);
    const now = new Date();

    if (item.type === 'w') {
      if (!['approve', 'decline'].includes(body.action)) return json({ ok: false, error: 'Unknown action' }, 400);
      const was = item.row.status;
      const status = body.action === 'approve' ? 'approved' : 'declined';
      const { error } = await db().from(WORDS).update({ status, approved_at: status === 'approved' ? now.toISOString() : null }).eq('id', item.row.id);
      if (error) throw error;
      if (status === 'approved' && was !== 'approved' && item.request) {
        try { await wordToRequester(item.row, item.request, { base }); } catch (e) { console.error('word email failed:', e.message); }
      }
      return json(view({ ...item, row: { ...item.row, status } }));
    }

    const r = item.row;
    if (!['approve', 'private', 'decline'].includes(body.action)) return json({ ok: false, error: 'Unknown action' }, 400);
    if (body.action === 'approve' && r.crisis_flags && r.crisis_flags.length && !body.confirm_crisis) {
      return json({ ok: false, needs_confirm: true, error: 'This one was flagged as a possible emergency. Make sure they’re safe before posting it.' }, 409);
    }
    const update = body.action === 'approve'
      ? { status: 'approved', approved_at: now.toISOString(), expires_at: r.kind === 'request' ? new Date(now.getTime() + DAYS_ON_WALL * 86400000).toISOString() : null }
      : { status: body.action === 'private' ? 'private' : 'declined' };
    const { error } = await db().from(REQUESTS).update(update).eq('id', r.id);
    if (error) throw error;

    if (body.action === 'approve' && r.status !== 'approved') {
      if (r.kind === 'praise' && r.linked_request_id) {
        await db().from(REQUESTS).update({ status: 'answered', answered_text: r.body, answered_at: now.toISOString() }).eq('id', r.linked_request_id);
      }
      if (r.kind === 'request') {
        try { await approvedToRequester(r, { base }); } catch (e) { console.error('approved email failed:', e.message); }
      }
    }
    if (body.action === 'private' && r.status === 'pending' && r.kind === 'request') {
      try { await keptPrivateToRequester(r); } catch (e) { console.error('private email failed:', e.message); }
    }
    return json(view({ ...item, row: { ...r, ...update } }));
  } catch (err) {
    console.error('prayer-wall-review failed:', err);
    return json({ ok: false, error: 'Something went wrong. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/prayer/wall/review-api' };
