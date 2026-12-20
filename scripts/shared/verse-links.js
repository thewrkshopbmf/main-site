// scripts/shared/verse-links.js
// "Read ..." buttons for passages whose verse text isn't in the Daily (the Advent series lists only
// references). Each passage opens in the NIV on Bible Gateway, in a new tab.
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// "Romans 12:1–2; 13:11–14" -> ["Romans 12:1–2", "Romans 13:11–14"]
export function splitPassages(ref) {
  let book = '';
  return String(ref || '').split(';').map((p) => p.trim()).filter(Boolean).map((p) => {
    const m = /^((?:[1-3]\s+)?[A-Za-z][A-Za-z ]*?)\s+\d/.exec(p);
    if (m) { book = m[1]; return p; }
    return book ? `${book} ${p}` : p;
  });
}

export const bibleHref = (passage) =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(passage.replace(/[–—]/g, '-'))}&version=NIV`;

export function verseLinksHtml(ref) {
  const links = splitPassages(ref).map((p) =>
    `<a class="verse-link" href="${esc(bibleHref(p))}" target="_blank" rel="noopener" data-next-step="scripture">Read ${esc(p)} →</a>`);
  return links.length ? `<span class="verse-links">${links.join('')}</span>` : '';
}
