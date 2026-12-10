// STAGING ONLY: preview the confirmation reminders.
//   .../.netlify/functions/confirm-reminder-test          shows who is due a reminder today (sends nothing)
//   .../.netlify/functions/confirm-reminder-test?send=1   emails sample reminders 1 and 2 to steven@thewrkshop.com
// Never emails anyone else, and does nothing on the live site.
import { LISTS, reminderEmail, sendConfirmReminders } from '../shared/confirm-reminders.js';
import { FROM, sendEmail } from '../shared/daily-list.js';

const TO = 'steven@thewrkshop.com';

export default async (req) => {
  const url = new URL(req.url);
  if (!url.hostname.startsWith('staging--')) return new Response('Not found', { status: 404 });
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  try {
    if (url.searchParams.get('send') !== '1') {
      let due_today;
      try { due_today = (await sendConfirmReminders({ dryRun: true })).due; }
      catch { due_today = 'Staging can’t see the subscriber list (that key lives only on the live site), so the live job decides who is due.'; }
      return Response.json({ note: 'Nothing sent. Add ?send=1 to email sample reminders 1 and 2 to ' + TO + '.', due_today }, { headers });
    }
    const sample = { first_name: 'Steven', email: TO, confirm_token: 'sample-preview-link', wants_daily: true, wants_weekend: true };
    const join = LISTS.find(l => l.key === 'join');
    const sent = [];
    for (const which of [1, 2]) {
      const mail = reminderEmail(join, sample, which);
      await sendEmail('/emails', { from: FROM, to: [TO], subject: `[Test] ${mail.subject}`, html: mail.html, text: mail.text });
      sent.push(mail.subject);
    }
    return Response.json({ sent_to: TO, sent }, { headers });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500, headers });
  }
};
