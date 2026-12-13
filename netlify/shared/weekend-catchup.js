// ONE-TIME catch-up send of the Dec 11, 2026 Weekend 4-3-2-1 ("Who Told You God Was Like That?").
// It went live Saturday night, outside the normal Friday 2–10 pm send window, so the usual
// weekend email never went out. S asked for it to go Sunday afternoon to:
//   1. every active Weekend 4-3-2-1 subscriber who hasn't had it, and
//   2. the active Daily subscribers who are not on the Weekend list (one time only; this does
//      NOT add them to the Weekend list).
// Safe to run more than once: Weekend subscribers are marked with last_sent_date, and the
// Daily-only group is sent only if no catch-up row was recorded before the run started.
// Delete this file and the two weekend-catchup functions after the send.
import { db, sendEmail, FROM, unsubscribeUrl as dailyUnsubscribeUrl } from './daily-list.js';
import { weekendEmail, fetchLiveBlog, unsubscribeUrl as weekendUnsubscribeUrl } from './weekend-list.js';

export const POST_DATE = '2026-12-11';
export const SEND_DATE = '2026-12-13'; // Sunday, Central time
const WEEKEND_TABLE = 'weekend_subscribers';
const DAILY_TABLE = 'daily_subscribers';
const SENDS_TABLE = 'weekend_email_sends';
const BATCH_SIZE = 100;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// The normal weekend email, unsubscribe pointing at his Weekend subscription.
export function weekendMail(post, unsubToken) {
  const unsub = weekendUnsubscribeUrl(unsubToken);
  return { unsub, mail: weekendEmail(post, { unsubscribeUrl: unsub }) };
}

// Same email for a Daily-only reader: honest footer, unsubscribe pointing at The Daily.
export function dailyOnlyMail(post, unsubToken) {
  const unsub = dailyUnsubscribeUrl(unsubToken);
  const mail = weekendEmail(post, { unsubscribeUrl: unsub });
  const oldLine = "You're receiving the Weekend 4-3-2-1 because you signed up at thewrkshop.com.";
  const newLine = "You're receiving this week's Weekend 4-3-2-1 one time because you get The Daily. " +
    'You won’t get it again unless you sign up for it.';
  const swap = (s) => s
    .replace(oldLine, newLine)
    .replace(/>Unsubscribe<\/a>/, '>Unsubscribe from The Daily</a>')
    .replace(/<p[^>]*>Want one every weekday\?[\s\S]*?<\/p>\n?/, '')
    .replace(/\nGet The Daily every weekday: [^\n]*\n/, '')
    .replace(`Unsubscribe: ${unsub}`, `Unsubscribe from The Daily: ${unsub}`);
  return { unsub, mail: { ...mail, html: swap(mail.html), text: swap(mail.text) } };
}

const headersFor = (unsub) => ({ 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' });

export async function liveCatchupPost() {
  const post = await fetchLiveBlog();
  if (!post || post.date !== POST_DATE) throw new Error(`Live 4-3-2-1 is ${post && post.date}, not ${POST_DATE}; not sending.`);
  return post;
}

export async function runCatchup() {
  const post = await liveCatchupPost();
  const supabase = db();
  const { data: run } = await supabase.from(SENDS_TABLE)
    .select('send_date, recipients, failures').eq('send_date', POST_DATE).maybeSingle();

  // 1. Weekend list: claim in batches so nobody gets it twice.
  let weekendSent = 0, failed = 0;
  for (let guard = 0; guard < 200; guard++) {
    const { data: pending, error } = await supabase.from(WEEKEND_TABLE).select('id')
      .eq('status', 'active').or(`last_sent_date.is.null,last_sent_date.lt.${POST_DATE}`).order('id').limit(BATCH_SIZE);
    if (error) throw error;
    if (!pending.length) break;
    const { data: claimed, error: claimErr } = await supabase.from(WEEKEND_TABLE)
      .update({ last_sent_date: POST_DATE, updated_at: new Date().toISOString() })
      .in('id', pending.map(p => p.id)).eq('status', 'active')
      .or(`last_sent_date.is.null,last_sent_date.lt.${POST_DATE}`)
      .select('id, email, unsub_token');
    if (claimErr) throw claimErr;
    if (!claimed.length) continue;
    const emails = claimed.map(sub => {
      const { unsub, mail } = weekendMail(post, sub.unsub_token);
      return { from: FROM, to: [sub.email], subject: mail.subject, html: mail.html, text: mail.text, headers: headersFor(unsub) };
    });
    try {
      await sendEmail('/emails/batch', emails);
      weekendSent += claimed.length;
    } catch (err) {
      console.error('Catch-up weekend batch failed:', err.message);
      failed += claimed.length;
      await supabase.from(WEEKEND_TABLE).update({ last_sent_date: null }).in('id', claimed.map(c => c.id));
      break;
    }
    await sleep(600);
  }

  // 2. Daily-only readers: once, and only if no catch-up was recorded before this run.
  let dailyOnlySent = 0;
  if (!run) {
    const { data: weekendRows, error: wErr } = await supabase.from(WEEKEND_TABLE).select('email').eq('status', 'active');
    if (wErr) throw wErr;
    const onWeekend = new Set(weekendRows.map(r => String(r.email).toLowerCase()));
    const { data: dailyRows, error: dErr } = await supabase.from(DAILY_TABLE).select('email, unsub_token').eq('status', 'active');
    if (dErr) throw dErr;
    const dailyOnly = dailyRows.filter(r => !onWeekend.has(String(r.email).toLowerCase()));
    if (dailyOnly.length) {
      const emails = dailyOnly.map(sub => {
        const { unsub, mail } = dailyOnlyMail(post, sub.unsub_token);
        return { from: FROM, to: [sub.email], subject: mail.subject, html: mail.html, text: mail.text, headers: headersFor(unsub) };
      });
      try {
        await sendEmail('/emails/batch', emails);
        dailyOnlySent = dailyOnly.length;
      } catch (err) {
        console.error('Catch-up Daily-only batch failed:', err.message);
        failed += dailyOnly.length;
      }
    }
  }

  const sent = weekendSent + dailyOnlySent;
  if (sent || failed) {
    const now = new Date().toISOString();
    const row = {
      send_date: POST_DATE, post_title: String(post.title || '').trim(),
      recipients: (run?.recipients || 0) + sent, failures: (run?.failures || 0) + failed, last_sent_at: now
    };
    if (!run) row.first_sent_at = now;
    await supabase.from(SENDS_TABLE).upsert(row, { onConflict: 'send_date' });
  }
  const summary = { post: POST_DATE, weekendSent, dailyOnlySent, failed };
  console.log('Weekend catch-up run:', JSON.stringify(summary));
  return summary;
}
