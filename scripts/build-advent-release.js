// When God Came Near (Advent): each reading opens on its date at 12:01 am Central.
// Until then its address redirects to /advent/, where it shows "Opens Dec N".
// The site rebuilds every night at 12:01 am Central, so readings open on their own.
// The staging preview shows every reading so S can review ahead.
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { todayCentralISO } from './shared/render-content.js';
import { isStagingPreview } from './shared/seasonal.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REDIRECTS = path.join(ROOT, '_redirects');

const today = todayCentralISO();
// Also covers "Now That He Has Come" (Dec 26-31) and "Who Is on the Throne?" (January), which open the same way.
const pages = [];
for (const [dir, home] of [['advent', '/advent/'], ['now-that-he-has-come', '/now-that-he-has-come/'], ['who-is-on-the-throne', '/who-is-on-the-throne/']]) {
  const s = JSON.parse(await fs.readFile(path.join(ROOT, 'content', dir, 'schedule.json'), 'utf-8'));
  pages.push(...s.pages.map(p => ({ ...p, until: p.until || home })));
}

let lines = [];
try { lines = (await fs.readFile(REDIRECTS, 'utf-8')).split('\n').filter(Boolean); } catch {}
const ours = new Set(pages.flatMap(p => [p.path, p.path + 'index.html', p.path.replace(/\/$/, '')]));
lines = lines.filter(l => !ours.has(l.split(/\s+/)[0]));

const locked = isStagingPreview() ? [] : pages.filter(p => p.release > today);
const rules = locked.flatMap(p => [p.path, p.path + 'index.html', p.path.replace(/\/$/, '')].map(u => `${u}   ${p.until}   302!`));

// Rules go ahead of the catch-all "200" passthroughs so they apply.
const isPassthrough = (l) => /\s200!?$/.test(l);
const ordered = [...lines.filter(l => !isPassthrough(l)), ...rules, ...lines.filter(isPassthrough)];
await fs.writeFile(REDIRECTS, ordered.join('\n') + '\n', 'utf-8');

console.log(`Advent, Now That He Has Come and Who Is on the Throne?: ${pages.length - locked.length} of ${pages.length} readings open on ${today}${isStagingPreview() ? ' (staging preview: all open)' : ''}`);
