#!/usr/bin/env python3
"""Build "Who Is on the Throne?" (Jan 1-31, 2027), the collection after "Now That He Has Come".

Source: content/who-is-on-the-throne/manuscript-v3.md (S's manuscript). His wording is used as
written; the only changes are the ones listed in FIXES below. Page shell and styles come from
scripts/advent/build-advent.py and now-that-he-has-come/collection.css.

Run after editing the manuscript (not part of the Netlify build):
  python3 scripts/who-is-on-the-throne/build.py

Writes who-is-on-the-throne/ (landing, day-1..31, reflection-1..5), content/daily/2027-01-*.json
and content/who-is-on-the-throne/schedule.json (read by scripts/build-advent-release.js).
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
ba.OG = OG = '/assets/og/who-is-on-the-throne.png'

SRC = os.path.join(ROOT, 'content', 'who-is-on-the-throne')
NAME, BASE = 'Who Is on the Throne?', '/who-is-on-the-throne/'
SUB = '31 Days of Examining the Authority, Allegiance and Lordship of Christ'
MOTTO = 'The greatest decision of the new year is not what you will do, but who will govern what you do.'
SIGN = '— TheWrkShop'
V = '1'
NIV = ('Scripture quotations are taken from the Holy Bible, New International Version®, NIV®. Copyright © 1973, 1978, 1984, 2011 '
       'by Biblica, Inc.™ Used by permission. All rights reserved worldwide.')

# Drafting notes and two missing spaces. Nothing else in the manuscript is changed.
FIXES = [
    ('Romans12', 'Romans 12'),
    ('Romans6:11', 'Romans 6:11'),
    (' Use the existing Root-to-Response Card.', ''),
    ('from the Movement II Root-to-Response Card. Using the existing Relinquishment and Responsibility Journal, consider:', 'from Movement II and consider:'),
    ('Use the Seven Jurisdictions Card from the parent editorial master. ', ''),
    (', drawn from the parent master (not a vow', ' (not a vow'),
]
TITLES = ['The Throne Is Already Occupied', 'The Lord We Did Not Elect', 'Who Gets the Final Word?',
    'When Your Confession and Your Expectations Collide', 'Obedience with an Exception Clause', 'When Appetite Becomes Authority',
    'The Authority I Haven’t Recognized', 'When Control Feels Like Faithfulness', 'When Comfort Becomes a Condition',
    'The People Whose Approval Has a Vote', 'When Ambition Rewrites the Assignment', 'What Would Be Too Much to Lose?',
    'When Fear Makes the Decision', 'The Self I Keep Defending', 'The Decision I Make Again Today',
    'A Life That No Longer Belongs Only to Me', 'Not My Outcome, but Your Will', 'Coming Out of Hiding',
    'The Power You Cannot Supply Yourself', 'Releasing Control Without Abandoning Responsibility',
    'The Lord Who Restores the One Who Failed', 'Who Governs the Way I Treat People?', 'The Person Closest to Your Throne',
    'The Authority You Carry at Work', 'The Calendar as an Act of Stewardship', 'When Money Has to Answer to the Kingdom',
    'How a Surrendered Person Decides', 'The Thoughts That Do Not Get the Final Word', 'The Yes That Comes Before the No',
    'Don’t Surrender Alone', 'The Throne Tomorrow']
MV = [('I', 'Recognizing the Throne', 1, 7), ('II', 'The Things Competing for the Throne', 8, 14),
      ('III', 'Stepping Off the Throne', 15, 21), ('IV', 'Living Under His Lordship', 22, 28), ('V', 'The Daily Yes', 29, 31)]

# search_phrase (already in the day's own text), seo_title, seo_description, topics, big picture door
SEO = {
 1: ('new year', 'New Year Devotional: The Throne Is Already Occupied', 'A new year devotional on Colossians 1:15–20. We make the plans, then ask God to bless them. What if Christ already has authority over the year?', ['trusting-god', 'purpose'], 'afterAmen'),
 2: ('authority of Jesus', 'The Authority of Jesus: The Lord We Did Not Elect', 'The authority of Jesus doesn’t wait for our approval. Acts 2:32–36 asks which of His teachings we still treat as a suggestion we can veto.', ['spiritual-growth', 'pride-humility'], 'heart'),
 3: ('Sermon on the Mount', 'Sermon on the Mount: Who Gets the Final Word?', 'At the end of the Sermon on the Mount, two builders hear the same words. Matthew 7:21–27 on the gap between knowing Scripture and living it.', ['integrity', 'spiritual-growth'], 'kingdom'),
 4: ('expectations', 'When Your Expectations of God Aren’t Met (Matthew 16)', 'Peter confessed Christ, then argued with Him. What to do when your expectations of God collide with what He is actually doing in your life.', ['trusting-god', 'waiting-on-god'], 'belief'),
 5: ('obedience', 'Partial Obedience: Saul and the Exception Clause', 'Saul said he had obeyed. The sheep said otherwise. 1 Samuel 15 on partial obedience, good excuses and the thing we are still holding back.', ['integrity', 'pride-humility'], 'heart'),
 6: ('bread of life', 'Bread of Life: Seeking Jesus or What He Gives?', 'The crowd in John 6 went looking for Jesus because they were full. He is the bread of life. If your prayer were answered, would you still seek Him?', ['prayer', 'spiritual-growth'], 'prayer'),
 7: ('hidden faults', 'Hidden Faults: What’s Governing You? (Psalm 19)', '“That’s just the way I am.” Psalm 19 asks God to forgive hidden faults, the ones we have lived with so long we no longer think to examine.', ['spiritual-growth', 'thought-life'], 'everyRoom'),
 8: ('need to control', 'The Need to Control: When Control Feels Like Faith', 'The need to control can feel like responsibility. In John 18, Peter drew a sword to protect Jesus. What method are you afraid to put down?', ['trusting-god', 'anger'], 'afterAmen'),
 9: ('desire for comfort', 'Jonah and the Plant: The Desire for Comfort', 'Jonah grieved a plant more than a city. How the desire for comfort can quietly decide how we treat people, and what Jonah 4 asks of us.', ['serving', 'difficult-people'], 'moments'),
 10: ('need for approval', 'The Need for Approval: Whose Opinion Gets a Vote?', 'Many leaders believed in Jesus and said nothing. John 12:42–43 on the need for approval, and whose disappointment is editing your choices.', ['approval', 'integrity'], 'everyRoom'),
 11: ('ambition', 'Ambition and Faith: What Is This Really For?', 'James and John asked for the best seats. Mark 10:35–45 on ambition, serving without credit, and what happens when the work becomes about us.', ['purpose', 'serving', 'leadership'], 'gifts'),
 12: ('financial security', 'Financial Security: What Would Be Too Much to Lose?', 'The rich ruler walked away sad. Luke 18:18–30 on financial security, what we protect, and what God can do that we never could on our own.', ['money', 'trusting-god'], 'kingdom'),
 13: ('fear', 'When Fear Makes the Decision: Moses and the Call', 'Moses asked God to send someone else. Exodus 3–4 on fear, honest limits and the clear responsibility you keep putting off until you feel ready.', ['fear-doubt', 'purpose'], 'belief'),
 14: ('defending ourselves', 'Why We Keep Defending Ourselves (Genesis 3)', 'Adam blamed Eve. Eve blamed the serpent. Genesis 3 on why we keep defending ourselves, and which part of the story we leave out when we tell it.', ['pride-humility', 'shame-grace'], 'heart'),
 15: ('take up their cross', 'What Does It Mean to Take Up Your Cross Daily?', 'Jesus said His followers must take up their cross daily. Luke 9:18–26 on what that means, what it doesn’t mean, and the choice in front of you today.', ['spiritual-growth', 'purpose'], 'kingdom'),
 16: ('our identity', 'Identity in Christ: You Don’t Have to Prove Your Worth', 'When a role becomes our identity, correction feels like a threat. Galatians 2:15–21 on identity in Christ and a worth you don’t have to earn.', ['identity', 'shame-grace'], 'gifts'),
 17: ('surrender', 'Surrender to God: Not My Outcome, but Your Will', 'Surrender doesn’t mean you stop caring how it turns out. In Luke 22, Jesus told the Father what He wanted and yielded. How to pray the same way.', ['trusting-god', 'prayer'], 'afterAmen'),
 18: ('confess our sins', 'If We Confess Our Sins: Coming Out of Hiding', 'We will talk to God about everything around it except the thing itself. 1 John 1 on what happens when we confess our sins and stop defending.', ['shame-grace', 'integrity'], 'heart'),
 19: ('self-reliance', 'Self-Reliance vs. the Holy Spirit (Romans 8)', 'You promised yourself you wouldn’t do it again. Romans 8:1–14 on why self-reliance runs out, and how real change happens by the Spirit.', ['temptation', 'spiritual-growth'], 'prayer'),
 20: ('anxiety', 'Cast Your Anxiety on Him: Letting Go of the Outcome', 'You can carry the responsibility without carrying the outcome. 1 Peter 5:5–11 on anxiety, control and knowing which part is actually yours.', ['fear-doubt', 'trusting-god'], 'afterAmen'),
 21: ('after failure', 'After Failure: The Lord Who Restored Peter', 'Peter denied knowing Him. Jesus came back with a question. John 21:15–19 on what is possible after failure, and what restoration doesn’t erase.', ['shame-grace', 'purpose'], 'belief'),
 22: ('evil for evil', 'Do Not Repay Evil for Evil: How to Treat People', 'They started it. Romans 12:9–21 says do not repay evil for evil, and shows how to set a boundary without becoming what hurt you.', ['difficult-people', 'anger'], 'heart'),
 23: ('marriage', 'Marriage Devotional: The Person Closest to You', 'Who pays for the way things run at your house? Ephesians 5:21–33 on marriage, self-giving love and what the people closest to us experience.', ['serving', 'integrity'], 'everyRoom'),
 24: ('integrity', 'Integrity at Work: How You Use Your Authority', 'How do you treat the person who can’t push back? Colossians 3:22–4:1 on integrity at work, fairness and the Master every leader answers to.', ['leadership', 'integrity'], 'gifts'),
 25: ('stewardship of time', 'Stewardship of Time: What Your Calendar Is Saying', 'Every habitual yes pushes something else out. Ephesians 5:15–17 on the stewardship of time, and the commitment you have never reconsidered.', ['rest-distraction', 'money'], 'moments'),
 26: ('generosity', 'Biblical Generosity: When Money Answers to the Kingdom', 'Generosity starts with grace, not guilt. 2 Corinthians 8:1–15 on giving according to what you have, and making room for someone else’s good.', ['money', 'serving'], 'kingdom'),
 27: ('God’s direction', 'Seeking God’s Direction: How to Make the Decision', 'Seeking God’s direction is hard when we already know the answer we want. Acts 15 on letting truth, facts and wise counsel correct us.', ['trusting-god', 'listening'], 'prayer'),
 28: ('painful thoughts', 'Painful Thoughts: Is It a Fact or an Assumption?', 'No reply, and your mind writes the rest. Philippians 4:8–9 on painful thoughts, untested assumptions, and what gets the final word.', ['thought-life', 'fear-doubt'], 'belief'),
 29: ('temptation', 'How to Resist Temptation: The Yes Before the No', 'Saying no gets tiring when that’s all you have. Romans 6:11–14 on temptation, belonging to Christ and the yes that gives your no a reason.', ['temptation', 'identity'], 'kingdom'),
 30: ('accountability', 'Accountability: Don’t Surrender Alone (Hebrews 3)', 'Who can tell you something true you would rather not hear? Hebrews 3:12–14 on accountability, daily encouragement and seeing our blind spots.', ['accountability', 'brotherhood'], 'everyRoom'),
 31: ('following Jesus', 'Following Jesus Tomorrow: When the Devotional Ends', 'The reading plan ends. The invitation doesn’t. John 10:27–30 on following Jesus when nobody is telling you what to examine in the morning.', ['spiritual-growth', 'listening'], 'prayer'),
}
# One clear invitation per day, all tools already live on the site: (address, name, line)
RES = {
 1: ('/tools/kingdom-first/', 'What’s Really First?', 'A private Matthew 6:33 look at what is governing your decisions.'),
 2: ('/tools/filter-lens/', 'The Filter Lens', 'Ten questions to notice what has been shaping the way you see. Private.'),
 3: ('/tools/invisible-life/', 'The Invisible Life', 'The life everyone sees is built by the life no one sees. Take a private look at yours.'),
 4: ('/studies/simon-peter-shepherd/', 'Simon → Peter → Shepherd', 'Walk through Peter’s life, one study at a time.'),
 5: ('/tools/unexamined-heart/', 'The Unexamined Heart', 'A private 2 Kings 5 reflection on what you may be defending.'),
 6: ('/tools/built-for-more/', 'Built for More', 'Why you can have what you wanted and still feel empty. Private.'),
 7: ('/tools/pattern-finder/', 'The Pattern Finder', 'A private 3–5 minute reflection on what drives your reactions.'),
 8: ('/patterns/controller/', 'The Controller', 'Why do I need to control everything? See what may be underneath it.'),
 9: ('/tools/interruption-lab/', 'The Pattern Interruption Lab', 'Rehearse a tense moment before it happens, and practice a different response.'),
 10: ('/patterns/pleaser/', 'The Pleaser', 'Why is it so hard to say no? See what may be underneath it.'),
 11: ('/tools/whats-in-your-hand/', 'What’s in Your Hand?', 'A private inventory of what God has already entrusted to you.'),
 12: ('/tools/steward-or-owner/', 'Steward or Owner?', 'See where you have been living like an owner, and practice the shift back. Private.'),
 13: ('/tools/belief-under-pressure/', 'Belief Under Pressure', 'A private reflection on what happens to your trust in God under pressure.'),
 14: ('/patterns/protector/', 'The Protector', 'Why do I get defensive when criticized? See what may be underneath it.'),
 15: ('/tools/dont-look-back/', 'Don’t Look Back', 'A private reflection on Lot’s wife, and what still pulls you back.'),
 16: ('/patterns/prover/', 'The Prover', 'Why do I never feel good enough? See what may be underneath it.'),
 17: ('/prayer/after-you-give-it-to-god/', 'What Do I Do After I Give It to God?', 'What Gethsemane teaches about surrendering the outcome and still doing your part.'),
 18: ('/tools/who-gets-access/', 'Who Gets Access to Your Weight?', 'Decide who is safe to tell, and how much. Private.'),
 19: ('/studies/doing-vs-dwelling/', 'The Doing vs. the Dwelling', 'An eight-week study on John 15, for you and a few men.'),
 20: ('/prayer/surrender/', 'The Surrender Tool', 'Sort what you are carrying: what’s mine, what’s theirs, what’s God’s.'),
 21: ('/studies/simon-peter-shepherd/', 'Simon → Peter → Shepherd', 'Follow Peter from failure to feeding the sheep.'),
 22: ('/tools/other-cheek/', 'The Other Cheek', 'What Jesus actually meant, and what He didn’t.'),
 23: ('/tools/every-room/', 'The Every Room Check: ask the people who see you', 'Finish the check, then send it to your spouse, kids or friends. Their answers come back to you.'),
 24: ('/leadership/', 'Leadership & Culture', 'Short, honest pieces on the way leaders shape the people around them.'),
 25: ('/one-verse-man/diagnostic/', 'Are You Missing Your Moments?', 'A private look at your pace, your attention and who gets what’s left of you.'),
 26: ('/tools/steward-or-owner/', 'Steward or Owner?', 'See where you have been living like an owner, and practice the shift back. Private.'),
 27: ('/prayer/how-do-i-know-what-to-pray-for/', 'How Do I Know What to Pray For?', 'How to ask honestly and let God reshape what you want.'),
 28: ('/upstream/', 'The Upstream Formation Framework', 'See where a reaction starts, and catch it earlier.'),
 29: ('/studies/reflex-vs-response/', 'The Reflex vs. the Response', 'What comes out of you first under pressure? A study with a 7-day journal.'),
 30: ('/get-known.html', 'Don’t do this alone', 'Join an online group of men who will tell you the truth. It starts with a 20-minute call.'),
 31: ('/prayer/7-day/', 'Seven Days of Prayer', 'One passage and one practice a day. No streaks. Start tomorrow.'),
}
# The page a day's practice asks for, linked right under the practice: (address, link text)
PRACTICE_LINK = {
 7: ('/tools/authority-snapshot/#day-7', 'Open the Authority Snapshot'),
 31: ('/tools/authority-snapshot/#day-31', 'Go back to your Authority Snapshot'),
}
# S's artwork, from the manifests he sends (artwork-*.json): the full picture is in assets/daily/, and a 1200x630
# crop in assets/today/ is the morning text's link card. Days without artwork use the big door's picture.
ART = {a['day']: a for f in sorted(glob.glob(os.path.join(SRC, 'artwork-*.json'))) for a in json.load(open(f, encoding='utf-8'))['assets']}


def smart(s):
    s = re.sub(r'(^|[\s(\[“])"', r'\1“', s).replace('"', '”')
    return s.replace("'", '’')


def blocks(text):
    """Paragraphs, bullet lists and numbered lists, in order."""
    out = []
    for b in re.split(r'\n\s*\n', text.strip()):
        lines = [x.strip() for x in b.strip().split('\n') if x.strip()]
        for x in lines:
            m = re.match(r'(-|\d+\.)\s+(.*)', x)
            if m:
                kind = 'ul' if m[1] == '-' else 'ol'
                if not (out and isinstance(out[-1], dict) and kind in out[-1]):
                    out.append({kind: []})
                out[-1][kind].append(smart(m[2]))
            elif x != '---':
                out.append(smart(x))
    return out


def bold(s):
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', esc(s))


def html_blocks(bs, cls=''):
    c = f' class="{cls}"' if cls else ''
    return '\n            '.join(
        ''.join(f'<{k}>' + ''.join(f'<li>{bold(i)}</li>' for i in v) + f'</{k}>' for k, v in b.items()) if isinstance(b, dict) else f'<p{c}>{bold(b)}</p>'
        for b in bs)


def parse():
    t = open(os.path.join(SRC, 'manuscript-v3.md'), encoding='utf-8').read()
    for a, b in FIXES:
        assert a in t, a
        t = t.replace(a, b)
    parts = re.split(r'^(#{1,2} .*)$', t, flags=re.M)
    units = [(parts[i].lstrip('# ').strip(), parts[i + 1]) for i in range(1, len(parts), 2)]
    days, intros, refl = [], [], []
    clean = lambda s: [b for b in blocks(s) if b != '**THEWRKSHOP**']
    for h, body in units:
        m = re.match(r'DAY (\d+) — (.*)', h)
        if m:
            n = int(m[1])
            assert TITLES[n - 1].upper() == smart(m[2]), (TITLES[n - 1], m[2])
            pre, *secs = re.split(r'^### (.*)$', body, flags=re.M)
            s = dict(zip(secs[::2], secs[1::2]))
            assert set(s) == {'SCRIPTURE', *ba.SECTION_HEADS}, n
            pre = blocks(pre)
            ref, verse = blocks(s['SCRIPTURE'])
            theme = pre[0].split(' · ', 1)[1]
            one = lambda k: clean(s[k])
            days.append({'n': n, 'date': f'2027-01-{n:02d}', 'title': TITLES[n - 1], 'theme': theme, 'tagline': pre[1].strip('*'),
                         'ref': ref.replace(' (NIV)', ''), 'verse': verse, 'reading': one('THE READING'),
                         'question': one('THE QUESTION THAT FOLLOWS YOU')[0], 'prayer': one('THE PRAYER'), 'practice': one('ONE PRACTICE'),
                         'truth': one('THE TRUTH TO CARRY')[0].strip('*')})
        elif h in ('COLLECTION INTRODUCTION', 'Movement Introduction'):
            intros.append([b for b in clean(body) if not str(b).startswith('**THEWRKSHOP |')])
        elif 'REFLECTION' in h or h.startswith('THE DAILY YES'):
            # The closing invitation names the next collection as "proposed"; held until S confirms it.
            bs = [b for b in clean(body) if not (isinstance(b, str) and (b.startswith('Not an additional') or b.startswith('**Closing invitation')))]
            refl.append(bs)
    assert len(days) == 31 and len(intros) == 5 and len(refl) == 6, (len(days), len(intros), len(refl))
    return days, intros, refl


DAYS, INTROS, REFL = parse()
RTITLES = ['From Recognition to Exposure', 'From Exposure to Relinquishment', 'From Relinquishment to Embodiment',
           'From Embodiment to Continuation', 'The Question That Continues']


def slugify(text):
    return re.sub(r'[^A-Za-z0-9]+', '-', re.sub(r'[’\'?:,.]', '', text)).strip('-')


def url(n):
    return f'{BASE}day-{n}/'


def rurl(i):
    return f'{BASE}reflection-{i}/'


def movement(n):
    return next(m for m in MV if m[2] <= n <= m[3])


def shell(title, desc, path, ld):
    return ba.head(title, desc, path, ld).replace(
        '  <link rel="icon"', f'  <link rel="stylesheet" href="/now-that-he-has-come/collection.css?v=2"/>\n  <link rel="stylesheet" href="{BASE}collection.css?v={V}"/>\n  <link rel="stylesheet" href="/assets/today/doors.css"/>\n  <link rel="icon"', 1)


FOOT = ba.FOOT.replace('&copy; 2026', '&copy; 2027').replace('</body>', f'  <script src="{BASE}collection.js?v={V}"></script>\n</body>')


def article_ld(title, desc, path, date, about=None):
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc, "url": SITE + path,
          "image": SITE + OG, "datePublished": date, "inLanguage": "en-US", "isAccessibleForFree": True, "author": PUB, "publisher": PUB,
          "isPartOf": {"@type": "CreativeWorkSeries", "name": NAME, "url": SITE + BASE}}
    if about:
        ld['about'] = about
    return ld


def pager(n):
    prev = (f'<a class="wg-prev" href="{url(n - 1)}"><span>← Previous</span><strong>{esc(TITLES[n - 2])}</strong><em>Day {n - 1} · January {n - 1}</em></a>'
            if n > 1 else f'<a class="wg-prev" href="{BASE}"><span>← Back</span><strong>Begin here</strong><em>{NAME}</em></a>')
    nxt = (f'<a class="wg-next" href="{url(n + 1)}" data-release="2027-01-{n + 1:02d}"><span>Next →</span><strong>{esc(TITLES[n])}</strong><em>Day {n + 1} · January {n + 1}</em></a>'
           if n < 31 else f'<a class="wg-next" href="{BASE}"><span>All 31 days →</span><strong>Return to the collection</strong><em>{NAME}</em></a>')
    return f'<nav class="wg-pager" aria-label="Previous and next">\n          {prev}\n          {nxt}\n        </nav>'


def day_page(r):
    n = r['n']
    roman, mname, first, last = movement(n)
    desc = SEO[n][2]
    i = [m[0] for m in MV].index(roman) + 1
    intro = ''
    if n == first and n > 1:
        intro = f'''<details class="wt-intro tts-skip">
          <summary><span class="wg-label">Movement {roman} begins today</span><strong>{esc(mname)}</strong><em>Read the introduction</em></summary>
            {html_blocks(INTROS[i - 1])}
        </details>
        '''
    refl = ''
    if n == last:
        refl = f'''<a class="wg-deeper" href="{rurl(i)}">
          <span class="wg-label">{'The collection closes today' if i == 5 else f'Movement {roman} closes today'} · Optional</span>
          <strong>{esc(RTITLES[i - 1])}</strong>
          <em>A few questions for you, a friend or your group.</em>
        </a>
        '''
    pic = ''
    if n in ART:
        a = ART[n]
        pic = f'''<figure class="daily-hero-image wt-art"><img src="/assets/daily/{a["proposed_web_filename"]}" alt="{esc(smart(a["alt_text"]))}" width="{a["width"]}" height="{a["height"]}" loading="eager"></figure>
        '''
    href, rname, rline = RES[n]
    plink = f'\n            <p class="tts-skip"><a href="{PRACTICE_LINK[n][0]}">{esc(PRACTICE_LINK[n][1])} →</a></p>' if n in PRACTICE_LINK else ''
    return shell(f'{r["title"]} ({r["ref"]}) | {NAME} | TheWrkShop', desc, url(n), article_ld(r['title'], desc, url(n), r['date'], r['ref'])) + f'''<body class="pt-page wg-page wg-day nt-page wt-page" data-release="{r["date"]}">
  <div id="site-header"></div>
  <main>
    <article class="nt-day">
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs tts-skip" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="{BASE}">{NAME}</a> / Day {n}</nav>
          <div class="wg-topline tts-skip"><span class="pt-eyebrow">January {n} · {esc(r["theme"])}</span><span class="wg-count" aria-label="Day {n} of 31">{n}<span>/31</span></span></div>
          <h1 class="wg-title">{esc(r["title"])}</h1>
          <p class="wg-tagline">{esc(r["tagline"])}</p>
          <div class="daily-listen td-listen-wrap"><button type="button" class="td-listen" id="listenReadingBtn" data-idle="▶ Listen to this reading" aria-pressed="false">▶ Listen to this reading</button></div>
          <p class="wg-scripture"><span>Today’s Scripture</span> <a href="{ba.bible_link(r["ref"])}" target="_blank" rel="noopener">{esc(r["ref"])} (NIV)</a></p>
          <p class="wt-verse">{esc(r["verse"])}</p>
          <p class="wg-hint tts-skip">Read the passage first. Then come back for the reading.</p>
        </div>
      </header>

      <div class="pt-narrow wg-body">
        {pic}{intro}<section class="wg-reading" aria-labelledby="h-reading">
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
            {html_blocks(r["practice"])}{plink}
          </div>
        </section>

        <aside class="wg-truth" aria-labelledby="h-truth">
          <h2 id="h-truth" class="wg-label">The Truth to Carry</h2>
          <p>{esc(r["truth"])}</p>
        </aside>
        <p class="nt-sign">{SIGN}</p>

        <div class="tts-skip">
        {refl}<a class="wg-deeper" href="{href}">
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


def reflection_page(i):
    roman, mname, first, last = MV[i - 1]
    title = RTITLES[i - 1]
    lab = 'Closing reflection' if i == 5 else f'Movement {roman} reflection'
    desc = f'{title}: a short set of questions to close Movement {roman}, {mname}, of Who Is on the Throne? For you, a friend or your group.'
    extra = ''
    if i == 5:
        extra = f'''
        <section class="wg-reading wt-refl" aria-labelledby="h-yes">
          <h2 id="h-yes" class="wt-h2">The Daily Yes: A Continuing Practice</h2>
            {html_blocks(REFL[5])}
        </section>'''
    nxt = (f'<a class="wg-next" href="{url(last + 1)}" data-release="2027-01-{last + 1:02d}"><span>Next →</span><strong>{esc(TITLES[last])}</strong><em>Day {last + 1} · January {last + 1}</em></a>'
           if i < 5 else f'<a class="wg-next" href="{BASE}"><span>All 31 days →</span><strong>Return to the collection</strong><em>{NAME}</em></a>')
    return shell(f'{title} | {NAME} | TheWrkShop', desc, rurl(i), article_ld(title, desc, rurl(i), f'2027-01-{last:02d}')) + f'''<body class="pt-page wg-page wg-day nt-page wt-page" data-release="2027-01-{last:02d}">
  <div id="site-header"></div>
  <main>
    <article>
      <header class="wg-dayhead">
        <div class="pt-narrow">
          <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / <a href="{BASE}">{NAME}</a> / {lab}</nav>
          <span class="pt-eyebrow">{lab} · Optional</span>
          <h1 class="wg-title">{esc(title)}</h1>
          <p class="wg-tagline">{esc(mname)}</p>
        </div>
      </header>
      <div class="pt-narrow wg-body">
        <section class="wg-reading wt-refl">
            {html_blocks(REFL[i - 1])}
        </section>{extra}
        <p class="nt-sign">{SIGN}</p>
        {ba.TOOLS}
        <nav class="wg-pager" aria-label="Previous and next">
          <a class="wg-prev" href="{url(last)}"><span>← Previous</span><strong>{esc(TITLES[last - 1])}</strong><em>Day {last} · January {last}</em></a>
          {nxt}
        </nav>
      </div>
    </article>
  </main>
''' + FOOT


def landing():
    title = f'{NAME} 31-Day January Devotional | TheWrkShop'
    desc = 'A free 31-day devotional for January 2027. Before you decide what to do with a new year, consider who will govern the life you are planning.'
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": NAME, "headline": f'{NAME} {SUB}', "description": desc,
          "url": SITE + BASE, "image": SITE + OG, "inLanguage": "en-US", "isAccessibleForFree": True, "publisher": PUB,
          "isPartOf": {"@id": f"{SITE}/#website"},
          "hasPart": [{"@type": "Article", "headline": d['title'], "url": SITE + url(d['n'])} for d in DAYS]}
    mvs = ''
    for i, (roman, mname, a, b) in enumerate(MV, 1):
        items = '\n            '.join(
            f'<li data-release="{d["date"]}"><a href="{url(d["n"])}"><span class="wg-d">Jan {d["n"]}</span><strong>{esc(d["title"])}</strong><em class="wg-lock">Opens Jan {d["n"]}</em></a></li>'
            for d in DAYS[a - 1:b])
        items += f'\n            <li class="wg-opt" data-release="2027-01-{b:02d}"><a href="{rurl(i)}"><span class="wg-d">Optional</span><strong>{esc(RTITLES[i - 1])}: a reflection</strong><em class="wg-lock">Opens Jan {b}</em></a></li>'
        mvs += f'''
          <section class="wg-mv" aria-labelledby="mv{i}">
          <div class="wg-mvhead">
            <span class="wg-mvnum">Movement {roman} · January {a}–{b}</span>
            <h3 id="mv{i}">{esc(mname)}</h3>
          </div>
          <ol class="wg-list">
            {items}
          </ol>
        </section>'''
    return shell(title, desc, BASE, ld) + f'''<body class="pt-page wg-page wg-hub nt-page wt-page">
  <div id="site-header"></div>
  <main>
    <section class="wg-hero">
      <div class="pt-narrow">
        <nav class="pt-crumbs" aria-label="Breadcrumb"><a href="/resources.html">Resources</a> / {NAME}</nav>
        <span class="pt-eyebrow">31 days · January 2027</span>
        <h1 class="wg-h1">Who Is on<br/>the Throne?</h1>
        <p class="wg-sub">{esc(SUB)}</p>
        <p class="wg-motto">{esc(MOTTO)}</p>
        <div class="pt-actions">
          <a class="pt-btn pt-btn--ember" id="wt-today" href="{url(1)}">Begin with Day 1</a>
          <a class="pt-btn pt-btn--ghost" href="#contents">See all 31 readings</a>
        </div>
        <p class="wg-promise">Free · About 5–10 minutes a day · No account needed</p>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow wg-welcome">
        <span class="pt-label">Before you begin</span>
        {html_blocks(INTROS[0])}
        <p class="nt-sign">{SIGN}</p>
      </div>
    </section>

    <section class="pt-section" id="contents">
      <div class="pt-wrap">
        <span class="pt-label">Contents</span>
        <h2 class="pt-h2">Five movements. One throne.</h2>
        <div class="wg-mvs">{mvs}
        </div>
      </div>
    </section>

    <section class="pt-section">
      <div class="pt-narrow">
        <div class="pt-callout">
          <p><strong>Read at your own pace.</strong> A new reading opens each day at 12:01 am Central. If you miss a day, simply return when you can. Every earlier reading stays open.</p>
          <p><strong>Scripture.</strong> Each day’s passage links to the New International Version (NIV) at Bible Gateway. Read it first, then the reading.</p>
          <p><strong>Where this began.</strong> This collection follows <a href="/advent/">When God Came Near</a> and <a href="/now-that-he-has-come/">Now That He Has Come</a>. You can start here even if you missed them.</p>
        </div>
        <p class="wt-fine">{NIV}</p>
      </div>
    </section>
  </main>
''' + FOOT


def daily(r):
    n = r['n']
    phrase, st, sd, topics, door = SEO[n]
    href, rname, _ = RES[n]
    para = lambda bs: [{"type": "paragraph", "text": b} for b in bs]
    sec = lambda k, l, b: {"key": k, "label": l, "blocks": b}
    entry = {
        "date": r['date'], "title": f'{NAME} · Day {n}', "subtitle": r['title'], "tagline": r['tagline'], "headline": r['title'],
        "slug": 'throne-' + slugify(r['title']).lower(), "series": NAME,
        "seo_title": st, "seo_description": sd, "search_phrase": phrase,
        "keywords": [phrase, 'January devotional', 'daily devotional for men', r['ref']],
        "topics": topics, "next_steps": [door], "og_image": OG, "og_image_alt": f'{NAME} Day {n}: {r["title"]}. TheWrkShop.'.replace('?.', '?'),
        "scriptures": [{"ref": r['ref'], "text": r['verse'] + ' (NIV)'}], "collection_page": url(n),
        "sections": [
            sec('the_reading', 'The Reading', para(r['reading'])),
            sec('the_question', 'The Question That Follows You', [{"type": "callout", "prefix": "👉", "text": r['question']}]),
            sec('the_prayer', 'The Prayer', para(r['prayer'])),
            sec('one_practice', 'One Practice', para(r['practice']) + ([{"type": "link", "text": PRACTICE_LINK[n][1], "href": PRACTICE_LINK[n][0]}] if n in PRACTICE_LINK else [])),
            sec('hidden_gems', 'The Truth to Carry', [{"type": "quote", "text": r['truth']}, {"type": "paragraph", "text": SIGN}]),
            sec('the_journey', 'Continue Your Formation', [
                {"type": "link", "text": rname, "href": href},
                {"type": "paragraph", "text": f'Day {n} of 31 in {NAME} Every reading is at thewrkshop.com{BASE}'}]),
        ]}
    if n in ART:
        a = ART[n]
        assert a['date'] == r['date'] and smart(a['title']) == r['title'].upper(), n
        entry.update({"hero_image": '/assets/daily/' + a['proposed_web_filename'], "hero_image_alt": smart(a['alt_text']),
                      "hero_image_width": a['width'], "hero_image_height": a['height'],
                      "today_card": f'/assets/today/day-{r["date"]}-card.jpg', "today_card_alt": smart(a['alt_text'])})
    name = f'{r["date"]}_{slugify(r["ref"].replace(":", "-"))}_{slugify(r["title"])}.json'
    with open(os.path.join(ROOT, 'content', 'daily', name), 'w', encoding='utf-8') as fh:
        json.dump(entry, fh, ensure_ascii=False, indent=2)
        fh.write('\n')


for old in glob.glob(os.path.join(ROOT, 'content', 'daily', '2027-01-*.json')):
    if json.load(open(old, encoding='utf-8')).get('series') == NAME:
        os.remove(old)


def write(rel, text):
    p = os.path.join(ROOT, BASE.strip('/'), rel, 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write(text)


write('', landing())
# S opened the landing page and Day 1 on New Year's Eve, alongside the /newyear/ film.
pages = [{"path": BASE, "release": "2026-12-31", "title": NAME, "until": "/now-that-he-has-come/"}]
for r in DAYS:
    write(f'day-{r["n"]}', day_page(r))
    daily(r)
    pages.append({"path": url(r['n']), "release": "2026-12-31" if r['n'] == 1 else r['date'], "title": r['title']})
for i, m in enumerate(MV, 1):
    write(f'reflection-{i}', reflection_page(i))
    pages.append({"path": rurl(i), "release": f'2027-01-{m[3]:02d}', "title": RTITLES[i - 1]})
with open(os.path.join(SRC, 'schedule.json'), 'w', encoding='utf-8') as fh:
    json.dump({"title": NAME, "home": BASE, "pages": pages}, fh, ensure_ascii=False, indent=2)
    fh.write('\n')
print(f'Wrote {len(pages)} pages, {len(DAYS)} Dailies and the schedule')
