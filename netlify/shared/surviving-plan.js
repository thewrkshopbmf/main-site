// Surviving, Not Living — Seven Mornings Out of the Cave: welcome email and 7 day emails.
// Pure content + rendering: no network, no environment.
// Content comes from scripts/surviving/surviving-data.mjs (the same data as the website pages).
// These emails never contain anything a man chose or typed in the walk: only the shared path and,
// optionally, the first thing he named ("worn out", "drifted"…), which adds one short word on Day 1 and Day 4.
import { emailLayout, escapeHtml, SITE_URL, EMAIL_COLORS as C } from './daily-email.js';
import { DISTANCES, DISTANCE_IDS, DAYS, PAGES, V } from '../../scripts/surviving/surviving-data.mjs';

const INK = C.ink;
const ACCENT = C.accent;
const MUTED = C.muted;
const HUB = `${SITE_URL}${PAGES.hub}`;
const PATH = `${SITE_URL}${PAGES.mornings}`;
const SEND = `${SITE_URL}${PAGES.send}`;

export const SURVIVING_DAYS = DAYS.length; // 7
export const SURVIVING_FOCUS = ['general', ...DISTANCE_IDS];

const bible = (ref) => `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref.replace(/–/g, '-'))}&version=NIV`;
const refLinks = (refs) => refs.split(';').map(r => r.trim()).map(r => `<a href="${bible(r)}" style="color:${INK};">${escapeHtml(r)}</a>`).join('; ');
const p = (html, extra = '') => `<p style="margin:0 0 14px;line-height:1.6;${extra}">${html}</p>`;
const btn = (href, text) =>
  `<p style="margin:22px 0;"><a href="${escapeHtml(href)}" style="display:inline-block;background:${INK};color:${C.onInk};padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-family:Arial,Helvetica,sans-serif;">${escapeHtml(text)}</a></p>`;
const box = (label, html) =>
  `<div style="border-left:4px solid ${ACCENT};padding:4px 0 4px 14px;margin:0 0 16px;">
  <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};">${escapeHtml(label)}</p>
  <p style="margin:0;line-height:1.6;">${html}</p></div>`;
const quote = (v) => `<p style="margin:0 0 16px;padding-left:14px;border-left:3px solid ${MUTED};font-style:italic;line-height:1.6;">“${escapeHtml(v[1])}”<br><span style="font-style:normal;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};">${escapeHtml(v[0])} (NIV)</span></p>`;
const hello = (n) => (String(n || '').trim() ? `${escapeHtml(String(n).trim())}, ` : '');
const focusOf = (key) => (DISTANCES[key] ? DISTANCES[key] : null);

const CARE_HTML = `If you’re thinking about ending your life, please call or text 988 (US) right now, or call 911. Depression is real and treatable, and it isn’t a lack of faith.`;
const CARE_TEXT = 'If you are thinking about ending your life, call or text 988 (US) right now, or call 911.';

function footer(unsubscribeUrl, day) {
  const where = day ? `Morning ${day} of ${SURVIVING_DAYS} of Seven Mornings Out of the Cave` : 'Seven Mornings Out of the Cave';
  return {
    html: `${where}, which you asked for at thewrkshop.com. Nothing you chose or typed was ever sent to us; we keep only your email to send the path.<br>
${CARE_HTML}<br>
<a href="${escapeHtml(unsubscribeUrl)}" style="color:${MUTED};">Stop the seven mornings</a> · <a href="${HUB}" style="color:${MUTED};">Surviving, Not Living</a><br>— TheWrkShop`,
    text: `${where}, which you asked for at thewrkshop.com. Nothing you chose or typed was ever sent to us.\n${CARE_TEXT}\nStop the seven mornings: ${unsubscribeUrl}\n— TheWrkShop`
  };
}

/** Welcome email, sent right away. */
export function survivingWelcomeEmail({ firstName, focusKey, unsubscribeUrl }) {
  const f = focusOf(focusKey);
  const bodyHtml = `
${p(`${hello(firstName)}welcome to <strong>Seven Mornings Out of the Cave</strong>.`)}
${p(`Elijah went from the biggest victory of his life to “I have had enough, LORD” in a single day. God didn’t lecture him. He let him sleep, fed him, asked him an honest question, spoke in a gentle whisper and sent him back with a friend for the road.`)}
${p(`Starting tomorrow morning you’ll get one short email a day walking through that story (1 Kings 19): a passage, a question and one step. Five minutes is enough. Miss a morning? Just pick up where you are.`)}
${f ? box('What you named first', `${escapeHtml(f.name)}. ${escapeHtml(f.word)}`) : ''}
${quote(V.mercies)}
<p style="margin:18px 0 8px;font-weight:700;color:${INK};">The seven mornings</p>
<ol style="margin:0 0 14px;padding-left:22px;line-height:1.6;">${DAYS.map(d => `<li>${escapeHtml(d.name)}</li>`).join('')}</ol>
${btn(PATH, 'See the seven mornings')}
${p(`Tonight, do the most spiritual thing a tired man can do: go to bed a little early.`, 'font-size:15px;')}`;
  const foot = footer(unsubscribeUrl, 0);
  const text = [
    `${firstName ? firstName + ', welcome' : 'Welcome'} to Seven Mornings Out of the Cave.`,
    'Starting tomorrow morning: one short email a day walking through 1 Kings 19. A passage, a question and one step.',
    f ? `What you named first: ${f.name}. ${f.word}` : '',
    '',
    `"${V.mercies[1]}" (${V.mercies[0]}, NIV)`,
    '',
    ...DAYS.map((d, i) => `${i + 1}. ${d.name}`),
    '',
    `The seven mornings: ${PATH}`,
    '',
    foot.text
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  return {
    subject: 'Seven mornings out of the cave start tomorrow',
    html: emailLayout({ title: 'Surviving, Not Living', preheader: 'One short email a day for a week, walking through 1 Kings 19.', bodyHtml, footerHtml: foot.html }),
    text
  };
}

/** One morning of the path (day is 1–7). */
export function survivingDayEmail({ day, focusKey, firstName, unsubscribeUrl }) {
  const d = DAYS[day - 1];
  const f = focusOf(focusKey);
  const extra = {
    1: f ? box('For what you named first', `${escapeHtml(f.name)}: ${escapeHtml(f.step)}`) : '',
    4: f ? `${box('A word for you', escapeHtml(f.word))}${quote(f.verse)}` : '',
    5: p(`Know another man who’s surviving? <a href="${SEND}" style="color:${INK};">Send him a personal link</a> with your name on it.`, 'font-size:15px;'),
    7: `${p('Look back over the week without grading yourself. Where did you rest? Where did you tell the truth? Who did you tell? That’s what walking out of the cave looks like.')}
${p('If you want to keep going, The Daily brings one Scripture, one hard question and one step to your inbox every weekday morning.')}
${btn(`${SITE_URL}/daily.html`, 'Get The Daily')}
${p(`Want a few men to walk with? <a href="${SITE_URL}/get-known.html" style="color:${INK};">Start a conversation</a>. No pressure, no agenda.`, 'font-size:15px;')}`
  }[day] || '';

  const bodyHtml = `
<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:${ACCENT};">Morning ${day} of ${SURVIVING_DAYS} · Out of the Cave</p>
${day === 1 ? p(`${hello(firstName)}here’s this morning. Five minutes is enough.`) : ''}
${box('Read', refLinks(d.read))}
${box('Reflect', escapeHtml(d.reflect))}
${box('Practice', escapeHtml(d.practice))}
${extra}
${day < 7 ? btn(`${PATH}#day-${day}`, 'Check off this morning') : ''}`;

  const foot = footer(unsubscribeUrl, day);
  const text = [
    `MORNING ${day} OF ${SURVIVING_DAYS} · ${d.name}`,
    `Read: ${d.read}`,
    `Reflect: ${d.reflect}`,
    `Practice: ${d.practice}`,
    f && day === 1 ? `For what you named first, ${f.name}: ${f.step}` : null,
    f && day === 4 ? `A word for you: ${f.word} "${f.verse[1]}" (${f.verse[0]})` : null,
    day === 5 ? `Know another man who's surviving? Send him a personal link: ${SEND}` : null,
    day === 7 ? `Keep going with The Daily: ${SITE_URL}/daily.html` : null,
    '',
    `The seven mornings: ${PATH}`,
    '',
    foot.text
  ].filter(l => l !== null).join('\n');

  return {
    subject: `Morning ${day}: ${d.name}`,
    html: emailLayout({ title: d.name, preheader: `Read ${d.read}. ${d.practice}`, bodyHtml, footerHtml: foot.html }),
    text
  };
}

/** Validate the optional focus the browser sends. Anything unknown becomes 'general'. */
export function cleanSurvivingFocus(input) {
  const v = String(input || '').trim().toLowerCase();
  return SURVIVING_FOCUS.includes(v) ? v : 'general';
}
