#!/usr/bin/env python3
"""Turn the 25 "When God Came Near" readings into The Daily for December 1-25.

Each file in content/daily/ is released on its date at 12:01 am Central like any Daily,
then emailed at 5:30 am. The devotional text is used exactly as the /advent/ pages show it
(same parser, scripts/advent/build-advent.py); only the search fields below are added.

Run: python3 scripts/advent/make-advent-dailies.py
"""
import importlib.util
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('build_advent', os.path.join(HERE, 'build-advent.py'))
ba = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ba)

ROOT = ba.ROOT
OUT = os.path.join(ROOT, 'content', 'daily')
SERIES = 'When God Came Near'

# search_phrase, seo_title (topic first), seo_description (140-160), topics
SEO = {
    1: ('why did Jesus come', 'Why Did Jesus Come? Savior, Messiah and Lord (Luke 2)',
        'Why did Jesus come? Before Christmas was a celebration, God announced it. Advent Day 1: the three titles the shepherds heard, and what they mean for you.', ['trusting-god', 'spiritual-growth']),
    2: ('what does the name Jesus mean', 'What Does the Name Jesus Mean? The Rescue We Needed',
        'What does the name Jesus mean? Advent Day 2 on Matthew 1: the name given in Joseph’s dream announces hope for the very sin we are tempted to hide.', ['shame-grace', 'spiritual-growth']),
    3: ('how can God forgive and still be just', 'How Can God Forgive and Still Be Just? (Romans 3)',
        'We want justice when we are wronged and mercy when we do wrong. Advent Day 3 on Romans 3: how God stays just while justifying those who trust Him.', ['shame-grace', 'pride-humility']),
    4: ('what does the Word became flesh mean', 'The Word Became Flesh: God Did Not Wait for Us (John 1)',
        'What does “the Word became flesh” mean? Advent Day 4 on John 1: the One through whom the world was made came to dwell within it. He reached us first.', ['trusting-god', 'spiritual-growth']),
    5: ('does God love me', 'Does God Love Me? Loved Before We Got It Together',
        'Does God love me even before I have it together? Advent Day 5 on Romans 5: Christ died for us while we were powerless, and how much more that promises.', ['shame-grace', 'identity']),
    6: ('does God keep His promises', 'Does God Keep His Promises? He Has Not Forgotten',
        'Does God keep His promises when the wait is long? Advent Day 6 on the promise God did not forget, and the hope it gives a man still waiting.', ['waiting-on-god', 'trusting-god']),
    7: ('what is God’s mercy', 'What Is God’s Mercy? Mercy Has a Mission',
        'What is God’s mercy for? Advent Day 7 on Zechariah’s words over his son: the dawn of mercy reveals our need for forgiveness and guides our feet to peace.', ['shame-grace', 'gratitude']),
    8: ('does God see me', 'Does God See Me? The God Who Notices the Lowly',
        'Does God notice ordinary people like me? Advent Day 8 on Mary’s song and the God who sees the overlooked, the humble and the ones the world passes by.', ['identity', 'pride-humility']),
    9: ('servant leadership Jesus', 'Servant Leadership: The King Who Chose to Serve',
        'What does servant leadership look like? Advent Day 9 on Philippians 2: the King before whom every knee will bow chose to take the form of a servant.', ['serving', 'leadership']),
    10: ('what does Emmanuel mean', 'What Does Emmanuel Mean? God With Us (Matthew 1)',
        'What does Emmanuel mean? God with us. Advent Day 10 on the name given before Jesus was born, and what His presence means in the places you face alone.', ['trusting-god', 'fear-doubt']),
    11: ('how to know if Jesus is real', 'Is Jesus Real? Come and See (John 1)',
        'How can you know if Jesus is who He said? Advent Day 11: His first invitation was not an argument but “Come and see.” Bring your questions honestly.', ['fear-doubt', 'spiritual-growth']),
    12: ('what is repentance', 'What Is Repentance? The Turn That Changes Everything',
        'What is repentance, really? Advent Day 12 on the turn Jesus called for when the kingdom came near, and why it is good news rather than a scolding.', ['spiritual-growth', 'shame-grace']),
    13: ('how to live a new life in Christ', 'New Life in Christ: Grace Has Something New in Mind',
        'What does new life in Christ look like day to day? Advent Day 13: grace does more than forgive. It has a new way of walking in mind for you.', ['spiritual-growth', 'integrity']),
    14: ('how to find rest when you are weary', 'Weary and Burdened? Bring What You’re Carrying',
        'Tired and weighed down? Advent Day 14 on Jesus’ invitation to the weary: come to Me, take My yoke, and find rest for what you have been carrying alone.', ['rest-distraction', 'trials']),
    15: ('cost of following Jesus', 'The Cost of Following Jesus: An Invitation Worth It',
        'What does it cost to follow Jesus? Advent Day 15 on the invitation that costs everything and gives more than it takes, and the hesitation we bring to it.', ['purpose', 'spiritual-growth']),
    16: ('how to stop letting your past define you', 'Stop Letting Your Past Define You: New Creation',
        'Is your past writing your future? Advent Day 16 on 2 Corinthians 5: in Christ, new creation has begun, and no single sentence tells your whole story.', ['shame-grace', 'identity']),
    17: ('how to change your desires', 'How to Change Your Desires: When God Changes the Heart',
        'Behavior can change faster than desire. Advent Day 17 on God’s promise of a new heart and what lies beneath the reactions we keep repeating.', ['temptation', 'spiritual-growth']),
    18: ('what does it mean to abide in Christ', 'What Does It Mean to Abide in Christ? (John 15)',
        'What does it mean to abide in Christ? Advent Day 18 on the vine and the branches: love, obedience and the joy of the life we cannot produce alone.', ['spiritual-growth', 'prayer']),
    19: ('how to renew your mind', 'How to Renew Your Mind: Who Is Forming Your Thinking?',
        'Some beliefs feel like facts because we absorbed them. Advent Day 19 on Romans 12 and 13: renewing your mind in light of the coming day.', ['thought-life', 'spiritual-growth']),
    20: ('how to show love', 'How to Show Love People Can Actually Feel (1 John 4)',
        'Saying “I love you” isn’t the same as love people experience. Advent Day 20 on 1 John 4 and the love God showed first, made visible in how we treat others.', ['brotherhood', 'serving']),
    21: ('how to share your faith', 'How to Share Your Faith Before You Have All the Answers',
        'Waiting until every question is settled before you speak of Jesus? Advent Day 21 on Simeon and Anna, who recognized the Savior and could not keep quiet.', ['fear-doubt', 'waiting-on-god']),
    22: ('surrender control to God', 'Surrender Control to God: What the Magi Knew',
        'What are you holding onto so tightly that Jesus feels like a threat? Advent Day 22 on the Magi and Herod, and what it means to honor Him as King.', ['trusting-god', 'pride-humility']),
    23: ('second coming of Jesus', 'The Second Coming: Why We Still Wait After Bethlehem',
        'If the Savior came, why are we still waiting? Advent Day 23 on Titus 2: grace has appeared, grace trains us now, and Christ will come again.', ['waiting-on-god', 'trials']),
    24: ('Christmas Eve devotional', 'Christmas Eve Devotional: Good News in an Ordinary Night',
        'A Christmas Eve reading for joy and grief at the same table. Luke 2: heaven’s glory announced a Savior, and the sign pointed to a manger.', ['gratitude', 'trials']),
    25: ('Christmas Day devotional', 'Christmas Day Devotional: The Child Who Came to Save',
        'A Christmas morning reading: from God dwelling among us to dwelling with Him forever. Why the story of Christmas cannot end at the manger.', ['gratitude', 'trusting-god']),
}


def file_slug(text):
    s = re.sub(r'[’\'?:,.]', '', text)
    return re.sub(r'[^A-Za-z0-9]+', '-', s).strip('-')


def ref_slug(refs):
    first = refs.split(';')[0].strip().replace('–', '-')
    return re.sub(r'[^A-Za-z0-9]+', '-', first).strip('-')


def main():
    _, readings, reflections = ba.parse()
    days = [r for r in readings if r['kind'] == 'day']
    # Clear any earlier run so a title change doesn't leave a stale file behind.
    for f in os.listdir(OUT):
        if f.startswith('2026-12-') and f.endswith('.json'):
            try:
                if json.load(open(os.path.join(OUT, f))).get('series') == SERIES:
                    os.remove(os.path.join(OUT, f))
            except Exception:
                pass

    for r in days:
        n = r['n']
        phrase, seo_title, seo_desc, topics = SEO[n]
        mv = ba.MOVEMENTS[(n - 1) // 5]
        slug = 'advent-' + file_slug(r['title']).lower()
        sections = [
            {"key": "the_reading", "label": "The Reading",
             "blocks": [{"type": "paragraph", "text": p} for p in r['reading']]},
            {"key": "the_question", "label": "The Question That Follows You",
             "blocks": [{"type": "callout", "prefix": "👉", "text": r['question']}]},
            {"key": "the_prayer", "label": "The Prayer",
             "blocks": [{"type": "paragraph", "text": r['prayer']}]},
            {"key": "one_practice", "label": "One Practice",
             "blocks": [{"type": "paragraph", "text": r['practice']}]},
            {"key": "hidden_gems", "label": "The Truth to Carry",
             "blocks": [{"type": "quote", "text": r['truth']}]},
        ]
        journey = [f'Day {n} of 25 in When God Came Near, an Advent journey through Movement {mv[0]}: {mv[1]}. '
                   f'Every reading is at thewrkshop.com/advent.']
        if n in ba.DEEPER:
            d = ba.DEEPER[n]
            deeper_block = {"type": "link", "text": f'Go deeper (about 3 minutes): {d["link_text"]}', "href": f'/advent/deeper/{d["slug"]}/'}
        if n % 5 == 0:
            refl = reflections[n // 5 - 1]
            journey.append(f'Optional today: the Movement {mv[0]} reflection, “{refl["title"]},” to gather what you have discovered. '
                           f'Use it alone or with a friend: thewrkshop.com/advent/reflection-{n // 5}/')
        blocks = [{"type": "paragraph", "text": t} for t in journey]
        if n in ba.DEEPER:
            blocks.insert(0, deeper_block)
        sections.append({"key": "the_journey", "label": "When God Came Near", "blocks": blocks})

        entry = {
            "date": f'2026-12-{n:02d}',
            "title": f'When God Came Near · Day {n}',
            "subtitle": r['title'],
            "tagline": r['tagline'],
            "headline": r['title'],
            "slug": slug,
            "series": SERIES,
            "seo_title": seo_title,
            "seo_description": seo_desc,
            "search_phrase": phrase,
            "keywords": [phrase, 'Advent devotional', 'Advent devotional for men', r['refs']],
            "topics": topics,
            "og_image": ba.OG,
            "og_image_alt": f'When God Came Near, Day {n}: {r["title"]}. TheWrkShop.',
            "scriptures": [{"ref": r['refs'], "text": ""}],
            "advent_page": f'/advent/day-{n:02d}/',
            "sections": sections,
        }
        name = f'2026-12-{n:02d}_{ref_slug(r["refs"])}_{file_slug(r["title"])}.json'
        with open(os.path.join(OUT, name), 'w', encoding='utf-8') as fh:
            json.dump(entry, fh, ensure_ascii=False, indent=2)
            fh.write('\n')
    print(f'Wrote {len(days)} Advent Dailies to content/daily/')


if __name__ == '__main__':
    main()
