"""Shared look for TheWrkShop link-preview cards (1200x630).

These are the pictures a text, email or social post shows when someone pastes
a thewrkshop.com link. Colors follow the site's current palette in style.css
(deep green ink on a light wash). Change them here and re-run
make-og-card.py --all and make-share-cards.py --force to re-skin every card.
"""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

# style.css palette
INK = (36, 61, 55)        # #243d37  headings, footer band
WASH = (243, 243, 237)    # #f3f3ed  card background
PAPER = (255, 254, 250)   # #fffefa
EYEBROW = (85, 114, 101)  # #557265
BODY = (86, 103, 95)      # #56675f
ACCENT = (73, 123, 102)   # #497b66
SAGE = (165, 180, 162)    # #a5b4a2
SAGE_LIGHT = (220, 229, 213)  # #dce5d5
CREAM = (244, 241, 238)   # #f4f1ee

SERIF_IT = '/usr/share/fonts/truetype/google-fonts/Lora-Italic-Variable.ttf'
SANS = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'
SANS_BOLD = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
SANS_MED = '/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'

PAD = 80
BAND = 108  # footer band height


def font(path, size, variation=None):
    f = ImageFont.truetype(path, size)
    if variation:
        try:
            f.set_variation_by_name(variation)
        except Exception:
            pass
    return f


def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(), [], ''
    for w in words:
        test = (cur + ' ' + w).strip()
        if draw.textlength(test, font=fnt) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def spaced(d, xy, text, fnt, fill, tracking=0.12):
    """Draw letter-spaced uppercase text (like the site's eyebrows)."""
    x, y = xy
    extra = fnt.size * tracking
    for ch in text:
        d.text((x, y), ch, font=fnt, fill=fill)
        x += d.textlength(ch, font=fnt) + extra
    return x


def spaced_width(d, text, fnt, tracking=0.12):
    return sum(d.textlength(ch, font=fnt) for ch in text) + fnt.size * tracking * len(text)


def base(eyebrow):
    """Light card with eyebrow on top and the green footer band. Returns (img, draw)."""
    img = Image.new('RGB', (W, H), WASH)
    d = ImageDraw.Draw(img)
    # thin accent bar down the left edge
    d.rectangle([0, 0, 11, H - BAND], fill=ACCENT)
    if eyebrow:
        ef = font(SANS_BOLD, 22)
        text = eyebrow.upper()
        while spaced_width(d, text, ef) > W - PAD * 2 and len(text) > 10:
            text = text[:-2].rstrip() + '…'
        spaced(d, (PAD, 70), text, ef, EYEBROW)
    footer(img, d)
    return img, d


def footer(img, d):
    top = H - BAND
    d.rectangle([0, top, W, H], fill=INK)
    d.text((PAD, top + BAND / 2), 'thewrkshop.com', font=font(SANS, 28), fill=CREAM, anchor='lm')
    logo_path = os.path.join(ROOT, 'assets/images/thewrkshop-logo-share.png')
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert('RGBA')
        lh = 76
        logo = logo.resize((int(logo.width * lh / logo.height), lh), Image.LANCZOS)
        img.paste(logo, (W - PAD - logo.width, int(top + (BAND - lh) / 2)), logo)
