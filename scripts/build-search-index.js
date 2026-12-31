// Builds /data/search-index.json for the site search at /search/.
// Runs after build:sitemap, so it covers exactly the public pages in sitemap.xml
// (Dailies, blog, leadership, tools, studies, topics, questions, resources...).
// Each entry: u = path, t = title, d = description, h = main heading, k = extra words
// (its topics' plain search phrases), y = kind of page, dt = date when known.
// Topics (content/topics.json) ride along so a search for "porn" or "temper" finds the
// right topic even when a page never uses that word.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = 'https://thewrkshop.com';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const decode = (s = '') => s
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;|&#8217;/g, '’')
  .replace(/&lsquo;|&#8216;/g, '‘').replace(/&ldquo;|&#8220;/g, '“').replace(/&rdquo;|&#8221;/g, '”')
  .replace(/&mdash;|&#8212;/g, '—').replace(/&ndash;|&#8211;/g, '–').replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&hellip;/g, '…');
const strip = (s = '') => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const pick = (html, re) => { const m = html.match(re); return m ? strip(m[1]) : ''; };

function kindOf(u) {
  if (u.startsWith('/daily/') || u.startsWith('/advent/') || u.startsWith('/now-that-he-has-come/') || u.startsWith('/who-is-on-the-throne/')) return 'Daily';
  if (u.startsWith('/blog/')) return 'Blog';
  if (u.startsWith('/leadership/')) return 'Leadership';
  if (u.startsWith('/questions/')) return 'Question';
  if (u.startsWith('/topics/')) return 'Topic';
  if (u.startsWith('/studies/')) return 'Study';
  if (u.startsWith('/tools/') || u.startsWith('/patterns/') || u.startsWith('/one-verse-man/') ||
      u.startsWith('/belief/') || u.startsWith('/surviving/') || u.startsWith('/prayer/') || u.startsWith('/after-the-amen/')) return 'Tool';
  if (u.startsWith('/sub-pages/') || u.startsWith('/library/') || u.startsWith('/infographics/') || u.startsWith('/downloads/')) return 'Resource';
  return 'Page';
}

function fileFor(u) {
  if (u.endsWith('/')) return u.slice(1) + 'index.html';
  return u.slice(1);
}

const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]).replace(SITE, '') || '/');

// Topics each page belongs to (from the topic system), by path.
const topicsByHref = new Map();
try {
  const entries = JSON.parse(read('data/topic-entries.json'));
  for (const e of entries) if (e.href && Array.isArray(e.topics)) topicsByHref.set(e.href.split('#')[0], e.topics);
} catch { /* topic data not built: fine */ }

const topicData = JSON.parse(read('content/topics.json')).topics || [];
const topicBySlug = new Map(topicData.map(t => [t.slug, t]));

const pages = [];
for (const u of urls) {
  const file = path.join(ROOT, fileFor(u));
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
  const t = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i).replace(/\s*[|–—-]\s*TheWrkShop\s*$/i, '');
  const d = pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const h = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const dt = (u.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] ||
    pick(html, /<meta[^>]+property=["']article:published_time["'][^>]+content=["'](\d{4}-\d{2}-\d{2})/i) || '';
  const slugs = topicsByHref.get(u) || [];
  const topicSlug = u.startsWith('/topics/') ? u.split('/')[2] : '';
  const k = [...new Set([
    ...slugs.map(s => topicBySlug.get(s)?.name || ''),
    ...(topicSlug && topicBySlug.get(topicSlug) ? topicBySlug.get(topicSlug).search_phrases || [] : [])
  ].filter(Boolean))].join(' · ');
  if (!t && !h) continue;
  const entry = { u, t: t || h, y: kindOf(u) };
  if (d) entry.d = d.slice(0, 240);
  if (h && h !== entry.t) entry.h = h.slice(0, 140);
  if (k) entry.k = k;
  if (slugs.length) entry.s = slugs;
  if (dt) entry.dt = dt;
  pages.push(entry);
}

const topics = topicData.map(t => ({
  slug: t.slug, name: t.name, u: `/topics/${t.slug}/`,
  phrases: t.search_phrases || [], match: t.match || []
}));

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/search-index.json'), JSON.stringify({ built: new Date().toISOString(), topics, pages }));
console.log(`[build:search] ${pages.length} pages, ${topics.length} topics → data/search-index.json`);
