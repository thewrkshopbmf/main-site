#!/usr/bin/env python3
"""Build "Now That He Has Come" (Dec 26-31, 2026), the six days that follow "When God Came Near".

Source: content/now-that-he-has-come/collection.json (S's manuscript). Same layout and styles as
the Advent pages: this reuses the page shell from scripts/advent/build-advent.py.
Scripture is by reference only and opens in the NIV at Bible Gateway, as in Advent.

Run after editing the source (not part of the Netlify build):
  python3 scripts/now-that-he-has-come/build.py

Writes now-that-he-has-come/ (landing, day-1..6, journal), content/daily/2026-12-26..31 and
content/now-that-he-has-come/schedule.json (read by scripts/build-advent-release.js).
"""
import glob
import importlib.util
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('ba', os.path.join(HERE, '..', 'advent', 'build-advent.py'))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)
esc, ROOT, SITE, PUB = ba.esc, ba.ROOT, ba.SITE, ba.PUBLISHER
ba.OG = OG = '/assets/og/now-that-he-has-come.png'

SRC = os.path.join(ROOT, 'content', 'now-that-he-has-come')
C = json.load(open(os.path.join(SRC, 'collection.json'), encoding='utf-8'))
DAYS, NAME, BASE = C['days'], C['title'], '/now-that-he-has-come/'
SIGN = '— TheWrkShop'
V = '2'

JOURNAL = (BASE + 'journal/', 'After the Encounter: the six-day journal', 'Four short prompts a day. Write on your phone or print it.')
# One clear invitation per day: (address, name, line)
RESOURCE = {
    1: JOURNAL,
    2: ('/tools/pattern-finder/', 'The Pattern Finder', 'Name the familiar road. A private 3–5 minute reflection on what drives your reactions.'),
    3: ('/tools/every-room/', 'The Every Room Check', 'You read about the rooms we keep closed. Take three private minutes to walk through yours.'),
    4: ('/tools/every-room/', 'The Every Room Check: ask the people who see you', 'Finish the check, then send it to your spouse, kids or friends. Their answers come back to you.'),
    5: JOURNAL,
    6: ('/tools/steward-or-owner/', 'Steward or Owner?', 'See where you have been living like an owner, and practice the shift back. Private, with a 7-day practice.'),
}
# search_phrase, seo_title, seo_description, topics, next_steps (the big picture door)
SEO = {
    1: ('encounter with God', 'After an Encounter With God: Returning to Ordinary Life',
        'What happens after an encounter with God, when the job, the house and the struggles are the same? The shepherds in Luke 2:20 went back changed.',
        ['spiritual-growth', 'integrity'], ['gifts']),
    2: ('breaking old patterns', 'Breaking Old Patterns: Going Home a Different Way',
        'Breaking old patterns takes more than seeing them. The wise men in Matthew 2:12 went home a different way. Which familiar road do you keep taking?',
        ['spiritual-growth', 'thought-life'], ['afterAmen']),
    3: ('making room for God', 'Making Room for God When Christmas Is Over (John 14:23)',
        'Making room for God is more than a few extra minutes in your schedule. John 14:23 on treating God like a visitor, and living with Him instead.',
        ['spiritual-growth', 'prayer'], ['everyRoom']),
    4: ('spiritual growth', 'Signs of Spiritual Growth: Who Sees the Difference?',
        'We usually measure spiritual growth from the inside. Matthew 5:14–16 asks a harder question: what are the people around you experiencing?',
        ['spiritual-growth', 'integrity'], ['heart']),
    5: ('remember what God has done', 'Remember What God Has Done Before the New Year',
        'Why is it so hard to remember what God has done? Deuteronomy 8 warns that success can make us forget. A year-end reading on remembering well.',
        ['gratitude', 'pride-humility'], ['prayer']),
    6: ('planning for the new year', 'New Year’s Eve Devotional: Who Owns the Year Ahead?',
        'A New Year’s Eve devotional on James 4:13–17. Planning for the new year isn’t the problem. Acting as if we own it is. Hold your plans open.',
        ['trusting-god', 'purpose'], ['kingdom']),
}

# A day's own picture (1200x630) for the morning text's link card, and what it shows.
CARD = {
    1: ('/assets/today/day-2026-12-26-card.jpg', 'Three shepherds returning to their flock at sunrise, one with an arm raised in praise'),
    2: ('/assets/today/day-2026-12-27-card.jpg', 'Three travelers and their camels taking a different road at sunrise, a walled city behind them'),
    3: ('/assets/today/day-2026-12-28-card.jpg', 'A table with bread, a burning lamp and two cups beside a door standing open to the sunrise'),
    4: ('/assets/today/day-2026-12-29-card.jpg', 'One person carrying a lantern on a dark road, its light falling on four people around him'),
    5: ('/assets/today/day-2026-12-30-card.jpg', 'Twelve stones stacked on the bank of a river at sunrise'),
    6: ('/assets/today/day-2026-12-31-card.jpg', 'A lamp burning on a stone wall beside a road that climbs toward first light'),
}


def file_slug(text):
    return re.sub(r'[^A-Za-z0-9]+', '-', re.sub(r'[’\'?:,.]', '', text)).strip('-')


def ref_slug(ref):
    return re.sub(r'[^A-Za-z0-9]+', '-', ref).strip('-')


def url(n):
    return f'{BASE}day-{n}/'


def dd(n):
    return 25 + n


def shell(title, desc, path, ld):
    return ba.head(title, desc, path, ld).replace(
        '  <link rel="icon"', f'  <link rel="stylesheet" href="{BASE}collection.css?v={V}"/>\n  <link rel="icon"', 1)


FOOT = ba.FOOT.replace('</body>', f'  <script src="{BASE}collection.js?v={V}"></script>\n</body>')


def html_blocks(bs, cls=''):
    c = f' class="{cls}"' if cls else ''
    return '\n            '.join(
        '<ul>' + ''.join(f'<li>{esc(i)}</li>' for i in b['list']) + '</ul>' if isinstance(b, dict) else f'<p{c}>{esc(b)}</p>'
        for b in bs)


def json_blocks(bs):
    return [{"type": "bullet_list", "items": b['list']} if isinstance(b, dict) else {"type": "paragraph", "text": b} for b in bs]


def pager(n):
    p = DAYS[n - 2] if n > 1 else None
    x = DAYS[n] if n < 6 else None
    prev = (f'<a class="wg-prev" href="{url(p["n"])}"><span>← Previous</span><strong>{esc(p["title"])}</strong><em>Day {p["n"]} · December {dd(p["n"])}</em></a>'
            if p else f'<a class="wg-prev" href="{BASE}"><span>← Back</span><strong>Begin here</strong><em>{NAME}</em></a>')
    nxt = (f'<a class="wg-next" href="{url(x["n"])}" data-release="{x["date"]}"><span>Next →</span><strong>{esc(x["title"])}</strong><em>Day {x["n"]} · December {dd(x["n"])}</em></a>'
           if x else f'<a class="wg-next" href="{BASE}"><span>All six days →</span><strong>Return to the collection</strong><em>{NAME}</em></a>')
    return f'<nav class="wg-pager" aria-label="Previous and next">\n          {prev}\n          {nxt}\n        </nav>'


def day_page(r):
    n = r['n']
    title = f'{r["title"]} ({r["ref"]}) | {NAME} | TheWrkShop'
    desc = SEO[n][2]
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": r['title'], "description": desc,
          "url": SITE + url(n), "image": SITE + OG, "datePublished": r['date'], "inLanguage": "en-US",
          "isAccessibleForFree": True, "author": PUB, "publisher": PUB,
          "isPartOf": {"@type": "CreativeWorkSeries", "name": NAME, "url": SITE + BASE}, "about": r['ref']}
    href, rname, rline = RESOURCE[n]
    page = shell(title, desc, url(n), ld).replace('  <link rel="icon"', '  <link rel="stylesheet" href="/assets/today/doors.css"/>\n  <link rel="icon"', 1)
    return page + f'''<body class="pt-page wg-page wg-day nt-page" data-release="{r["date"]}">
  <div id="site-header"></div>
  <main>
    <article class="nt-day">
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs tts-skip" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="{BASE}">{NAME}</a> / Day {n}</nav>
          <div class="wg-topline tts-skip"><span class="pt-eyebrow">December {dd(n)} · {r["theme"]}</span><span class="wg-count" aria-label="Day {n} of 6">{n}<span>/6</span></span></div>
          <h1 class="wg-title">{esc(r["title"])}</h1>
          <p class="wg-tagline">{esc(r["tagline"])}</p>
          <div class="daily-listen td-listen-wrap"><button type="button" class="td-listen" id="listenReadingBtn" data-idle="▶ Listen to this reading" aria-pressed="false">▶ Listen to this reading</button></div>
          <p class="wg-scripture"><span>Today’s Scripture</span> <a href="{ba.bible_link(r["ref"])}" target="_blank" rel="noopener">{esc(r["ref"])} (NIV)</a></p>
          <p class="wg-hint tts-skip">Read the passage first. Then come back for the reading.</p>
        </div>
      </header>

      <div class="pt-narrow wg-body">
        <section class="wg-reading" aria-labelledby="h-reading">
          <h2 id="h-reading" class="wg-label">The Reading</h2>
            {html_blocks(r["reading"])}
        </section>

        <section class="wg-respond" aria-label="Respond">
          <div class="wg-card wg-question">
            <h2 class="wg-label">The Question That Follows You</h2>
            <p>{esc(r["question"])}</p>
          </div>
          <div class="wg-card">
            <h2 class="wg-label">The Prayer</h2>
            {html_blocks(r["prayer"], "wg-prayer")}
          </div>
          <div class="wg-card">
            <h2 class="wg-label">One Practice</h2>
            {html_blocks(r["practice"])}
          </div>
        </section>

        <aside class="wg-truth" aria-labelledby="h-truth">
          <h2 id="h-truth" class="wg-label">The Truth to Carry</h2>
          <p>{esc(r["truth"])}</p>
        </aside>
        <p class="nt-sign">{SIGN}</p>

        <div class="tts-skip">
        <a class="wg-deeper" href="{href}">
          <span class="wg-label">Continue your formation</span>
          <strong>{esc(rname)}</strong>
          <em>{esc(rline)}</em>
        </a>
        {ba.TOOLS}

        {pager(n)}
        </div>
      </div>
    </article>
  </main>
''' + FOOT


def landing():
    title = f'{NAME}: 6 Post-Christmas Devotionals | TheWrkShop'
    desc = 'Six daily devotionals for December 26–31: how encountering Jesus changes our direction, our obedience and our hearts before a new year begins.'
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "headline": f'{NAME}: {C["subtitle"]}',
          "description": desc, "url": SITE + BASE, "image": SITE + OG, "inLanguage": "en-US", "isAccessibleForFree": True,
          "publisher": PUB, "isPartOf": {"@id": f"{SITE}/#website"},
          "hasPart": [{"@type": "Article", "headline": d['title'], "url": SITE + url(d['n'])} for d in DAYS]}
    items = '\n            '.join(
        f'<li data-release="{d["date"]}"><a href="{url(d["n"])}"><span class="wg-d">Dec {dd(d["n"])}</span><strong>{esc(d["title"])}</strong><em class="wg-lock">Opens Dec {dd(d["n"])}</em></a></li>'
        for d in DAYS)
    return shell(title, desc, BASE, ld) + f'''<body class="pt-page wg-page wg-hub nt-page">
  <div id="site-header"></div>
  <main>
    <section class="wg-hero">
      <div class="pt-narrow">
        <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / {NAME}</nav>
        <span class="pt-eyebrow">Six days · December 26–31</span>
        <h1 class="wg-h1">Now That<br/>He Has Come</h1>
        <p class="wg-sub">{esc(C["subtitle"])}</p>
        <p class="wg-motto">{esc(C["tagline"])}</p>
        <div class="pt-actions">
          <a class="pt-btn pt-btn--ember" id="nt-today" href="{url(1)}">Begin the six days</a>
          <a class="pt-btn pt-btn--ghost" href="#contents">See all six readings</a>
        </div>
        <p class="wg-promise">Free · About 5–10 minutes a day · No account needed</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow wg-welcome">
        <span class="pt-label">Before you begin</span>
        {html_blocks(C["intro"])}
        <p class="nt-sign">{SIGN}</p>
      </div>
    </section>

    <section class="pt-section" id="contents">
      <div class="pt-wrap">
        <span class="pt-label">Contents</span>
        <h2 class="pt-h2">Six days. One response.</h2>
        <section class="wg-mv" aria-labelledby="six">
          <div class="wg-mvhead">
            <span class="wg-mvnum">December 26–31</span>
            <h3 id="six">The Response</h3>
            <p>What changes now that He has come?</p>
          </div>
          <ol class="wg-list">
            {items}
          </ol>
        </section>
        <a class="wg-deeper nt-journal" href="{JOURNAL[0]}">
          <span class="wg-label">Companion journal · Optional</span>
          <strong>{esc(JOURNAL[1])}</strong>
          <em>{esc(JOURNAL[2])}</em>
        </a>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow">
        <div class="pt-callout">
          <p><strong>Read at your own pace.</strong> A new reading opens each day at 12:01 am Central. If you miss a day, simply return when you can. Every earlier reading stays open.</p>
          <p><strong>Scripture.</strong> Each day’s passage links to the New International Version (NIV) at Bible Gateway. Read it first, then the reading.</p>
          <p><strong>Where this began.</strong> These six days follow <a href="/advent/">When God Came Near</a>, the 25-day Advent journey. You can start here even if you missed it.</p>
        </div>
      </div>
    </section>
  </main>
''' + FOOT


# Receive, Examine, Respond use the manuscript's own journal questions for Days 1-3; Return is the same each day.
JQ = {
    1: ('What has God revealed to me recently?', 'Why has it mattered to me?', 'Where should it change how I live?'),
    2: ('What patterns do I keep returning to?', 'What makes them difficult to leave?', 'What is one faithful alternative?'),
    3: ('Where do I compartmentalize God?', 'What makes me resistant to His involvement?', 'How can I practice abiding there?'),
    4: ('What did someone who sees me up close tell me?', 'What was hard to hear, and what encouraged me?', 'What is one thing I want them to experience differently?'),
    5: ('What has God done this year that I must remember?', 'Where have I told the story as though I did it alone?', 'Who needs to hear one of these stories?'),
    6: ('What have I been calling mine?', 'Which plan would be hardest to leave open?', 'What would make this a faithful year?'),
}
RETURN = 'What did I discover when I tried to live what I received?'


def journal():
    path = BASE + 'journal/'
    title = f'After the Encounter: A Six-Day Reflection Journal | TheWrkShop'
    desc = 'A free six-day reflection journal: receive, examine, respond and return. Four short prompts a day, on your phone or printed.'
    ld = {"@context": "https://schema.org", "@type": "CreativeWork", "name": "After the Encounter", "description": desc,
          "url": SITE + path, "inLanguage": "en-US", "isAccessibleForFree": True, "publisher": PUB,
          "isPartOf": {"@type": "CreativeWorkSeries", "name": NAME, "url": SITE + BASE}}
    out = []
    for d in DAYS:
        n = d['n']
        fields = ''
        for k, (lab, q) in enumerate(zip(('Receive', 'Examine', 'Respond', 'Return'), (*JQ[n], RETURN))):
            when = ' <span class="nj-when">Tonight or tomorrow</span>' if k == 3 else ''
            fields += f'''
          <div class="nj-field">
            <label for="d{n}-{k}"><span class="wg-label">{lab}{when}</span>{esc(q)}</label>
            <textarea id="d{n}-{k}" rows="3" data-day="Day {n}: {esc(d["title"])}" data-q="{lab}: {esc(q)}"></textarea>
          </div>'''
        out.append(f'''<section class="nj-day" aria-labelledby="j{n}">
          <p class="wg-d">Day {n} · December {dd(n)} · {esc(d["ref"])}</p>
          <h2 id="j{n}">{esc(d["title"])}</h2>{fields}
          <p class="nj-foot">After the Encounter · TheWrkShop.com · © 2026 TheWrkShop. All rights reserved.</p>
        </section>''')
    return shell(title, desc, path, ld) + f'''<body class="pt-page wg-page wg-day nt-page nj-page">
  <div id="site-header"></div>
  <main>
    <div class="wg-dayhead">
      <div class="pt-narrow">
        <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="{BASE}">{NAME}</a> / Journal</nav>
        <img class="nj-logo" src="/assets/images/thewrkshop-logo-transparent-trimmed.png" alt="TheWrkShop" width="233" height="180">
        <span class="pt-eyebrow">A six-day reflection journal</span>
        <h1 class="wg-title">After the Encounter</h1>
        <p class="wg-tagline">What changes because He came?</p>
        <p class="nj-intro">Read the day’s devotional first. Then use these four prompts to respond. The last one matters most: come back and write down what happened when you tried to live it.</p>
        <div class="nj-actions">
          <a class="pt-btn pt-btn--ember" href="/downloads/after-the-encounter-journal.pdf" download>Download the PDF</a>
          <button type="button" class="pt-btn pt-btn--ghost" id="nj-copy">Copy my answers</button>
        </div>
        <label class="nj-save"><input type="checkbox" id="nj-save"> Keep my answers on this device</label>
        <p class="wg-hint">What you write is never sent to TheWrkShop. Unless you check the box, it clears when you close this page. Anyone using this browser could see saved answers.</p>
        <p class="nj-status" id="nj-status" role="status"></p>
      </div>
    </div>
    <div class="pt-narrow wg-body">
        {chr(10).join(out)}
        <nav class="wg-pager" aria-label="Back to the collection"><a class="wg-prev" href="{BASE}"><span>← Back</span><strong>All six readings</strong><em>{NAME}</em></a></nav>
    </div>
  </main>
''' + FOOT


def daily(r):
    n = r['n']
    phrase, st, sd, topics, steps = SEO[n]
    href, rname, _ = RESOURCE[n]
    sec = lambda k, l, b: {"key": k, "label": l, "blocks": b}
    entry = {
        "date": r['date'], "title": f'{NAME} · Day {n}', "subtitle": r['title'], "tagline": r['tagline'], "headline": r['title'],
        "slug": 'after-christmas-' + file_slug(r['title']).lower(), "series": NAME,
        "seo_title": st, "seo_description": sd, "search_phrase": phrase,
        "keywords": [phrase, 'after Christmas devotional', 'New Year devotional for men', r['ref']],
        "topics": topics, "next_steps": steps, "og_image": OG,
        "og_image_alt": f'{NAME}, Day {n}: {r["title"]} TheWrkShop.',
        "scriptures": [{"ref": r['ref'], "text": ""}], "collection_page": url(n),
        "sections": [
            sec('the_reading', 'The Reading', json_blocks(r['reading'])),
            sec('the_question', 'The Question That Follows You', [{"type": "callout", "prefix": "👉", "text": r['question']}]),
            sec('the_prayer', 'The Prayer', json_blocks(r['prayer'])),
            sec('one_practice', 'One Practice', json_blocks(r['practice'])),
            sec('hidden_gems', 'The Truth to Carry', [{"type": "quote", "text": r['truth']}, {"type": "paragraph", "text": SIGN}]),
            sec('the_journey', 'Continue Your Formation', [
                {"type": "link", "text": rname, "href": href},
                {"type": "paragraph", "text": f'Day {n} of 6 in {NAME}. Every reading is at thewrkshop.com{BASE}'}]),
        ]}
    if n in CARD:
        entry['today_card'], entry['today_card_alt'] = CARD[n]
    name = f'{r["date"]}_{ref_slug(r["ref"])}_{file_slug(r["title"])}.json'
    with open(os.path.join(ROOT, 'content', 'daily', name), 'w', encoding='utf-8') as fh:
        json.dump(entry, fh, ensure_ascii=False, indent=2)
        fh.write('\n')


for old in glob.glob(os.path.join(ROOT, 'content', 'daily', '2026-12-*.json')):
    if json.load(open(old, encoding='utf-8')).get('series') == NAME:
        os.remove(old)


def write(rel, text):
    p = os.path.join(ROOT, 'now-that-he-has-come', rel, 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write(text)


write('', landing())
write('journal', journal())
pages = [{"path": BASE, "release": "2026-12-26", "title": NAME, "until": "/advent/"},
         {"path": BASE + 'journal/', "release": "2026-12-26", "title": "After the Encounter journal"}]
for r in DAYS:
    write(f'day-{r["n"]}', day_page(r))
    daily(r)
    pages.append({"path": url(r['n']), "release": r['date'], "title": r['title']})
with open(os.path.join(SRC, 'schedule.json'), 'w', encoding='utf-8') as fh:
    json.dump({"title": NAME, "home": BASE, "pages": pages}, fh, ensure_ascii=False, indent=2)
    fh.write('\n')
print('Wrote 8 pages, 6 Dailies and the schedule')
