// Labels the links in our emails so Google Analytics can say "this visit came from the Daily email"
// instead of "Direct" (unknown). Only plain page links to thewrkshop.com are touched. Left alone:
// confirm / unsubscribe / stop links, admin pages, images and files, and any link that already
// carries its own ?details (private keys, searches, existing labels).
const PAGE_LINK = /(<a\b[^>]*?\bhref=")(https:\/\/(?:www\.)?thewrkshop\.com(?:\/[^"?#]*)?)(#[^"]*)?(")/gi;
const SKIP_PATH = /^\/(email|reflection|admin|assets|data|\.netlify)(\/|$)/i;
const FILE = /\.(?!html?$)[a-z0-9]{2,5}$/i;

export function labelEmailLinks(html, label) {
  const source = String(label || 'site-email').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  return String(html || '').replace(PAGE_LINK, (all, before, url, hash = '', after) => {
    const path = new URL(url).pathname;
    if (SKIP_PATH.test(path) || FILE.test(path)) return all;
    return `${before}${url}?utm_source=${source}&amp;utm_medium=email&amp;utm_campaign=${source}${hash}${after}`;
  });
}

// One email or a batch of them, ready for Resend. A labeling problem must never stop an email.
export function labelPayload(payload, label) {
  const one = (m) => (m && typeof m.html === 'string' ? { ...m, html: labelEmailLinks(m.html, label) } : m);
  try { return Array.isArray(payload) ? payload.map(one) : one(payload); }
  catch (err) { console.error('Link labels skipped:', err.message); return payload; }
}
