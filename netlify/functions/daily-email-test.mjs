// STAGING ONLY: emails today's live Daily, with today's Substack cover, to steven@thewrkshop.com
// so S can check the email before a change goes live. Open
// https://staging--curious-profiterole-fae7e1.netlify.app/.netlify/functions/daily-email-test
// It only ever sends to S, never to the list, and does nothing on the live site.
import { fetchLiveDaily, fetchSubstackCover, sendEmail, FROM, SITE_URL } from '../shared/daily-list.js';
import { dailyEmail } from '../shared/daily-email.js';

const TO = 'steven@thewrkshop.com';

export default async (req) => {
  const host = new URL(req.url).hostname;
  if (!host.startsWith('staging--')) return new Response('Not found', { status: 404 });
  try {
    const daily = await fetchLiveDaily();
    const image = await fetchSubstackCover(daily.date);
    const url = daily.href ? `${SITE_URL}${daily.href}` : `${SITE_URL}/daily.html`;
    const mail = dailyEmail(daily, { url, unsubscribeUrl: `${SITE_URL}/email/unsubscribe`, image });
    const res = await sendEmail('/emails', { from: FROM, to: [TO], subject: `[Test] ${mail.subject}`, html: mail.html, text: mail.text });
    return Response.json({ sent_to: TO, daily: daily.date, image: image ? image.src : null, id: res.id || null },
      { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
};
