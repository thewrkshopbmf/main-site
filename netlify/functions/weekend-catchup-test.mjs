// STAGING ONLY: emails S the two versions of the Dec 11 catch-up email (Weekend subscriber and
// Daily-only reader) so he can check them before the Sunday send. Open
// https://staging--curious-profiterole-fae7e1.netlify.app/.netlify/functions/weekend-catchup-test?send=1
// It only ever sends to S, never to the list, and does nothing on the live site. Delete after the send.
import { liveCatchupPost, weekendMail, dailyOnlyMail } from '../shared/weekend-catchup.js';
import { sendEmail, FROM } from '../shared/daily-list.js';

const TO = 'steven@thewrkshop.com';

export default async (req) => {
  const host = new URL(req.url).hostname;
  if (!host.startsWith('staging--')) return new Response('Not found', { status: 404 });
  if (new URL(req.url).searchParams.get('send') !== '1') {
    return new Response('Add ?send=1 to the address to email both versions to ' + TO + '.', { headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const post = await liveCatchupPost(); // reads the live site's latest 4-3-2-1
    const a = weekendMail(post, 'test').mail;
    const b = dailyOnlyMail(post, 'test').mail;
    await sendEmail('/emails', { from: FROM, to: [TO], subject: `[Test: Weekend list] ${a.subject}`, html: a.html, text: a.text });
    await sendEmail('/emails', { from: FROM, to: [TO], subject: `[Test: Daily-only] ${b.subject}`, html: b.html, text: b.text });
    return Response.json({ sent_to: TO, post: post.date, title: post.title }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
};
