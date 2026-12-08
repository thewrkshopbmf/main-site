#!/usr/bin/env python3
"""Make a 1200x630 social preview card (Open Graph image) for a page or daily.

This is the picture a text message, email or social post shows when someone
pastes a thewrkshop.com link. Look and colors live in og_style.py.

One card:
  python3 scripts/og/make-og-card.py --eyebrow "LEADERSHIP & CULTURE" \
      --title "What the Leader Rewards" \
      --tagline "Your stated values describe..." \
      --out assets/og/what-the-leader-rewards.png

Every card listed in scripts/og/cards.json (use after changing the colors):
  python3 scripts/og/make-og-card.py --all

When you make a new card, add its line to cards.json too, so the next re-skin
picks it up. Not part of the Netlify build: run it locally, then set
"og_image" in the post's JSON to the output path.
"""
import argparse
import json
import os
from PIL import Image

from og_style import (W, H, PAD, BAND, INK, BODY, ACCENT, ROOT, SANS, SERIF_IT,
                      base, font, wrap)

MANIFEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cards.json')


def render(eyebrow, title, tagline, out):
    img, d = base(eyebrow or 'TheWrkShop')
    max_w = W - PAD * 2
    top, bottom = 118, H - BAND - 34

    # title: shrink until it fits in 2 lines
    tsize = 82
    while True:
        tf = font(SANS, tsize)
        tl = wrap(d, title, tf, max_w)
        if len(tl) <= 2 or tsize <= 50:
            break
        tsize -= 4
    title_h = len(tl) * int(tsize * 1.12)

    # tagline: shrink until the whole block fits above the footer band
    gl, gsize, gf = [], 32, None
    if tagline:
        while True:
            gf = font(SERIF_IT, gsize, 'Italic')
            gl = wrap(d, tagline, gf, max_w)
            if title_h + 52 + len(gl) * int(gsize * 1.38) <= bottom - top or gsize <= 22:
                break
            gsize -= 2
    block_h = title_h + (52 + len(gl) * int(gsize * 1.38) if gl else 0)

    # center the block in the space between the eyebrow and the band
    y = top + max(0, (bottom - top - block_h) // 2)
    for line in tl:
        d.text((PAD - 3, y), line, font=tf, fill=INK)
        y += int(tsize * 1.12)
    if gl:
        y += 24
        d.rectangle([PAD, y, PAD + 84, y + 3], fill=ACCENT)
        y += 28
        for line in gl:
            d.text((PAD, y), line, font=gf, fill=BODY)
            y += int(gsize * 1.38)

    out = out if os.path.isabs(out) else os.path.join(ROOT, out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out, optimize=True)
    print('wrote', os.path.relpath(out, ROOT))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--eyebrow', default='THE DAILY')
    ap.add_argument('--title')
    ap.add_argument('--tagline', default='')
    ap.add_argument('--out')
    ap.add_argument('--all', action='store_true', help='remake every card in cards.json')
    a = ap.parse_args()

    if a.all:
        cards = json.load(open(MANIFEST, encoding='utf-8'))
        for c in cards:
            render(c.get('eyebrow', ''), c['title'], c.get('tagline', ''), c['out'])
        print(f'{len(cards)} cards')
        return
    if not a.title or not a.out:
        ap.error('--title and --out are required (or use --all)')
    render(a.eyebrow, a.title, a.tagline, a.out)


if __name__ == '__main__':
    main()
