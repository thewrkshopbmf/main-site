// GET /email/join/unsubscribe?token=…  Takes him off the What's New list only.
// (The Daily and the Weekend 4-3-2-1 have their own unsubscribe links in their own emails.)
import { db, TABLE, html, isToken } from '../shared/join-list.js';
import { simplePage } from '../shared/daily-email.js';

export default async (req) => {
  const token = new URL(req.url).searchParams.get('token');
  const done = () => html(simplePage({
    title: 'You’re off the What’s New list',
    message: 'You won’t get any more What’s New emails from TheWrkShop. Anything else you signed up for (like The Daily) has its own unsubscribe link in its own emails.',
    buttonHref: '/', buttonText: 'Go to TheWrkShop'
  }));
  if (!isToken(token)) return done();
  try {
    const now = new Date().toISOString();
    const { error } = await db().from(TABLE)
      .update({ wants_updates: false, updates_unsubscribed_at: now, updated_at: now }).eq('unsub_token', token);
    if (error) throw error;
    return done();
  } catch (err) {
    console.error('join-unsubscribe failed:', err);
    return html(simplePage({ title: 'Something went wrong', message: 'We couldn’t update your settings just now. Please try the link again in a minute.' }), 500);
  }
};

export const config = { path: '/email/join/unsubscribe' };
