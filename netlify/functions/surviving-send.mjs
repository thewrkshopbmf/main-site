// POST /reflection/surviving-send  { email, first_name, focus ('general' or a distance id), company (honeypot) }
// Starts Seven Mornings Out of the Cave (Surviving, Not Living) and sends a welcome email right away.
// Nothing a man chose or typed in the walk is ever sent here: only an email, optional first name and optional focus.
import { json, isEmail, FROM, sendEmail } from '../shared/daily-list.js';
import { survivingWelcomeEmail, cleanSurvivingFocus } from '../shared/surviving-plan.js';
import { startPlan, planUnsubscribeUrl, unsubHeaders } from '../shared/reflection-list.js';
import { humanCheck } from '../shared/human-check.js';

const RESEND_WAIT_MINUTES = 5; // don't email the same address again within this window

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  let body = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  const notHuman = await humanCheck(req, body);
  if (notHuman) return notHuman;

  if (String(body.company || '').trim()) return json({ ok: true }); // honeypot

  const email = String(body.email || '').trim().toLowerCase();
  const firstName = String(body.first_name || '').trim().slice(0, 60) || null;
  if (!isEmail(email)) return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  const focusKey = cleanSurvivingFocus(body.focus);

  try {
    const now = new Date();
    const { row, previousUpdatedAt } = await startPlan({ email, firstName, focusKey, now, tool: 'surviving' });
    if (previousUpdatedAt && (now - new Date(previousUpdatedAt)) < RESEND_WAIT_MINUTES * 60 * 1000) {
      return json({ ok: true, repeat: true });
    }
    const unsub = planUnsubscribeUrl(row.unsub_token);
    const mail = survivingWelcomeEmail({ firstName, focusKey, unsubscribeUrl: unsub });
    await sendEmail('/emails', {
      from: FROM, to: [email], subject: mail.subject, html: mail.html, text: mail.text, headers: unsubHeaders(unsub)
    }, '7-day-plan-email');
    return json({ ok: true });
  } catch (err) {
    console.error('surviving-send failed:', err);
    return json({ ok: false, error: 'Something went wrong on our end. Please try again in a minute.' }, 500);
  }
};

export const config = { path: '/reflection/surviving-send' };
