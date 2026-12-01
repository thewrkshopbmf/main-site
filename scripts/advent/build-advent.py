#!/usr/bin/env python3
"""Build the "When God Came Near" Advent devotional pages under /advent/.

Source: content/advent/when-god-came-near-master-v2.txt (Canonical Manuscript Master v2.0,
exported from S's ChatGPT handoff on Nov 28, 2026). The manuscript text is used as written;
this script only lays it out.

Run locally after editing the manuscript (not part of the Netlify build):
  python3 scripts/advent/build-advent.py

Writes:
  advent/index.html                       landing page
  advent/prologue/index.html              November 30
  advent/day-01/ ... advent/day-25/       December 1-25
  advent/reflection-1/ ... reflection-5/  optional movement reflections
  content/advent/schedule.json            release schedule (read by scripts/build-advent-release.js)

Day pages are released one a day at 12:01 am Central by scripts/build-advent-release.js.
"""
import html
import json
import os
import re
from urllib.parse import quote_plus

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'content', 'advent', 'when-god-came-near-master-v2.txt')
OUT = os.path.join(ROOT, 'advent')
SITE = 'https://thewrkshop.com'
YEAR = 2026
CSS_V = '2'

TITLE = 'When God Came Near'
SUBTITLE = '25 Days to Discover Why Jesus Came—and Why It Changes Everything'
TAGLINE = 'Remember His coming. Live in light of His return.'
OG = '/assets/og/when-god-came-near.png'

# Title-case titles from the handoff's final table of contents.
DAY_TITLES = {
    0: 'Before the Manger, the Invitation',
    1: 'A Savior, Not a Seasonal Feeling', 2: 'The Rescue We Didn’t Know We Needed',
    3: 'What We Could Never Repair Ourselves', 4: 'God Did Not Wait for Us to Reach Him',
    5: 'Loved Before We Got It Together', 6: 'God Has Not Forgotten His Promise',
    7: 'Mercy Has a Mission', 8: 'The God Who Notices the Lowly', 9: 'The King Who Chose to Serve',
    10: 'God With Us', 11: 'Come and See', 12: 'The Turn That Changes Everything',
    13: 'Grace Has Something New in Mind', 14: 'Bring What You’re Carrying',
    15: 'The Invitation That Costs Everything', 16: 'More Than a Better Version of You',
    17: 'When God Changes What You Want', 18: 'The Life You Cannot Produce Alone',
    19: 'Who Is Forming Your Mind?', 20: 'When Love Becomes Visible',
    21: 'When Waiting Recognizes the Savior', 22: 'What Happens When the King Arrives?',
    23: 'Still Waiting After Bethlehem', 24: 'Good News in an Ordinary Night',
    25: 'The Child Who Came to Save',
}
MOVEMENTS = [
    ('I', 'The Need', 'Why did humanity need a Savior?', 'Receiving What We Could Never Provide'),
    ('II', 'The Revelation', 'What does His coming reveal about God?', 'The God We Are Discovering'),
    ('III', 'The Invitation', 'What life does He invite us to receive?', 'The Invitation We Are Learning to Receive'),
    ('IV', 'The Transformation', 'What happens within us because He came?', 'The Life He Is Forming Within Us'),
    ('V', 'The Response', 'How do we live while awaiting His return?', 'When Christmas Becomes a Beginning'),
]
SECTION_HEADS = ['THE READING', 'THE QUESTION THAT FOLLOWS YOU', 'THE PRAYER', 'ONE PRACTICE', 'THE TRUTH TO CARRY']
LABELS = {'THE READING': 'The Reading', 'THE QUESTION THAT FOLLOWS YOU': 'The Question That Follows You',
          'THE PRAYER': 'The Prayer', 'ONE PRACTICE': 'One Practice', 'THE TRUTH TO CARRY': 'The Truth to Carry'}


DEEPER_DIR = os.path.join(ROOT, 'content', 'advent', 'deeper')


def load_deeper():
    out = {}
    if os.path.isdir(DEEPER_DIR):
        for f in sorted(os.listdir(DEEPER_DIR)):
            if f.endswith('.json'):
                d = json.load(open(os.path.join(DEEPER_DIR, f), encoding='utf-8'))
                out[d['day']] = d
    return out


DEEPER = load_deeper()


def esc(s):
    return html.escape(s, quote=True)


def smart(s):
    return s.replace("'", '’')


def paras(block):
    return [smart(p.strip()) for p in re.split(r'\n\s*\n', block.strip()) if p.strip()]


def release_date(kind, n):
    if kind == 'prologue':
        return f'{YEAR}-11-30'
    day = n if kind == 'day' else n * 5
    return f'{YEAR}-12-{day:02d}'


def human_date(iso):
    m = {'11': 'November', '12': 'December'}[iso[5:7]]
    return f'{m} {int(iso[8:])}'


def slug(kind, n):
    return {'prologue': 'prologue', 'day': f'day-{n:02d}', 'reflection': f'reflection-{n}'}[kind]


def url(kind, n):
    return f'/advent/{slug(kind, n)}/'


def bible_link(refs):
    q = refs.replace('–', '-').replace('—', '-')
    return f'https://www.biblegateway.com/passage/?search={quote_plus(q)}&version=NIV'


# ---------------------------------------------------------------- parse
def parse():
    t = open(SRC, encoding='utf-8').read().replace('\r', '')
    front, body = t.split('\nCONTENTS\n', 1)
    welcome = front.split('WELCOME TO THE JOURNEY', 1)[1]
    body = body[body.index('PROLOGUE — '):]

    # Split into units at each heading line.
    head_re = re.compile(r'^(PROLOGUE — .*|DAY \d+ — .*|MOVEMENT [IV]+ REFLECTION — .*|MOVEMENT [IV]+ — .*)$', re.M)
    marks = list(head_re.finditer(body))
    units = []
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(body)
        units.append((m.group(1), body[m.end():end].strip()))

    readings, reflections = [], []
    for head, text in units:
        if head.startswith('MOVEMENT') and 'REFLECTION' not in head:
            continue
        if 'REFLECTION' in head:
            n = ['I', 'II', 'III', 'IV', 'V'].index(head.split()[1]) + 1
            lines = text.split('\n\n')
            after = lines[0].strip()
            rest = '\n\n'.join(lines[1:])
            ps = paras(rest)
            closing = None
            if n == 5 and ps and ps[-1].startswith('We prepared to remember'):
                closing = ps.pop()
            q = next(p for p in ps if p.startswith('Reflection:'))
            pr = next(p for p in ps if p.startswith('Prayer:'))
            ps = [p for p in ps if p not in (q, pr)]
            if ps and ps[0].lower() == MOVEMENTS[n - 1][3].lower():
                ps.pop(0)  # subtitle line that repeats the page title
            reflections.append({
                'kind': 'reflection', 'n': n, 'after': after,
                'title': MOVEMENTS[n - 1][3], 'paras': ps,
                'question': q[len('Reflection:'):].strip(), 'prayer': pr[len('Prayer:'):].strip(),
                'closing': closing,
            })
            continue
        kind = 'prologue' if head.startswith('PROLOGUE') else 'day'
        n = 0 if kind == 'prologue' else int(re.match(r'DAY (\d+)', head).group(1))
        meta, rest = text.split('\n\n', 1)
        date_label, tagline = [s.strip() for s in meta.split(' · ', 1)]
        scrip_line, rest = rest.strip().split('\n\n', 1)
        assert scrip_line.startswith('SCRIPTURE — '), (head, scrip_line)
        refs = scrip_line[len('SCRIPTURE — '):].strip()
        secs = {}
        pat = re.compile(r'^(' + '|'.join(SECTION_HEADS) + r')$', re.M)
        sm = list(pat.finditer(rest))
        for i, m in enumerate(sm):
            end = sm[i + 1].start() if i + 1 < len(sm) else len(rest)
            secs[m.group(1)] = paras(rest[m.end():end])
        assert set(secs) == set(SECTION_HEADS), (head, secs.keys())
        readings.append({
            'kind': kind, 'n': n, 'title': DAY_TITLES[n], 'tagline': smart(tagline), 'date_label': date_label,
            'refs': refs, 'reading': secs['THE READING'], 'question': ' '.join(secs['THE QUESTION THAT FOLLOWS YOU']),
            'prayer': ' '.join(secs['THE PRAYER']), 'practice': ' '.join(secs['ONE PRACTICE']),
            'truth': ' '.join(secs['THE TRUTH TO CARRY']),
        })
    assert len(readings) == 26 and len(reflections) == 5
    return paras(welcome), readings, reflections


# ---------------------------------------------------------------- page shell
def head(title, desc, path, ld):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{esc(title)}</title>
  <link rel="stylesheet" href="/style.css"/>
  <link rel="stylesheet" href="/patterns/patterns.css"/>
  <link rel="stylesheet" href="/advent/advent.css?v={CSS_V}"/>
  <link rel="icon" type="image/x-icon" href="/assets/favicon/favicon.ico?v=2">
  <meta name="description" content="{esc(desc)}"/>
  <link rel="canonical" href="{SITE}{path}"/>
  <meta property="og:site_name" content="TheWrkShop"/>
  <meta property="og:type" content="article"/>
  <meta property="og:title" content="{esc(title.replace(' | TheWrkShop', ''))}"/>
  <meta property="og:description" content="{esc(desc)}"/>
  <meta property="og:url" content="{SITE}{path}"/>
  <meta property="og:image" content="{SITE}{OG}"/>
  <meta property="og:image:width" content="1200"/>
  <meta property="og:image:height" content="630"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
  </script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-N48478JV2Z"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-N48478JV2Z',{{page_location:location.origin+location.pathname}});</script>
</head>
'''


FOOT = '''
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
      </nav>
      <div class="footer-logo"><img src="/assets/images/thewrkshop-logo-transparent-trimmed.png" alt="TheWrkShop" width="233" height="180" loading="lazy"></div>
      <p>&copy; 2026 <span class="sitename"></span>. All rights reserved.</p>
    </div>
  </footer>

  <script src="/script.js"></script>
  <script src="/advent/advent.js?v=''' + CSS_V + '''"></script>
</body>
</html>
'''

PUBLISHER = {"@id": f"{SITE}/#organization", "@type": "Organization", "name": "TheWrkShop", "url": SITE}


def movement_of(n):
    return MOVEMENTS[(n - 1) // 5] if n else None


def sequence(readings, reflections):
    seq = []
    for r in readings:
        seq.append(r)
        if r['n'] and r['n'] % 5 == 0:
            seq.append(reflections[r['n'] // 5 - 1])
    return seq


def nav_label(u):
    if u['kind'] == 'prologue':
        return 'Prologue · November 30'
    if u['kind'] == 'reflection':
        return f'Reflection {MOVEMENTS[u["n"] - 1][0]} · optional'
    return f'Day {u["n"]} · December {u["n"]}'


def pager(prev, nxt):
    out = ['<nav class="wg-pager" aria-label="Previous and next">']
    if prev:
        out.append(f'<a class="wg-prev" href="{url(prev["kind"], prev["n"])}"><span>← Previous</span><strong>{esc(prev["title"])}</strong><em>{nav_label(prev)}</em></a>')
    else:
        out.append('<a class="wg-prev" href="/advent/"><span>← Back</span><strong>Welcome to the journey</strong><em>When God Came Near</em></a>')
    if nxt:
        out.append(f'<a class="wg-next" href="{url(nxt["kind"], nxt["n"])}" data-release="{release_date(nxt["kind"], nxt["n"])}"><span>Next →</span><strong>{esc(nxt["title"])}</strong><em>{nav_label(nxt)}</em></a>')
    else:
        out.append('<a class="wg-next" href="/advent/"><span>All readings →</span><strong>Return to the contents</strong><em>When God Came Near</em></a>')
    out.append('</nav>')
    return '\n        '.join(out)


TOOLS = '''<div class="wg-tools">
          <button type="button" class="wg-tool" data-share>Share this reading</button>
          <button type="button" class="wg-tool" data-print>Print</button>
        </div>'''


def reading_page(r, prev, nxt):
    n, kind = r['n'], r['kind']
    path = url(kind, n)
    rel = release_date(kind, n)
    mv = movement_of(n)
    if kind == 'prologue':
        eyebrow = 'Prologue · November 30 · Optional'
        crumb = 'Prologue'
        counter = ''
    else:
        eyebrow = f'December {n} · Movement {mv[0]}: {mv[1]}'
        crumb = f'Day {n}'
        counter = f'<span class="wg-count" aria-label="Day {n} of 25">{n}<span>/25</span></span>'
    title = f'{r["title"]}: Advent Day {n} | When God Came Near | TheWrkShop' if n else f'{r["title"]}: Advent Prologue | When God Came Near | TheWrkShop'
    desc = f'{r["truth"]} An Advent devotional on {r["refs"]}, with a question, a prayer and one practice for today.'
    if len(desc) > 165:
        desc = f'{r["tagline"]}. Advent devotional on {r["refs"]}: a reading, a question, a prayer and one practice.'
    ld = {
        "@context": "https://schema.org", "@type": "Article",
        "headline": r['title'], "description": desc, "url": SITE + path, "image": SITE + OG,
        "datePublished": rel, "inLanguage": "en-US", "isAccessibleForFree": True,
        "author": PUBLISHER, "publisher": PUBLISHER,
        "isPartOf": {"@type": "CreativeWorkSeries", "name": TITLE, "url": SITE + '/advent/'},
        "about": r['refs'],
    }
    reading = '\n          '.join(f'<p>{esc(p)}</p>' for p in r['reading'])
    return head(title, desc, path, ld) + f'''<body class="pt-page wg-page wg-day" data-release="{rel}">
  <div id="site-header"></div>
  <main>
    <article>
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="/advent/">When God Came Near</a> / {crumb}</nav>
          <div class="wg-topline"><span class="pt-eyebrow">{esc(eyebrow)}</span>{counter}</div>
          <h1 class="wg-title">{esc(r["title"])}</h1>
          <p class="wg-tagline">{esc(r["tagline"])}</p>
          <p class="wg-scripture"><span>Today’s Scripture</span> <a href="{bible_link(r["refs"])}" target="_blank" rel="noopener">{esc(r["refs"])}</a></p>
          <p class="wg-hint">Read the passage first. Then come back for the reading.</p>
        </div>
      </header>

      <div class="pt-narrow wg-body">
        <section class="wg-reading" aria-labelledby="h-reading">
          <h2 id="h-reading" class="wg-label">The Reading</h2>
          {reading}
        </section>

        <section class="wg-respond" aria-label="Respond">
          <div class="wg-card wg-question">
            <h2 class="wg-label">The Question That Follows You</h2>
            <p>{esc(r["question"])}</p>
          </div>
          <div class="wg-card">
            <h2 class="wg-label">The Prayer</h2>
            <p class="wg-prayer">{esc(r["prayer"])}</p>
          </div>
          <div class="wg-card">
            <h2 class="wg-label">One Practice</h2>
            <p>{esc(r["practice"])}</p>
          </div>
        </section>

        <aside class="wg-truth" aria-labelledby="h-truth">
          <h2 id="h-truth" class="wg-label">The Truth to Carry</h2>
          <p>{esc(r["truth"])}</p>
        </aside>

        {deeper_card(n) if kind == 'day' else ''}
        {TOOLS}

        {pager(prev, nxt)}
      </div>
    </article>
  </main>
''' + FOOT


def deeper_card(n):
    d = DEEPER.get(n)
    if not d:
        return ''
    return f'''<a class="wg-deeper" href="/advent/deeper/{d["slug"]}/">
          <span class="wg-label">Go deeper · about 3 minutes</span>
          <strong>{esc(d["link_text"])}</strong>
          <em>A short conversation: pick the question that is yours.</em>
        </a>'''


def verse_html(v):
    return f'<blockquote class="gd-verse"><p>{esc(v["text"])}</p><cite>{esc(v["ref"])} (NIV)</cite></blockquote>'


def deeper_page(d):
    n = d['day']
    path = f'/advent/deeper/{d["slug"]}/'
    title = f'{d["title"]} | When God Came Near | TheWrkShop'
    desc = f'{d["intro"][0]} A three-minute conversation from Day {n} of When God Came Near, an Advent journey from TheWrkShop.'
    if len(desc) > 165:
        desc = f'{d["title"]}: a three-minute conversation from Day {n} of When God Came Near, TheWrkShop’s Advent journey.'
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": d['title'], "description": desc,
          "url": SITE + path, "image": SITE + OG, "datePublished": release_date('day', n), "inLanguage": "en-US",
          "isAccessibleForFree": True, "author": PUBLISHER, "publisher": PUBLISHER,
          "isPartOf": {"@type": "CreativeWorkSeries", "name": TITLE, "url": SITE + '/advent/'}}
    intro = ''.join(f'<p>{esc(p)}</p>' for p in d['intro'])
    walk = ''
    if d.get('walk'):
        steps = []
        for i, st in enumerate(d['walk']):
            body = ''.join(f'<p>{esc(t)}</p>' for t in st['text'])
            nxt = f'<button type="button" class="gd-next" data-next="{i + 1}">Next</button>' if i + 1 < len(d['walk']) else ''
            steps.append(f'<li class="gd-step" data-step="{i}"{" hidden" if i else ""}><span class="wg-label">{esc(st["label"])}</span>{body}{verse_html(st["verse"])}{nxt}</li>')
        walk = f'<ol class="gd-walk">{"".join(steps)}</ol>'
    qs = []
    for i, q in enumerate(d['questions']):
        body = ''.join(f'<p>{esc(t)}</p>' for t in q['a'])
        link = f'<p class="gd-link"><a href="{esc(q["link"]["href"])}">{esc(q["link"]["text"])} →</a></p>' if q.get('link') else ''
        qs.append(f'''<div class="gd-q">
            <button type="button" class="gd-ask" aria-expanded="false" aria-controls="gd-a{i}">{esc(q["q"])}</button>
            <div class="gd-a" id="gd-a{i}" hidden>{body}{verse_html(q["verse"])}{link}</div>
          </div>''')
    rb = ''
    if d.get('release_box'):
        r = d['release_box']
        rb = f'''<div class="gd-release">
          <label for="gd-text">{esc(r["label"])}</label>
          <textarea id="gd-text" rows="3" autocomplete="off" spellcheck="false"></textarea>
          <button type="button" class="pt-btn pt-btn--ghost" id="gd-letgo">{esc(r["button"])}</button>
          <p class="gd-after" hidden>{esc(r["after"])}</p>
        </div>'''
    return head(title, desc, path, ld) + f'''<body class="pt-page wg-page wg-day gd-page" data-release="{release_date('day', n)}">
  <div id="site-header"></div>
  <main>
    <article>
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/advent/">When God Came Near</a> / <a href="{url('day', n)}">Day {n}</a> / Go deeper</nav>
          <span class="pt-eyebrow">{esc(d["kicker"])}</span>
          <h1 class="wg-title">{esc(d["title"])}</h1>
        </div>
      </header>
      <div class="pt-narrow wg-body">
        <section class="wg-reading">{intro}</section>
        {walk}
        <section class="gd-questions" aria-labelledby="gd-prompt">
          <h2 id="gd-prompt" class="wg-label">{esc(d["prompt"])}</h2>
          {"".join(qs)}
        </section>
        <aside class="wg-truth">
          <h2 class="wg-label">{esc(d["step_label"])}</h2>
          <p>{esc(d["step"])}</p>
        </aside>
        {rb}
        <nav class="wg-pager" aria-label="Back to the reading">
          <a class="wg-prev" href="{url('day', n)}"><span>← Back</span><strong>Day {n}: {esc(DAY_TITLES[n])}</strong><em>When God Came Near</em></a>
          <a class="wg-next" href="/advent/"><span>All readings →</span><strong>Return to the contents</strong><em>When God Came Near</em></a>
        </nav>
        <p class="gd-note">Scripture quotations are from the NIV.</p>
      </div>
    </article>
  </main>
''' + FOOT


def reflection_page(f, prev, nxt):
    n = f['n']
    mv = MOVEMENTS[n - 1]
    path = url('reflection', n)
    rel = release_date('reflection', n)
    title = f'{f["title"]}: Movement {mv[0]} Reflection | When God Came Near | TheWrkShop'
    desc = f'An optional reflection after Movement {mv[0]} ({mv[1]}) of When God Came Near: gather what you have discovered, alone or with a friend or small group.'
    ld = {
        "@context": "https://schema.org", "@type": "Article", "headline": f['title'], "description": desc,
        "url": SITE + path, "image": SITE + OG, "datePublished": rel, "inLanguage": "en-US",
        "isAccessibleForFree": True, "author": PUBLISHER, "publisher": PUBLISHER,
        "isPartOf": {"@type": "CreativeWorkSeries", "name": TITLE, "url": SITE + '/advent/'},
    }
    body = '\n          '.join(f'<p>{esc(p)}</p>' for p in f['paras'])
    closing = f'\n        <p class="wg-closing">{esc(f["closing"])}</p>' if f.get('closing') else ''
    return head(title, desc, path, ld) + f'''<body class="pt-page wg-page wg-day wg-reflection" data-release="{rel}">
  <div id="site-header"></div>
  <main>
    <article>
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="/advent/">When God Came Near</a> / Reflection {mv[0]}</nav>
          <span class="pt-eyebrow">Movement {mv[0]}: {mv[1]} · {esc(f["after"])}</span>
          <h1 class="wg-title">{esc(f["title"])}</h1>
          <p class="wg-tagline">Gather what you have discovered. Use it on your own or with a friend, family member or small group.</p>
        </div>
      </header>

      <div class="pt-narrow wg-body">
        <section class="wg-reading">
          {body}
        </section>

        <section class="wg-respond" aria-label="Respond">
          <div class="wg-card wg-question">
            <h2 class="wg-label">Reflection</h2>
            <p>{esc(f["question"])}</p>
          </div>
          <div class="wg-card">
            <h2 class="wg-label">Prayer</h2>
            <p class="wg-prayer">{esc(f["prayer"])}</p>
          </div>
        </section>{closing}

        {TOOLS}

        {pager(prev, nxt)}
      </div>
    </article>
  </main>
''' + FOOT


def landing(welcome, readings, reflections):
    path = '/advent/'
    title = 'When God Came Near: A 25-Day Advent Devotional | TheWrkShop'
    desc = 'A free 25-day Advent devotional: discover why Jesus came and why it changes everything. One Scripture reading, question, prayer and practice a day, Dec 1–25.'
    ld = {
        "@context": "https://schema.org", "@type": "CollectionPage", "name": TITLE, "headline": f'{TITLE}: {SUBTITLE}',
        "description": desc, "url": SITE + path, "image": SITE + OG, "inLanguage": "en-US",
        "isAccessibleForFree": True, "publisher": PUBLISHER, "isPartOf": {"@id": f"{SITE}/#website"},
        "hasPart": [{"@type": "Article", "headline": r['title'], "url": SITE + url(r['kind'], r['n'])} for r in readings],
    }
    by_n = {r['n']: r for r in readings}
    w = welcome[:]
    # Welcome: intro paragraphs, the five-part list, then the closing notes.
    intro = w[:3]
    lead_in = w[3]
    parts = [p for p in w if ' — ' in p and p.split(' — ')[0].isupper()]
    after = [p for p in w[4 + len(parts):]]
    parts_html = '\n            '.join(
        f'<li><strong>{esc(LABELS[p.split(" — ", 1)[0]])}</strong><span>{esc(p.split(" — ", 1)[1])}</span></li>'
        for p in parts)
    mv_html = []
    for i, (num, name, q, rtitle) in enumerate(MOVEMENTS):
        items = []
        for d in range(i * 5 + 1, i * 5 + 6):
            r = by_n[d]
            items.append(f'<li data-release="{release_date("day", d)}"><a href="{url("day", d)}"><span class="wg-d">Dec {d}</span><strong>{esc(r["title"])}</strong><em class="wg-lock">Opens Dec {d}</em></a></li>')
        items.append(f'<li class="wg-opt" data-release="{release_date("reflection", i + 1)}"><a href="{url("reflection", i + 1)}"><span class="wg-d">Optional</span><strong>Reflection: {esc(rtitle)}</strong><em class="wg-lock">Opens Dec {(i + 1) * 5}</em></a></li>')
        mv_html.append(f'''<section class="wg-mv" aria-labelledby="mv{i + 1}">
          <div class="wg-mvhead">
            <span class="wg-mvnum">Movement {num} · Dec {i * 5 + 1}–{i * 5 + 5}</span>
            <h3 id="mv{i + 1}">{esc(name)}</h3>
            <p>{esc(q)}</p>
          </div>
          <ol class="wg-list">
            {chr(10).join("            " + it for it in items).strip()}
          </ol>
        </section>''')
    pro = by_n[0]
    return head(title, desc, path, ld) + f'''<body class="pt-page wg-page wg-hub">
  <div id="site-header"></div>
  <main>
    <section class="wg-hero">
      <div class="pt-narrow">
        <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / When God Came Near</nav>
        <span class="pt-eyebrow">An Advent journey · 25 days · December 1–25</span>
        <h1 class="wg-h1">When God<br/>Came Near</h1>
        <p class="wg-sub">{esc(SUBTITLE)}</p>
        <p class="wg-motto">{esc(TAGLINE)}</p>
        <div class="pt-actions">
          <a class="pt-btn pt-btn--ember" id="wg-today" href="/advent/prologue/">Begin with the prologue</a>
          <a class="pt-btn pt-btn--ghost" href="#contents">See all 25 readings</a>
        </div>
        <p class="wg-promise">Free · About 5–10 minutes a day · No account needed</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow wg-welcome">
        <span class="pt-label">Welcome to the journey</span>
        {"".join(f"<p>{esc(p)}</p>" for p in intro)}
        <p><strong>{esc(lead_in)}</strong></p>
        <ol class="wg-five">
            {parts_html}
        </ol>
        {"".join(f"<p>{esc(p)}</p>" for p in after)}
      </div>
    </section>

    <section class="pt-section" id="contents">
      <div class="pt-wrap">
        <span class="pt-label">Contents</span>
        <h2 class="pt-h2">Five movements. One journey.</h2>
        <a class="wg-prologue" href="/advent/prologue/">
          <span class="wg-d">November 30 · Before the journey</span>
          <strong>Prologue: {esc(pro["title"])}</strong>
          <em>{esc(pro["tagline"])} · Optional</em>
        </a>
        <div class="wg-mvs">
        {chr(10).join(mv_html)}
        </div>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow">
        <div class="pt-callout">
          <p><strong>Read at your own pace.</strong> A new reading opens each day at 12:01 am Central. If you miss a day, simply return when you can. Every earlier reading stays open.</p>
          <p><strong>Get it in your inbox.</strong> Each reading also goes out at 6:30 am Central on <a href="https://thewrkshop.substack.com/subscribe" target="_blank" rel="noopener">TheWrkShop on Substack</a>. Subscribe there and choose Advent.</p>
          <p><strong>Scripture.</strong> Each day’s passage links to the New International Version (NIV) at Bible Gateway. Read it first, then the reading.</p>
        </div>
      </div>
    </section>
  </main>
''' + FOOT


def main():
    welcome, readings, reflections = parse()
    seq = sequence(readings, reflections)
    os.makedirs(OUT, exist_ok=True)

    def write(rel, text):
        p = os.path.join(OUT, rel, 'index.html') if rel else os.path.join(OUT, 'index.html')
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8') as fh:
            fh.write(text)

    write('', landing(welcome, readings, reflections))
    for i, u in enumerate(seq):
        prev = seq[i - 1] if i else None
        nxt = seq[i + 1] if i + 1 < len(seq) else None
        page = reading_page(u, prev, nxt) if u['kind'] != 'reflection' else reflection_page(u, prev, nxt)
        write(slug(u['kind'], u['n']), page)

    for d in DEEPER.values():
        write(f'deeper/{d["slug"]}', deeper_page(d))

    schedule = [{"path": url(u['kind'], u['n']), "release": release_date(u['kind'], u['n']), "title": u['title']} for u in seq]
    schedule += [{"path": f'/advent/deeper/{d["slug"]}/', "release": release_date('day', d['day']), "title": d['title']} for d in DEEPER.values()]
    with open(os.path.join(ROOT, 'content', 'advent', 'schedule.json'), 'w', encoding='utf-8') as fh:
        json.dump({"title": TITLE, "year": YEAR, "pages": schedule}, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    print(f'Wrote {len(seq) + 1 + len(DEEPER)} pages to advent/ and content/advent/schedule.json')


if __name__ == '__main__':
    main()
