// Keeps the words of searches that came up empty, so the weekly report can show what people keep
// looking for. Only the words and the day are saved: no name, email, note, page or device.
import { db } from './daily-list.js';

const TABLE = 'search_misses';
const KEEP_DAYS = 365;
const KINDS = ['nothing-found', 'only-related-results', 'not-what-i-needed'];

// Someone may type an email address, phone number or link into the search box. Take those out.
export function scrub(q) {
  return String(q || '')
    .replace(/\S+@\S+/g, ' ')
    .replace(/(https?:\/\/|www\.)\S+/gi, ' ')
    .replace(/[+(]?\d[\d\s().-]{5,}\d/g, (m) => (m.replace(/\D/g, '').length >= 7 ? ' ' : m)) // phones, not "psalm 119 1-12"
    .replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);
}

// Never throws: a problem here must not stop the email to Steven or the visitor's page.
export async function logMiss({ site, q, kind }) {
  const words = scrub(q);
  if (!words || !KINDS.includes(kind)) return false;
  try {
    const { error } = await db().from(TABLE).insert({ site, q: words, kind });
    if (error) throw error;
    const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString().slice(0, 10);
    const { error: oldErr } = await db().from(TABLE).delete().lt('searched_on', cutoff);
    if (oldErr) console.error('search log cleanup failed:', oldErr.message);
    return true;
  } catch (err) {
    console.error('search log failed:', err.message);
    return false;
  }
}
