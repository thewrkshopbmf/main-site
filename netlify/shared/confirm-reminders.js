// Reminders for people who signed up but never clicked the confirmation link.
//
// Step one of every sign-up already saves the email as "pending" and sends a confirmation link.
// If that link isn't clicked, this sends at most two friendly reminders with the same link:
//   Reminder 1: about a day after the confirmation email
//   Reminder 2 (the last): about two days after reminder 1
// Then nothing more. Covers The Daily, the Weekend 4-3-2-1 and /join sign-ups, only for
// confirmation emails sent in the last 10 days. Signing up again starts the count over.
// Run once a day by netlify/functions/confirm-reminders.mjs.
import { db, FROM, sendEmail, confirmUrl as dailyConfirmUrl } from './daily-list.js';
import { confirmUrl as weekendConfirmUrl } from './weekend-list.js';
import { confirmUrl as joinConfirmUrl, emailListsOf, CHOICES } from './join-list.js';
import { emailLayout, escapeHtml, EMAIL_COLORS as C } from './daily-email.js';

const HOUR = 3600 * 1000;
export const WINDOW_DAYS = 10;        // only remind about confirmation emails sent in the last 10 days
const FIRST_AFTER = 20 * HOUR;        // runs daily, so this lands about a day after signing up
const SECOND_AFTER = 44 * HOUR;       // about two days after the first reminder
const MAX_PER_RUN = 40;               // stay well inside the email provider's daily limit

// What each list sends people, and where its confirm link goes.
export const LISTS = [
  {
    key: 'join', table: 'join_signups',
    url: (r) => joinConfirmUrl(r.confirm_token),
    gets: (r) => emailListsOf(r).map(k => CHOICES[k].label + ', ' + CHOICES[k].when),
    button: 'Yes, sign me up',
    extra: 'Your welcome gift, The Pattern Finder, is waiting on the page after you confirm.',
    wanted: (r) => emailListsOf(r).length > 0
  },
  {
    key: 'weekend', table: 'weekend_subscribers',
    url: (r) => weekendConfirmUrl(r.confirm_token),
    gets: (r) => r.wants_daily
      ? ['The Weekend 4-3-2-1, every Friday afternoon', 'The Daily, every weekday morning by email']
      : ['The Weekend 4-3-2-1, every Friday afternoon'],
    button: 'Yes, send me the 4-3-2-1',
    extra: '',
    wanted: () => true
  },
  {
    key: 'daily', table: 'daily_subscribers',
    url: (r) => dailyConfirmUrl(r.confirm_token),
    gets: () => ['The Daily, every weekday morning by email'],
    button: 'Yes, send me The Daily',
    extra: '',
    wanted: () => true
  }
];

// How many reminders this sign-up has had. A new confirmation email (he signed up again) resets it.
function remindersSoFar(r) {
  if (!r.last_reminder_at || !r.confirm_sent_at) return 0;
  return new Date(r.last_reminder_at) > new Date(r.confirm_sent_at) ? (r.reminder_count || 0) : 0;
}

// Which reminder (1 or 2) is due now, or 0 for none.
export function reminderDue(r, now = new Date()) {
  if (r.status !== 'pending' || !r.confirm_token || !r.email || !r.confirm_sent_at) return 0;
  const sent = new Date(r.confirm_sent_at);
  if (now - sent > WINDOW_DAYS * 24 * HOUR) return 0;
  const n = remindersSoFar(r);
  if (n === 0 && now - sent >= FIRST_AFTER) return 1;
  if (n === 1 && now - new Date(r.last_reminder_at) >= SECOND_AFTER) return 2;
  return 0;
}

export function reminderEmail(list, r, which) {
  const name = r.first_name ? escapeHtml(r.first_name) : '';
  const items = list.gets(r);
  const url = list.url(r);
  const last = which === 2;
  const subject = last ? 'Last reminder: confirm your email for TheWrkShop' : 'One click left: confirm your email for TheWrkShop';
  const opener = last
    ? `${name ? name + ', this' : 'This'} is the last reminder. You signed up at thewrkshop.com, but your email isn’t confirmed yet, so nothing is on its way.`
    : `${name ? name + ', you' : 'You'} signed up at thewrkshop.com, but your email isn’t confirmed yet, so nothing is on its way. One click and it starts.`;
  const button = `<a href="${escapeHtml(url)}" style="display:inline-block;background:${C.ink};color:${C.onInk};padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-family:Arial,Helvetica,sans-serif;">${escapeHtml(list.button)}</a>`;
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${opener}</p>
<p style="margin:0 0 8px;line-height:1.6;">What you asked for:</p>
<ul style="margin:0 0 14px;padding-left:20px;line-height:1.5;">${items.map(i => `<li style="margin:0 0 6px;">${escapeHtml(i)}</li>`).join('')}</ul>
<p style="margin:22px 0;">${button}</p>
${list.extra ? `<p style="margin:0 0 14px;line-height:1.6;">${escapeHtml(list.extra)}</p>` : ''}
<p style="margin:0 0 14px;line-height:1.6;color:${C.muted};font-size:15px;">Tip: if our first email landed in spam or promotions, moving this one to your inbox helps the rest arrive.</p>`;
  const footerHtml = last
    ? `We won’t email you again unless you confirm. If you didn’t sign up at thewrkshop.com, just ignore this.<br>— TheWrkShop`
    : `If you didn’t sign up at thewrkshop.com, just ignore this and we’ll stop.<br>— TheWrkShop`;
  const text = [
    opener.replace(/&rsquo;|’/g, "'"),
    '',
    'What you asked for:',
    ...items.map(i => '- ' + i),
    '',
    'Confirm: ' + url,
    list.extra ? '\n' + list.extra : '',
    '',
    last ? "We won't email you again unless you confirm." : "If you didn't sign up at thewrkshop.com, ignore this and we'll stop.",
    '— TheWrkShop'
  ].join('\n');
  return {
    subject,
    html: emailLayout({ title: last ? 'Last reminder' : 'One click left', preheader: 'Your sign-up isn’t confirmed yet.', bodyHtml, footerHtml }),
    text
  };
}

// Find everyone due a reminder and send it. dryRun: report only, send nothing.
export async function sendConfirmReminders({ now = new Date(), dryRun = false } = {}) {
  const supabase = db();
  const since = new Date(now - WINDOW_DAYS * 24 * HOUR).toISOString();
  const seen = new Set();
  const report = { sent: 0, failed: 0, due: [] };

  // Never send unless we can record it: without the reminder columns
  // (supabase/migrations/20261210_confirm_reminders.sql) the same person would be reminded every day.
  if (!dryRun) {
    for (const list of LISTS) {
      const { error } = await supabase.from(list.table).select('reminder_count, last_reminder_at').limit(1);
      if (error) throw new Error(`Reminders are off until the reminder columns exist on ${list.table}: ${error.message}`);
    }
  }

  for (const list of LISTS) {
    const { data, error } = await supabase.from(list.table).select('*')
      .eq('status', 'pending').gte('confirm_sent_at', since).order('confirm_sent_at').limit(500);
    if (error) throw error;
    for (const r of data || []) {
      const which = reminderDue(r, now);
      const email = String(r.email || '').toLowerCase();
      if (!which || !list.wanted(r) || seen.has(email)) continue;
      seen.add(email); // one reminder per person per day, even if he's pending on two lists
      if (report.due.length >= MAX_PER_RUN) break;
      report.due.push({ list: list.key, id: r.id, reminder: which });
      if (dryRun) continue;
      try {
        const mail = reminderEmail(list, r, which);
        await sendEmail('/emails', { from: FROM, to: [r.email], subject: mail.subject, html: mail.html, text: mail.text });
        const { error: upErr } = await supabase.from(list.table)
          .update({ reminder_count: which, last_reminder_at: new Date().toISOString() }).eq('id', r.id);
        if (upErr) throw upErr;
        report.sent++;
      } catch (err) {
        report.failed++;
        console.error(`Confirm reminder failed (${list.key} #${r.id}):`, err.message);
      }
    }
  }
  return report;
}
