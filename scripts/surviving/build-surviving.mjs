// Builds "Surviving, Not Living" from scripts/surviving/surviving-data.mjs:
//   surviving/index.html                    the encounter (1 Kings 19, night to dawn) + teaching for search
//   surviving/send/index.html               send a personal link to a brother
//   surviving/when-a-brother-says/index.html  reply guide for friends and group leaders
//   surviving/seven-mornings/index.html     Seven Mornings Out of the Cave (+ optional email)
//   surviving/surviving-data.js             the same data for the browser (window.TWS_SURVIVING)
//
// Usage:  node scripts/surviving/build-surviving.mjs
// Not part of the Netlify build: run it after editing the data, then commit the output.
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as D from './surviving-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = 'https://thewrkshop.com';
const OG = `${SITE}/assets/og/surviving.png`;
const VER = '1'; // bump to bust browser caches of surviving.js / surviving.css
const P = D.PAGES;

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bible = (ref) => `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref.replace(/–/g, '-'))}&version=NIV`;
const refLinks = (refs) => refs.split(';').map(r => r.trim()).map(r => `<a href="${bible(r)}" target="_blank" rel="noopener">${esc(r)}</a>`).join('; ');
const json = (o) => JSON.stringify(o, null, 2).replace(/</g, '\\u003c');
const verse = (v, cls = '') => `<blockquote class="sv-verse${cls ? ' ' + cls : ''}"><p>“${esc(v[1])}”</p><cite>${esc(v[0])} (NIV)</cite></blockquote>`;

const publisher = { '@id': `${SITE}/#organization`, '@type': 'Organization', name: 'TheWrkShop', url: SITE };
const webPage = (name, url, description, extra = {}) => ({
  '@context': 'https://schema.org', '@type': 'WebPage', name, url: `${SITE}${url}`, description,
  inLanguage: 'en-US', isAccessibleForFree: true, publisher, isPartOf: { '@id': `${SITE}/#website` }, ...extra
});

function head({ title, description, url, ogTitle, jsonLd, keywords }) {
  const ld = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map(o => `  <script type="application/ld+json">
${json(o)}
  </script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="/style.css"/>
  <link rel="stylesheet" href="/patterns/patterns.css"/>
  <link rel="stylesheet" href="/surviving/surviving.css?v=${VER}"/>
  <link rel="icon" type="image/x-icon" href="/assets/favicon/favicon.ico?v=2">
  <meta name="description" content="${esc(description)}"/>${keywords ? `
  <meta name="keywords" content="${esc(keywords)}"/>` : ''}
  <link rel="canonical" href="${SITE}${url}"/>
  <meta property="og:site_name" content="TheWrkShop"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="${esc(ogTitle || title)}"/>
  <meta property="og:description" content="${esc(description)}"/>
  <meta property="og:url" content="${SITE}${url}"/>
  <meta property="og:image" content="${OG}"/>
  <meta property="og:image:width" content="1200"/>
  <meta property="og:image:height" content="630"/>
  <meta name="twitter:card" content="summary_large_image"/>
${ld}
  <!-- Google Analytics: page views and start/finish counts only, never answers. -->
  <script src="/scripts/site-safety.js" defer></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-N48478JV2Z');</script>
</head>`;
}

const FOOTER = `
  <footer>
    <div class="footer-content">
      <nav class="footer-links" aria-label="Browse">
        <a href="/upstream/">Start Here</a>
        <a href="/daily.html">The Daily</a>
        <a href="/leadership/">Leadership</a>
        <a href="/get-known.html">Groups</a>
        <a href="/library/">Library</a>
        <a href="/blog-archive.html">Blog</a>
        <a href="/podcasts.html">Podcast</a>
        <a href="/resources.html">Resources</a>
        <a href="/#contact">Contact</a>
        <a href="/privacy/">Privacy</a>
      </nav>
      <div class="footer-logo"><img src="/assets/images/thewrkshop-logo-transparent-trimmed.png" alt="TheWrkShop" width="233" height="180" loading="lazy"></div>
      <p>&copy; 2026 <span class="sitename"></span>. All rights reserved.</p>
    </div>
  </footer>`;

const PRINT_BRAND = `    <div class="sv-print-brand"><img src="/assets/images/thewrkshop-logo-transparent-trimmed.png" alt="TheWrkShop" width="233" height="180"><span>thewrkshop.com</span></div>`;
const RIGHTS = `<p class="sv-print-rights">© 2026 TheWrkShop · thewrkshop.com. Free for personal and group use. Please don’t sell, edit or republish it without permission.</p>`;

const CARE_NOTE = 'This is a Christian spiritual reflection, not a psychological assessment or a diagnosis. Feeling numb, hopeless or far from God for a long time can also be depression. That’s real, it’s treatable, and it isn’t a lack of faith. Please talk with a doctor or licensed counselor and a pastor you trust. If you are thinking about ending your life, call or text 988 in the US right now, or call 911.';

function page({ key, title, description, ogTitle, jsonLd, keywords, body, bodyClass = '' }) {
  return `${head({ title, description, url: P[key], ogTitle, jsonLd, keywords })}
<body class="pt-page sv-page${bodyClass ? ' ' + bodyClass : ''}" data-sv="${key}">
  <div id="site-header"></div>
  <main>
${PRINT_BRAND}
${body}
  </main>
${FOOTER}

  <script src="/script.js"></script>
  <script src="/surviving/surviving-data.js?v=${VER}"></script>
  <script src="/surviving/surviving.js?v=${VER}"></script>
</body>
</html>
`;
}

function hero({ crumb, eyebrow, h1, lead, extra = '' }) {
  return `    <section class="pt-hero sv-hero">
      <div class="pt-narrow">
        <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="${P.hub}">Surviving, Not Living</a> / ${esc(crumb)}</nav>
        <span class="pt-eyebrow">${esc(eyebrow)}</span>
        <h1 class="pt-h1">${h1}</h1>
        <p class="pt-lead">${lead}</p>
${extra}      </div>
    </section>`;
}

const shareRow = (url, title, text) => `<div class="sv-share pt-no-print" data-url="${SITE}${url}" data-title="${esc(title)}">
          <span>Share</span>
          <button type="button" data-share="native">Share</button>
          <button type="button" data-share="copy">Copy link</button>
          <a href="sms:?&amp;body=${encodeURIComponent(text + ' ' + SITE + url)}">Text</a>
          <a href="mailto:?subject=${encodeURIComponent(title)}&amp;body=${encodeURIComponent(text + ' ' + SITE + url)}">Email</a>
        </div>`;

// ---------------------------------------------------------------- the encounter (hub)
const HUB_TITLE = 'Surviving, Not Living: When God Feels Far Away | TheWrkShop';
const HUB_DESC = 'Surviving, not thriving? Feeling distant from God? Walk through 1 Kings 19 with Elijah, one screen at a time: rest, honesty, God’s gentle whisper and the way back. Free, private, about 10 minutes.';
const MOVES = [
  ['Rest', '1 Kings 19:5–8', 'God’s first answer to a prophet who wanted to quit was sleep and food. Twice. No sermon, no correction. He treated exhaustion like exhaustion.'],
  ['Honesty', '1 Kings 19:9–10', '“What are you doing here, Elijah?” God asked a question and let him answer. Some of what Elijah said was true and some wasn’t. God let him say it all.'],
  ['Presence', '1 Kings 19:11–13', 'Not the wind, the earthquake or the fire. God came in a gentle whisper. Men waiting for something loud often miss Him speaking quietly.'],
  ['Purpose and a companion', '1 Kings 19:15–21', 'God didn’t retire him. He sent him back with a next assignment, reminded him of seven thousand others, and gave him Elisha for the road.']
];
const FAQS = [
  ['Why do I feel distant from God?', 'Most men who feel far from God are in one of a handful of places: worn out, slowly drifted, disappointed with God, hiding something, carrying it alone, busy for God but not with Him, or carrying a hurt they haven’t faced. Feeling far isn’t proof that God is far. Psalm 139:7 asks, “Where can I flee from your presence?” The answer is nowhere.'],
  ['What does “surviving, not thriving” mean?', 'It describes a season where you are getting through each day but not really living: functioning at work and home, showing up, but running on empty inside. Jesus said He came so we could “have life, and have it to the full” (John 10:10). Surviving is getting through the day. Living is walking through it with Him.'],
  ['Is it a sin to feel far from God?', 'No. Elijah, David and Jesus Himself (“My God, my God, why have you forsaken me?”) all spoke honestly about feeling distant. Sometimes distance comes from sin, and God calls you back gently. Often it comes from exhaustion, grief or disappointment. Either way, the way back starts with telling Him the truth.'],
  ['How do I get close to God again?', 'Start where God started with Elijah: rest your body, tell God honestly where you are, make space to listen in quiet, and tell one other man the truth. You don’t have to fix yourself first. Small daily steps matter more than one big decision.'],
  ['Could this be depression?', 'It might be. Feeling hopeless, numb or uninterested in things you used to enjoy for weeks at a time can be depression, and that is real and treatable. It isn’t a lack of faith. Talk with a doctor or licensed counselor and a pastor you trust. If you are thinking about ending your life, call or text 988 in the US.']
];

const hub = page({
  key: 'hub',
  title: HUB_TITLE,
  ogTitle: 'Surviving, Not Living',
  description: HUB_DESC,
  keywords: 'surviving not living, surviving not thriving, feel distant from God, feel far from God, spiritual dry season, spiritual burnout, Elijah 1 Kings 19',
  jsonLd: [
    webPage('Surviving, Not Living: When God Feels Far Away', P.hub, HUB_DESC, {
      about: ['1 Kings 19', 'Spiritual dryness', 'Feeling distant from God'],
      hasPart: [P.send, P.brother, P.mornings].map(u => ({ '@type': 'WebPage', url: `${SITE}${u}` }))
    }),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ],
  bodyClass: 'sv-hub',
  body: `    <section class="sv-scene" id="svScene" style="--dawn:0" aria-label="Surviving, Not Living: a walk through 1 Kings 19">
      <div class="sv-sky" aria-hidden="true">
        <div class="sv-sky-night"></div><div class="sv-sky-dawn"></div><div class="sv-sky-day"></div>
        <div class="sv-stars"></div>
        <div class="sv-sun"></div>
        <svg class="sv-land" viewBox="0 0 1200 220" preserveAspectRatio="none"><path d="M0 150 C 200 120 380 170 600 140 S 1000 110 1200 135 L1200 220 L0 220 Z"/></svg>
        <svg class="sv-tree" viewBox="0 0 200 180"><path d="M98 178 C 100 150 96 128 100 104 M100 120 C 84 112 70 104 58 92 M100 112 C 118 102 132 96 146 84 M100 104 C 98 90 104 80 102 66" /><g class="sv-tree-leaves"><ellipse cx="60" cy="86" rx="34" ry="16"/><ellipse cx="146" cy="78" rx="36" ry="17"/><ellipse cx="102" cy="58" rx="46" ry="22"/><ellipse cx="80" cy="70" rx="28" ry="13"/><ellipse cx="126" cy="64" rx="30" ry="14"/></g></svg>
      </div>
      <div class="sv-stage-wrap">
        <div class="sv-card" id="svApp" aria-live="polite">
          <span class="pt-eyebrow">Surviving, Not Living</span>
          <h1 class="sv-h1">If you’ve been surviving, not living, this is for you.</h1>
          <p class="sv-lead">Walk with one man who got there too: Elijah. About 10 minutes, one screen at a time. Nothing you choose leaves your screen.</p>
          <noscript><p>This walk needs JavaScript. You can still read <a href="https://www.biblegateway.com/passage/?search=1%20Kings%2019&amp;version=NIV">1 Kings 19</a>, the <a href="${P.mornings}">Seven Mornings</a> path and the teaching below.</p></noscript>
        </div>
      </div>
    </section>

    <section class="pt-section sv-teach" id="teaching">
      <div class="pt-narrow">
        ${shareRow(P.hub, 'Surviving, Not Living', 'If you’ve been surviving, not living, this is worth ten minutes:')}
        <span class="pt-label">The teaching</span>
        <h2 class="pt-h2">When you’re surviving, not living</h2>
        <p>Some people call it surviving, not thriving. You get up, you work, you show up for your family, maybe you go to church. From the outside you’re fine. Inside you’re running on fumes, and God feels a long way off.</p>
        <p>Here’s the hard truth and the good news in one sentence: <strong>feeling far from God isn’t proof that God is far from you.</strong></p>
        ${verse(D.V.flee)}
        <p>Elijah felt it under a broom bush. David felt it (“Why, my soul, are you downcast?”). Jesus Himself cried from the cross, “My God, my God, why have you forsaken me?” Distance shows up in the story of almost every man God ever used. It isn’t the end of the story. It’s often where the way back begins.</p>

        <h2 class="pt-h2 sv-gap">How God brought Elijah back</h2>
        <p>One day Elijah watched God answer with fire on Mount Carmel. The next day one threat sent him running. He ended up alone in the wilderness, telling God, “I have had enough.” Look at what God did next. It’s the same way He meets tired men now.</p>
        <ol class="sv-moves">
${MOVES.map(([t, r, x], i) => `          <li><span class="sv-move-n">${i + 1}</span><div><h3>${esc(t)}</h3><p class="sv-move-ref">${refLinks(r)}</p><p>${esc(x)}</p></div></li>`).join('\n')}
        </ol>

        <h2 class="pt-h2 sv-gap">Why you might feel far from God</h2>
        <p>Distance has different roots, and each one needs a different first step. Most men find more than one of these is true.</p>
        <dl class="sv-kinds">
${D.DISTANCE_IDS.filter(k => k !== 'unknown').map(k => { const d = D.DISTANCES[k]; return `          <div><dt>${esc(d.name)}</dt><dd>${esc(d.word)} <span class="sv-kind-ref">${refLinks(d.verse[0])}</span></dd></div>`; }).join('\n')}
        </dl>
        <div class="pt-actions pt-no-print"><a class="pt-btn pt-btn--ember" href="#svScene" data-sv-restart-top>Walk through it with Elijah</a></div>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-wrap">
        <div class="pt-cards">
          <a class="pt-card" href="${P.send}">
            <span class="pt-theme">Know a man who’s surviving?</span>
            <h3>Send this to a brother</h3>
            <p>Make him a personal link that opens with your name and a note that you’re praying for him. Plus a ready-to-send text.</p>
            <span class="pt-go">Make his link →</span>
          </a>
          <a class="pt-card" href="${P.brother}">
            <span class="pt-theme">For friends and leaders</span>
            <h3>When a brother says, “I’m just surviving”</h3>
            <p>What to text back, questions that open the door, what not to say, and when it’s more than a dry season.</p>
            <span class="pt-go">Read the guide →</span>
          </a>
          <a class="pt-card" href="${P.mornings}">
            <span class="pt-theme">Free · 7 days</span>
            <h3>Seven Mornings Out of the Cave</h3>
            <p>One short passage, one question and one step a day through 1 Kings 19. Read it here or get it by email.</p>
            <span class="pt-go">Start the seven mornings →</span>
          </a>
        </div>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow">
        <h2 class="pt-h2">Questions men ask</h2>
${FAQS.map(([q, a]) => `        <details class="sv-faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
        <p class="sv-more">Related: <a href="${P.question}">Why do I feel distant from God?</a> · <a href="/tools/built-for-more/">Built for More</a> · <a href="/after-the-amen/">After the Amen</a> · <a href="/belief/">I Believe. Help My Unbelief.</a></p>
        ${RIGHTS}
        <p class="pt-note">Private by design: what you choose and type in the walk stays in this browser tab and is never sent to TheWrkShop. Closing the tab erases it. ${esc(CARE_NOTE)}</p>
      </div>
    </section>`
});

// ---------------------------------------------------------------- send to a brother
const SEND_DESC = 'Know a man who’s surviving, not living? Make him a personal link to a free 10-minute walk through 1 Kings 19 that opens with your name, plus a ready-to-send text. Nothing is stored.';
const send = page({
  key: 'send',
  title: 'Send This to a Brother Who’s Surviving, Not Living | TheWrkShop',
  ogTitle: 'Send This to a Brother',
  description: SEND_DESC,
  jsonLd: webPage('Send This to a Brother', P.send, SEND_DESC),
  body: `${hero({ crumb: 'Send to a brother', eyebrow: 'Know a man who’s surviving?', h1: 'Send this to a <em>brother</em>', lead: 'He’ll get a personal link that opens with your name and a simple note: you’re praying for him. Then he walks through 1 Kings 19 at his own pace.' })}
    <section class="pt-tool">
      <div class="pt-narrow">
        <div class="pt-tool-card" id="svSend" aria-live="polite"><noscript><p>This needs JavaScript. You can still send him the link: <a href="${P.hub}">${SITE}${P.hub}</a></p></noscript></div>
        <div class="pt-callout">
          <p><strong>Before you send it, pray for him by name.</strong> The link tells him you’re praying. Make it true.</p>
          <p>Then follow up in a few days. A link is a door, not a conversation. <a href="${P.brother}">Here’s how to have the conversation.</a></p>
        </div>
        <p class="pt-note">Your names go only into the link itself. Nothing is saved or sent to TheWrkShop. Only first names, letters only, up to 30 characters.</p>
      </div>
    </section>`
});

// ---------------------------------------------------------------- when a brother says
const BRO_DESC = 'A brother texts, “I’ve been surviving, not living. I feel distant from God.” What do you say? Text replies, five questions that open the door, what not to say, and when it’s more than a dry season.';
const REPLIES = [
  'Thank you for telling me the truth. That took guts. Can I call you tonight, or grab coffee this week?',
  'I’ve been there. You’re not crazy and you’re not alone. When’s a good time to talk?',
  'No need to have it figured out. I just want to hear how you’re really doing. Coffee’s on me.',
  'I’m praying for you today. Not a fix-it prayer, just asking God to meet you right where you are. Can we talk soon?'
];
const QUESTIONS = [
  ['What does surviving look like for you right now?', 'Let him describe it in his words. Don’t interpret yet.'],
  ['When’s the last time you felt really alive?', 'This often shows you what’s missing better than any diagnosis.'],
  ['What’s taking the most out of you?', 'Work, home, money, health, a relationship. Name the drain.'],
  ['When you say you feel far from God, does it feel like He moved, or like you did?', 'The answer tells you whether you’re looking at disappointment, drift, shame or exhaustion.'],
  ['Who else knows?', 'If the answer is “no one,” you’ve found part of the problem, and you’re already part of the answer.'],
  ['What would help this week? Not fix. Help.', 'Then do the thing he names, if you can.']
];
const DONTS = [
  ['“Just pray more and read your Bible more.”', 'He probably already feels guilty. Pile-on advice confirms he’s failing.'],
  ['“Everybody goes through that.”', 'True, and it closes the door. He hears “not a big deal.”'],
  ['A verse with no follow-up.', 'Scripture is powerful. A verse dropped like a business card isn’t presence.'],
  ['“At least…”', 'At least you have a job, a family, your health. Comparison shrinks his pain without healing it.'],
  ['Jumping to your own story.', 'Your story can help later. Right now it moves the spotlight off him.'],
  ['Only sending a link.', 'Send the link after you’ve talked, or with a real invitation to talk.']
];
const brother = page({
  key: 'brother',
  title: 'When a Brother Says “I’m Just Surviving”: What to Say | TheWrkShop',
  ogTitle: 'When a Brother Says, “I’m Just Surviving”',
  description: BRO_DESC,
  jsonLd: webPage('When a Brother Says, “I’m Just Surviving”', P.brother, BRO_DESC, { audience: { '@type': 'Audience', audienceType: 'Friends, small group leaders and pastors' } }),
  body: `${hero({ crumb: 'When a brother says', eyebrow: 'For friends, group leaders and pastors', h1: 'When a brother says, <em>“I’m just surviving.”</em>', lead: 'Someone just trusted you with the truth. Men almost never say this out loud. Your first reply matters more than your best advice.' })}
    <section class="pt-tool">
      <div class="pt-narrow sv-guide">
        ${shareRow(P.brother, 'When a brother says, “I’m just surviving”', 'For anyone a friend has told, “I’m just surviving”:')}

        <h2 class="pt-h3">1. Reply the same day</h2>
        <p>Don’t wait until you’ve figured out what to say. Something short and warm beats something wise and late. Tap to copy one of these and make it yours.</p>
        <div class="sv-replies">
${REPLIES.map((r, i) => `          <div class="sv-reply"><p>${esc(r)}</p><div class="sv-reply-actions pt-no-print"><button type="button" class="sv-mini" data-copy="${esc(r)}">Copy</button><a class="sv-mini" href="sms:?&amp;body=${encodeURIComponent(r)}">Text</a></div></div>`).join('\n')}
        </div>
        <p class="pt-feedback pt-no-print" id="svCopyFb" aria-live="polite"></p>

        <h2 class="pt-h3 sv-gap">2. Then sit with him</h2>
        <p>In person if you can, by phone if you can’t. Ask more than you tell. These open the door:</p>
        <ol class="sv-qs">
${QUESTIONS.map(([q, n]) => `          <li><strong>${esc(q)}</strong><span>${esc(n)}</span></li>`).join('\n')}
        </ol>

        <h2 class="pt-h3 sv-gap">3. What not to say</h2>
        <ul class="sv-donts">
${DONTS.map(([q, n]) => `          <li><strong>${esc(q)}</strong> <span>${esc(n)}</span></li>`).join('\n')}
        </ul>

        <h2 class="pt-h3 sv-gap">4. Do for him what God did for Elijah</h2>
        <ul class="sv-elijah">
          <li><strong>Rest.</strong> Ask about sleep, food and time off before you ask about his quiet time. God fed Elijah before He talked theology (${refLinks('1 Kings 19:5–8')}).</li>
          <li><strong>Honesty.</strong> Let him say what he feels, even the parts that aren’t quite true. God let Elijah say “I am the only one left” before He corrected him (${refLinks('1 Kings 19:9–10')}).</li>
          <li><strong>Presence.</strong> Be the quiet friend, not the loud fixer. God came in a gentle whisper (${refLinks('1 Kings 19:11–13')}).</li>
          <li><strong>Companionship.</strong> Follow up in three days. Then again. God gave Elijah Elisha for the road (${refLinks('1 Kings 19:19–21')}).</li>
        </ul>

        <h2 class="pt-h3 sv-gap">5. Give him something to walk through</h2>
        <p>Once you’ve talked, give him the <a href="${P.hub}">Surviving, Not Living</a> walk. It takes about 10 minutes, it’s private, and it ends with a letter written to him from Scripture. You can send him a personal link with your name on it.</p>
        <div class="pt-actions pt-no-print"><a class="pt-btn pt-btn--ember" href="${P.send}">Make his personal link</a><a class="pt-btn pt-btn--ghost" href="${P.mornings}">Seven Mornings path</a></div>

        <div class="sv-care sv-gap" role="note">
          <span class="pt-label">When it’s more than a dry season</span>
          <h2 class="pt-h3">Know the signs, and ask directly</h2>
          <p>A dry season and depression can look alike from the outside. Pay attention if you notice:</p>
          <ul>
${D.CARE_SIGNS.map(s => `            <li>${esc(s)}</li>`).join('\n')}
          </ul>
          <p>If you’re worried, ask him plainly: <strong>“Are you thinking about ending your life?”</strong> Asking doesn’t put the idea in his head. It tells him it’s safe to answer.</p>
          <p>If he says yes, stay with him. Call or text <strong>988</strong> together (US), or call <strong>911</strong> if he’s in danger right now. Bring in his pastor and encourage a licensed counselor. You’re his brother, not his therapist, and you don’t have to carry this alone either.</p>
        </div>

        <h2 class="pt-h3 sv-gap">Leading a group? A 45-minute session on 1 Kings 19</h2>
        <ul class="sv-format">
          <li><strong>5 min</strong><span>Ask: “On a scale from living to numb, where’s your week been?” Let men pass.</span></li>
          <li><strong>10 min</strong><span>Read 1 Kings 19:1–8. What surprises you about how God treated Elijah?</span></li>
          <li><strong>10 min</strong><span>Read 1 Kings 19:9–13. God asked, “What are you doing here?” How would you answer Him tonight?</span></li>
          <li><strong>10 min</strong><span>Read 1 Kings 19:14–21. Where has isolation been lying to you about the numbers?</span></li>
          <li><strong>10 min</strong><span>Pair up. Each man names one step for this week and who will check on him.</span></li>
        </ul>
        <p><strong>Discussion prompts</strong></p>
        <ol>
          <li>When have you gone from a high point to empty almost overnight?</li>
          <li>What does your body need that you’ve been treating as optional?</li>
          <li>Have you ever waited for God to do something loud and missed something quiet?</li>
          <li>Who is your Elisha? Who could you be one for?</li>
        </ol>
        <div class="pt-actions pt-no-print"><button type="button" class="pt-btn pt-btn--ghost" data-print>Print this guide</button></div>
        ${RIGHTS}
      </div>
    </section>`
});

// ---------------------------------------------------------------- seven mornings
const MORN_DESC = 'Seven Mornings Out of the Cave: a free seven-day path through 1 Kings 19 for men who are surviving, not living. One passage, one question and one step each morning. Read it here or get it by email.';
const mornings = page({
  key: 'mornings',
  title: 'Seven Mornings Out of the Cave: A 1 Kings 19 Path | TheWrkShop',
  ogTitle: 'Seven Mornings Out of the Cave',
  description: MORN_DESC,
  jsonLd: webPage('Seven Mornings Out of the Cave', P.mornings, MORN_DESC, { about: '1 Kings 19' }),
  body: `${hero({ crumb: 'Seven Mornings', eyebrow: 'Free · 7 days · 1 Kings 19', h1: 'Seven mornings <em>out of the cave</em>', lead: 'Not a performance test. One passage, one question and one step each morning, walking where Elijah walked. Miss a day? Pick up where you are.', extra: `        ${verse(D.V.mercies, 'sv-verse--hero')}\n` })}
    <section class="pt-tool">
      <div class="pt-narrow">
        <div class="pt-tool-card">
          <ol class="pt-days sv-days" id="svDays">
${D.DAYS.map((d, i) => `            <li id="day-${i + 1}">
              <label>
                <input type="checkbox" data-day="${i}" aria-label="Mark morning ${i + 1} done">
                <span class="pt-day-num">Day ${i + 1}</span>
                <span class="pt-day-text"><strong>${esc(d.name)}</strong><br>
                  <span class="sv-day-line"><b>Read:</b> ${refLinks(d.read)}</span>
                  <span class="sv-day-line"><b>Reflect:</b> ${esc(d.reflect)}</span>
                  <span class="sv-day-line"><b>Practice:</b> ${esc(d.practice)}</span>
                </span>
              </label>
            </li>`).join('\n')}
          </ol>
          <p class="pt-progress" id="svDaysProgress" aria-live="polite"></p>
          <div class="pt-actions pt-no-print">
            <button type="button" class="pt-btn pt-btn--ghost" data-print>Print the seven mornings</button>
            <a class="pt-btn pt-btn--ghost" href="${P.hub}">Take the 10-minute walk first</a>
          </div>
          <div id="email"></div>
          <div id="svPlan"></div>
        </div>
        ${RIGHTS}
        <p class="pt-note">Checking off a day saves only on this device. If you choose to get the path by email, we keep your email, first name (optional) and, only if you took the walk, the one thing you named first. Never what you typed. Stop anytime from any email. ${esc(CARE_NOTE)}</p>
      </div>
    </section>`
});

// ---------------------------------------------------------------- write
const browserData = {
  pages: P, v: D.V, gauge: D.GAUGE, body: D.BODY, distances: D.DISTANCES, ids: D.DISTANCE_IDS,
  stillness: D.STILLNESS, commonSteps: D.COMMON_STEPS, days: D.DAYS, careSigns: D.CARE_SIGNS
};
const out = [
  ['surviving/index.html', hub],
  ['surviving/send/index.html', send],
  ['surviving/when-a-brother-says/index.html', brother],
  ['surviving/seven-mornings/index.html', mornings],
  ['surviving/surviving-data.js', `/* Generated by scripts/surviving/build-surviving.mjs from surviving-data.mjs. Do not edit by hand. */\nwindow.TWS_SURVIVING = ${json(browserData)};\n`]
];
for (const [rel, content] of out) {
  const file = path.join(ROOT, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
  console.log('wrote', rel);
}
