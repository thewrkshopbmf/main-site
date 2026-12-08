#!/usr/bin/env python3
"""Make the link-preview cards for shared Hidden Gems and charts.

When someone shares one gem or one chart, the link is
thewrkshop.com/share/<key>/gem-N/ (or chart-N/). That page's preview card
shows just that gem or chart, so a text or social post shows the piece that
was shared instead of the whole daily.

Usage (run after adding dailies, like make-og-card.py):
  python3 scripts/og/make-share-cards.py            # every daily, skips cards already made
  python3 scripts/og/make-share-cards.py --force    # remake all

Writes assets/og/share/<key>/gem-N.jpg, chart-N.jpg and audit-N.jpg (1200x630).
<key> is the leadership slug when the post has one, otherwise its date.
Keep the numbering in step with scripts/build-daily.js (shareItemsFor).
Not part of the Netlify build: if a card is missing, the share page falls
back to the daily's own card.
"""
import argparse
import glob
import json
import os
import re
from datetime import datetime
from zoneinfo import ZoneInfo


from og_style import (W, H, PAD, BAND, ROOT, INK, WASH, BODY, ACCENT, SAGE, SAGE_LIGHT,
                      PAPER, EYEBROW, SANS, SANS_MED, SERIF_IT, base, font, wrap)

LEADERSHIP = 'Leadership & Culture'


def clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def share_key(e):
    slug = clean(e.get('slug'))
    if clean(e.get('category')) == LEADERSHIP and re.fullmatch(r'[a-z0-9-]+', slug or ''):
        return slug
    return e['date']


def share_items(e):
    """Gems and charts in page order, numbered the way the site numbers them."""
    gems, charts, audits = [], [], []
    hidden = {'action_step', 'one_minute_win', 'declaration'}
    for s in e.get('sections') or []:
        key = clean(s.get('key')).lower()
        if key in hidden:
            continue
        blocks = s.get('blocks') or []
        if key in ('hidden_gems', 'gem'):
            for b in blocks:
                if b.get('type') in ('callout', 'quote') and clean(b.get('text')):
                    gems.append(clean(b['text']))
        for b in blocks:
            if b.get('type') == 'flow':
                steps = []
                for st in b.get('steps') or b.get('items') or []:
                    label = clean(st if isinstance(st, str) else st.get('label'))
                    if label and label not in ('↓', '→'):
                        steps.append(label)
                if len(steps) >= 2:
                    charts.append({'heading': clean(s.get('label')) or clean(b.get('title')) or 'Watch the Progression',
                                   'steps': steps, 'caption': clean(b.get('caption'))})
        if 'audit' in key:
            parts = audit_parts(blocks)
            if any(k == 'q' for k, _ in parts):
                audits.append({'heading': clean(s.get('label')) or 'The Audit', 'parts': parts})
    return gems, charts, audits


def audit_parts(blocks):
    parts = []
    for b in blocks:
        t = b.get('type')
        if t in ('bullet_list', 'numbered_list'):
            parts += [('q', clean(i)) for i in b.get('items') or [] if clean(i)]
        elif t == 'callout' and clean(b.get('text')):
            parts.append(('key', clean(b['text'])))
        elif t == 'lines':
            parts += [('note', clean(i)) for i in b.get('items') or [] if clean(i)]
        elif t in ('paragraph', 'quote', 'subhead') and clean(b.get('text')):
            parts.append(('note', clean(b['text'])))
    return parts


def headline(e):
    return clean(e.get('headline')) or clean(e.get('subtitle')) or clean(e.get('title'))


def gem_card(e, text, out):
    img, d = base('Hidden Gem · ' + headline(e))
    q = text if re.search('[“”"]', text) else '“' + text + '”'
    max_w = W - PAD * 2
    top, bottom = 120, H - BAND - 30
    size = 62
    while True:
        f = font(SANS, size)
        lines = wrap(d, q, f, max_w)
        if len(lines) * size * 1.22 <= bottom - top or size <= 30:
            break
        size -= 2
    block_h = len(lines) * size * 1.22
    y = top + (bottom - top - block_h) / 2
    for line in lines:
        d.text((PAD - 2, y), line, font=f, fill=INK)
        y += size * 1.22
    img.save(out, 'JPEG', quality=88, optimize=True)


def chart_card(e, chart, out):
    img, d = base(headline(e))
    d.text((PAD - 2, 108), chart['heading'], font=font(SANS, 44), fill=INK)
    steps = chart['steps']
    n = len(steps)
    cols = 1 if n <= 4 else 2
    rows = -(-n // cols)
    area_top, area_bottom = 182, H - BAND - 26
    gap = 12
    col_w = (W - PAD * 2 - (cols - 1) * 28) / cols
    row_h = min(64, (area_bottom - area_top - (rows - 1) * gap) / rows)
    base_size = 24 if row_h >= 52 else 21
    nf = font(SANS, 18)
    text_w = col_w - 64
    for i, label in enumerate(steps):
        c, r = (i // rows, i % rows)
        x = PAD + c * (col_w + 28)
        y = area_top + r * (row_h + gap)
        last = i == n - 1
        t = 0 if n <= 2 else i / (n - 2)
        if last:
            box_bg, txt, num = INK, PAPER, SAGE
        else:
            box_bg = tuple(int(PAPER[k] + (SAGE_LIGHT[k] - PAPER[k]) * t) for k in range(3))
            txt, num = INK, ACCENT
        d.rounded_rectangle([x, y, x + col_w, y + row_h], radius=10, fill=box_bg,
                            outline=None if last else (222, 223, 214), width=1)
        d.text((x + 16, y + row_h / 2), f'{i + 1}', font=nf, fill=num, anchor='lm')
        # fit the step: shrink, then use two lines, never cut words off
        size = base_size
        while size > 20 and d.textlength(label, font=font(SANS_MED, size)) > text_w:
            size -= 1
        sf = font(SANS_MED, size)
        lines = [label] if d.textlength(label, font=sf) <= text_w else wrap(d, label, sf, text_w)
        while len(lines) * size * 1.15 > row_h - 6 and size > 13:
            size -= 1
            sf = font(SANS_MED, size)
            lines = wrap(d, label, sf, text_w)
        ly = y + row_h / 2 - (len(lines) - 1) * size * 1.15 / 2
        for line in lines:
            d.text((x + 48, ly), line, font=sf, fill=txt, anchor='lm')
            ly += size * 1.15
    img.save(out, 'JPEG', quality=88, optimize=True)


def audit_card(e, audit, out):
    img, d = base(headline(e))
    max_w = W - PAD * 2
    d.text((PAD - 2, 108), audit['heading'], font=font(SANS, 44), fill=INK)
    qs = [t for k, t in audit['parts'] if k == 'q']
    keys = [t for k, t in audit['parts'] if k == 'key']
    d.text((PAD, 172), f'{len(qs)} questions to ask yourself', font=font(SERIF_IT, 28, 'Italic'), fill=BODY)
    feature = keys[-1] if keys else qs[-1]
    top, bottom = 226, H - BAND - 26
    size = 40
    while True:
        f = font(SANS_MED, size)
        lines = wrap(d, feature, f, max_w - 48)
        if len(lines) * size * 1.25 + 40 <= bottom - top or size <= 22:
            break
        size -= 2
    box_h = len(lines) * size * 1.25 + 40
    top = top + (bottom - top - box_h) / 2
    d.rounded_rectangle([PAD, top, W - PAD, top + box_h], radius=12, fill=PAPER, outline=(222, 223, 214), width=1)
    d.rectangle([PAD, top + 12, PAD + 4, top + box_h - 12], fill=ACCENT)
    y = top + 20
    for line in lines:
        d.text((PAD + 26, y), line, font=f, fill=INK)
        y += size * 1.25
    img.save(out, 'JPEG', quality=88, optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    made = skipped = 0
    today = datetime.now(ZoneInfo('America/Chicago')).date().isoformat()
    for path in sorted(glob.glob(os.path.join(ROOT, 'content/daily/*.json'))):
        e = json.load(open(path, encoding='utf-8'))
        if not e.get('date'):
            continue
        if e['date'] > today:  # don't publish an upcoming daily's gems before it goes live
            continue
        gems, charts, audits = share_items(e)
        if not gems and not charts and not audits:
            continue
        out_dir = os.path.join(ROOT, 'assets/og/share', share_key(e))
        os.makedirs(out_dir, exist_ok=True)
        jobs = [(f'gem-{i + 1}.jpg', gem_card, g) for i, g in enumerate(gems)]
        jobs += [(f'chart-{i + 1}.jpg', chart_card, c) for i, c in enumerate(charts)]
        jobs += [(f'audit-{i + 1}.jpg', audit_card, a) for i, a in enumerate(audits)]
        for name, fn, item in jobs:
            out = os.path.join(out_dir, name)
            if os.path.exists(out) and not a.force:
                skipped += 1
                continue
            fn(e, item, out)
            made += 1
    print(f'made {made} share cards, skipped {skipped} existing')


if __name__ == '__main__':
    main()
