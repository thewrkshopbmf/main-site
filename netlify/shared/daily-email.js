// Shared HTML/text rendering for The Daily emails.
// Used by Netlify functions (confirmation + daily emails) and scripts/build-daily.js (feed).
// Pure functions only: no network, no environment.

import { renderFlowEmailHtml, flowPlainText } from './flow-block.js';
import { EMAIL_COLORS as C } from './email-colors.js';
import { linkSiteAddresses } from './site-links.js';

export { EMAIL_COLORS } from './email-colors.js';
export const SITE_URL = 'https://thewrkshop.com';
const INK = C.ink;

export function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const clean = (v) => String(v ?? '').trim();

export function dailySubject(daily) {
  return [clean(daily.title) || 'The Daily', clean(daily.subtitle)].filter(Boolean).join(' — ');
}

function blockHtml(block) {
  if (!block) return '';
  const p = `margin:0 0 12px;line-height:1.6;color:${C.text};`;
  const items = Array.isArray(block.items) ? block.items : [];
  switch (block.type) {
    case 'paragraph':
      return `<p style="${p}">${linkSiteAddresses(escapeHtml(block.text), { base: SITE_URL, attrs: ` style="color:${C.accent};font-weight:700;"` })}</p>`;
    case 'subhead':
      return `<p style="${p}margin-top:16px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:13px;color:${C.accent};">${escapeHtml(block.text)}</p>`;
    case 'callout':
      return `<p style="${p}font-weight:700;color:${INK};">${escapeHtml(clean(block.prefix) || '👉')} ${escapeHtml(block.text)}</p>`;
    case 'quote':
      return `<blockquote style="margin:0 0 12px;padding:8px 14px;border-left:4px solid ${INK};background:${C.wash};font-style:italic;color:${INK};">${escapeHtml(block.text)}</blockquote>`;
    case 'lines':
      return `<p style="${p}line-height:1.75;">${items.map(i => escapeHtml(i)).join('<br>')}</p>`;
    case 'bullet_list':
    case 'numbered_list': {
      const tag = block.type === 'bullet_list' ? 'ul' : 'ol';
      return `<${tag} style="margin:0 0 12px;padding-left:22px;line-height:1.6;color:${C.text};">${items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</${tag}>`;
    }
    case 'link': {
      const href = /^\//.test(block.href || '') ? `${SITE_URL}${block.href}` : (block.href || '');
      return href
        ? `<p style="${p}"><a href="${escapeHtml(href)}" style="color:${C.accent};font-weight:700;">${escapeHtml(block.text)} →</a></p>`
        : `<p style="${p}">${escapeHtml(block.text)}</p>`;
    }
    case 'flow':
      return Array.isArray(block.steps) ? renderFlowEmailHtml(block, escapeHtml) : '';
    default:
      return block.text ? `<p style="${p}">${escapeHtml(block.text)}</p>` : '';
  }
}

function scripturesOf(daily) {
  const list = Array.isArray(daily.scriptures) && daily.scriptures.length
    ? daily.scriptures
    : [{ ref: daily.verse_ref, text: daily.verse_text }];
  return list.filter(s => clean(s.ref) || clean(s.text));
}

// The devotional itself (no title, no outer layout). Used inside emails and the RSS feed.
export function dailyBodyHtml(daily, url) {
  const parts = [];
  if (daily.subtitle) parts.push(`<h2 style="margin:0 0 8px;color:${C.accent};font-size:20px;">${escapeHtml(daily.subtitle)}</h2>`);
  if (daily.tagline) parts.push(`<p style="margin:0 0 16px;line-height:1.6;font-style:italic;color:${INK};">${escapeHtml(daily.tagline)}</p>`);
  const verses = scripturesOf(daily).map(s =>
    `<p style="margin:0 0 8px;line-height:1.6;"><strong>${escapeHtml(s.ref)}</strong><br>${escapeHtml(s.text)}</p>`).join('');
  if (verses) parts.push(`<div style="margin:0 0 18px;padding:10px 14px;border-left:4px solid ${INK};background:${C.wash};">${verses}</div>`);
  (daily.sections || []).forEach(sec => {
    if (sec.label) parts.push(`<h3 style="margin:20px 0 8px;color:${INK};font-size:18px;">${escapeHtml(sec.label)}</h3>`);
    parts.push((sec.blocks || []).map(blockHtml).join(''));
  });
  if (url) {
    parts.push(`<p style="margin:24px 0 0;"><a href="${escapeHtml(url)}" style="display:inline-block;background:${INK};color:${C.onInk};padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:700;">Read &amp; listen on TheWrkShop →</a></p>`);
  }
  return parts.join('\n');
}

export function dailyBodyText(daily, url) {
  const out = [];
  out.push(dailySubject(daily));
  if (daily.tagline) out.push('', clean(daily.tagline));
  scripturesOf(daily).forEach(s => out.push('', `${clean(s.ref)}`, clean(s.text)));
  (daily.sections || []).forEach(sec => {
    out.push('', clean(sec.label).toUpperCase());
    (sec.blocks || []).forEach(b => {
      if (b.type === 'flow' && Array.isArray(b.steps)) out.push(flowPlainText(b, { arrows: true }));
      else if (Array.isArray(b.items)) b.items.forEach(i => out.push((b.type === 'lines' ? '' : '• ') + clean(i)));
      else if (b.type === 'link' && b.href) out.push(`${clean(b.text)}: ${/^\//.test(b.href) ? SITE_URL + b.href : b.href}`);
      else if (b.text) out.push((b.type === 'callout' ? (clean(b.prefix) || '👉') + ' ' : '') + clean(b.text));
    });
  });
  if (url) out.push('', `Read & listen: ${url}`);
  return out.join('\n');
}

// An image URL that every email app can show. Substack cover images are re-served as a
// 1200px-wide JPEG (Substack's default can be WebP, which Outlook doesn't show).
export function emailImageUrl(url) {
  const s = String(url || '');
  const m = s.match(/https(?::|%3A)(?:\/|%2F){2}substack-post-media\.s3\.amazonaws\.com(?:\/|%2F)[^?#\s]+/i);
  if (m) {
    const raw = decodeURIComponent(m[0]);
    return `https://substackcdn.com/image/fetch/w_1200,c_limit,f_jpg,q_auto:good,fl_progressive:steep/${encodeURIComponent(raw)}`;
  }
  return /^https:\/\//.test(s) ? s : '';
}

// Full-width picture under the logo (e.g. the day's Substack cover), linked to the post.
function heroImageHtml(image, href) {
  if (!image || !image.src) return '';
  const img = `<img src="${escapeHtml(image.src)}" width="600" alt="${escapeHtml(image.alt || '')}" style="display:block;width:100%;max-width:600px;height:auto;border:0;">`;
  return `<tr><td style="padding:0;line-height:0;font-size:0;">${href ? `<a href="${escapeHtml(href)}">${img}</a>` : img}</td></tr>`;
}

// Outer email layout: logo, optional picture, title, content, footer.
export function emailLayout({ title, preheader = '', bodyHtml, footerHtml = '', heroHtml = '' }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${C.wash};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.wash};">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.paper};border:1px solid ${C.line};border-radius:12px;overflow:hidden;">
      <tr><td align="center" style="background:${INK};padding:18px;">
        <a href="${SITE_URL}"><img src="${SITE_URL}/assets/images/thewrkshop-logo-transparent-trimmed.png" width="104" height="80" alt="TheWrkShop" style="display:block;border:0;"></a>
      </td></tr>
      ${heroHtml}
      <tr><td style="padding:28px 28px 8px;font-family:Georgia,'Times New Roman',serif;font-size:17px;color:${C.text};">
        <h1 style="margin:0 0 10px;color:${INK};font-size:26px;line-height:1.25;">${escapeHtml(title)}</h1>
        ${bodyHtml}
      </td></tr>
      <tr><td style="padding:24px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${C.muted};">
        ${footerHtml}
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

export function dailyEmail(daily, { url, unsubscribeUrl, image }) {
  const title = clean(daily.title) || 'The Daily';
  const firstVerse = scripturesOf(daily)[0];
  const preheader = clean(daily.subtitle) || clean(daily.tagline) || (firstVerse ? `${clean(firstVerse.ref)} — ${clean(firstVerse.text)}` : '');
  const footerHtml = `You're receiving The Daily because you signed up at thewrkshop.com.<br>
<a href="${escapeHtml(unsubscribeUrl)}" style="color:${C.muted};">Unsubscribe</a> · <a href="${SITE_URL}/daily-archive.html" style="color:${C.muted};">Past Dailies</a> · <a href="https://thewrkshop.substack.com/subscribe" style="color:${C.muted};">TheWrkShop on Substack</a><br>— TheWrkShop`;
  return {
    subject: dailySubject(daily),
    html: emailLayout({ title, preheader, bodyHtml: dailyBodyHtml(daily, url), footerHtml, heroHtml: heroImageHtml(image, url) }),
    text: `${dailyBodyText(daily, url)}\n\n—\nYou're receiving The Daily because you signed up at thewrkshop.com.\nUnsubscribe: ${unsubscribeUrl}\nTheWrkShop on Substack: https://thewrkshop.substack.com/subscribe\n`
  };
}

export function confirmEmail({ firstName, confirmUrl }) {
  const hi = firstName ? `${escapeHtml(firstName)}, one` : 'One';
  const bodyHtml = `
<p style="margin:0 0 14px;line-height:1.6;">${hi} quick step: confirm your email and The Daily will start arriving in your inbox the morning each new one is released.</p>
<p style="margin:22px 0;"><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;background:${INK};color:${C.onInk};padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-family:Arial,Helvetica,sans-serif;">Yes, send me The Daily</a></p>
<p style="margin:0 0 14px;line-height:1.6;color:${C.muted};font-size:15px;">Scripture, reflection, and one clear step to live it out, written for men.</p>`;
  const footerHtml = `If you didn't sign up at thewrkshop.com, you can ignore this email and you won't hear from us.<br>— TheWrkShop`;
  return {
    subject: 'Confirm your email for The Daily',
    html: emailLayout({ title: 'Confirm your email', preheader: 'One click and The Daily will come to you.', bodyHtml, footerHtml }),
    text: `${firstName ? firstName + ', one' : 'One'} quick step: confirm your email and The Daily will start arriving in your inbox the morning each new one is released.\n\nConfirm: ${confirmUrl}\n\nIf you didn't sign up at thewrkshop.com, ignore this email.\n— TheWrkShop\n`
  };
}

// Small branded HTML page returned by the confirm / unsubscribe links.
export function simplePage({ title, message, buttonHref, buttonText, extraHtml = '' }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TheWrkShop — ${escapeHtml(title)}</title>
<link rel="icon" type="image/x-icon" href="/assets/favicon/favicon.ico?v=2">
<meta name="robots" content="noindex">
<style>
  body{margin:0;background:${C.wash};font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:${C.text};}
  header{background:${INK};padding:14px;text-align:center}
  header img{height:56px;width:auto}
  main{max-width:560px;margin:40px auto;padding:0 16px}
  .card{background:${C.paper};border:1px solid ${C.line};border-radius:14px;padding:28px;box-shadow:0 2px 6px rgba(36,61,55,.07)}
  h1{color:${INK};margin:0 0 10px;font-size:1.6rem}
  p{line-height:1.6;margin:0 0 14px}
  .btn{display:inline-block;background:${INK};color:${C.onInk};padding:.7rem 1.2rem;border-radius:6px;text-decoration:none;font-weight:700;border:none;font-size:1rem;cursor:pointer}
  .btn:hover{background:${C.inkHover}}
</style></head>
<body>
<header><a href="/"><img src="/assets/images/thewrkshop-logo-transparent-trimmed.png" alt="TheWrkShop" width="233" height="180"></a></header>
<main><div class="card">
  <h1>${escapeHtml(title)}</h1>
  <p>${message}</p>
  ${extraHtml}
  ${buttonHref ? `<p><a class="btn" href="${escapeHtml(buttonHref)}">${escapeHtml(buttonText)}</a></p>` : ''}
</div></main>
</body></html>`;
}
