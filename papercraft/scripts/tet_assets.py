"""Regenerate the Tết showcase layers used by cover.py (assets/bia-mua/tet/showcase/*.png).

    python -B papercraft/scripts/tet_assets.py

Draws lanterns, a "CHÚC MỪNG NĂM MỚI" banner, mai and đào branches, couplets, an open lì xì pocket, small lì xì,
a gold ingot, coins, bánh chưng and falling blossoms as SVG, and saves each layer as a transparent 1080x1920 PNG
(with its .svg.html source) through Chromium. Run it only after changing the drawings: cover.py reads the PNGs.
Generic Tết: no year, no zodiac animal."""
import math
import random
import sys

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FONT = (ROOT / 'papercraft' / 'kit' / 'fonts' / 'Baloo2-ExtraBold.ttf').as_uri()
OUT = ROOT / 'assets' / 'bia-mua' / 'tet' / 'showcase'

DEFS = """
<defs>
  <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0423A"/><stop offset="1" stop-color="#A50E1A"/></linearGradient>
  <linearGradient id="redS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E0B16"/><stop offset=".35" stop-color="#E5332F"/><stop offset=".6" stop-color="#F25A4A"/><stop offset="1" stop-color="#8E0B16"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4B8"/><stop offset=".5" stop-color="#F7C531"/><stop offset="1" stop-color="#C98A0B"/></linearGradient>
  <linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98A0B"/><stop offset=".5" stop-color="#FFE680"/><stop offset="1" stop-color="#C98A0B"/></linearGradient>
  <radialGradient id="mai" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#FFB703"/><stop offset=".55" stop-color="#FFD43B"/><stop offset="1" stop-color="#FFE98A"/></radialGradient>
  <radialGradient id="dao" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#E64980"/><stop offset=".5" stop-color="#F783AC"/><stop offset="1" stop-color="#FFDEEB"/></radialGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5FBF4A"/><stop offset="1" stop-color="#1E7A35"/></linearGradient>
  <linearGradient id="bc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6DBE45"/><stop offset="1" stop-color="#2F7D32"/></linearGradient>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="6" dy="10" stdDeviation="8" flood-color="#2A0006" flood-opacity=".5"/></filter>
  <filter id="shs" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="3" dy="5" stdDeviation="4" flood-color="#2A0006" flood-opacity=".45"/></filter>
</defs>
"""


def page(body):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: Baloo; src: url('{FONT}'); }}
html,body{{margin:0;padding:0;width:1080px;height:1920px;background:transparent;overflow:hidden}}
svg{{display:block}} text{{font-family:Baloo}}
</style></head><body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">{DEFS}{body}</svg></body></html>"""


def blossom(x, y, r, kind='mai', rot=0.0, open_=1.0):
    fill = 'url(#mai)' if kind == 'mai' else 'url(#dao)'
    edge = '#D98A00' if kind == 'mai' else '#C2255C'
    petals = []
    for i in range(5):
        a = rot + i * 72
        petals.append(f'<ellipse cx="0" cy="{-r * 0.52}" rx="{r * 0.42}" ry="{r * 0.56}" transform="rotate({a})" '
                      f'fill="{fill}" stroke="{edge}" stroke-width="{max(1.2, r * 0.06):.1f}"/>')
    stam = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        stam.append(f'<line x1="0" y1="0" x2="{math.cos(a) * r * 0.42:.1f}" y2="{math.sin(a) * r * 0.42:.1f}" stroke="#B5480B" stroke-width="{r * 0.05:.1f}"/>'
                    f'<circle cx="{math.cos(a) * r * 0.44:.1f}" cy="{math.sin(a) * r * 0.44:.1f}" r="{r * 0.06:.1f}" fill="#7A2E05"/>')
    centre = f'<circle r="{r * 0.2}" fill="{"#E8590C" if kind == "mai" else "#A61E4D"}"/>'
    return f'<g transform="translate({x:.1f},{y:.1f}) scale({open_})">{"".join(petals)}{centre}{"".join(stam)}</g>'


def bud(x, y, r, kind='mai'):
    c = '#FFD43B' if kind == 'mai' else '#F783AC'
    return (f'<g transform="translate({x:.1f},{y:.1f})"><ellipse rx="{r * 0.7}" ry="{r}" fill="{c}" stroke="#8a5a00" stroke-width="1.5"/>'
            f'<path d="M{-r * 0.7} {r * 0.3} Q0 {r * 1.4} {r * 0.7} {r * 0.3}" fill="#5FBF4A" stroke="#1E7A35" stroke-width="1.5"/></g>')


def branch(points, width, rng, kind='mai', density=1.0, size=(26, 40)):
    """A brown branch through points; blossoms and buds along it."""
    d = f'M{points[0][0]} {points[0][1]} ' + ' '.join(
        f'Q{(points[i][0] + points[i + 1][0]) / 2 + rng.uniform(-20, 20):.0f} {(points[i][1] + points[i + 1][1]) / 2 + rng.uniform(-20, 20):.0f} {points[i + 1][0]} {points[i + 1][1]}'
        for i in range(len(points) - 1))
    out = [f'<path d="{d}" fill="none" stroke="#4A2A18" stroke-width="{width}" stroke-linecap="round"/>',
           f'<path d="{d}" fill="none" stroke="#7A4A2A" stroke-width="{width * 0.35}" stroke-linecap="round" opacity=".7"/>']
    flowers = []
    for i in range(len(points) - 1):
        (x0, y0), (x1, y1) = points[i], points[i + 1]
        n = int(max(2, math.hypot(x1 - x0, y1 - y0) / 55 * density))
        for k in range(n):
            t = (k + rng.random()) / n
            x, y = x0 + (x1 - x0) * t + rng.uniform(-28, 28), y0 + (y1 - y0) * t + rng.uniform(-28, 28)
            if rng.random() < 0.72:
                flowers.append(blossom(x, y, rng.uniform(*size), kind, rot=rng.uniform(0, 72)))
            else:
                flowers.append(bud(x, y, rng.uniform(7, 11), kind))
            if rng.random() < 0.3:
                a = rng.uniform(0, 360)
                flowers.append(f'<ellipse cx="{x + 22:.0f}" cy="{y:.0f}" rx="18" ry="8" fill="url(#leaf)" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>')
    return ''.join(out) + f'<g filter="url(#shs)">{"".join(flowers)}</g>'


def lantern(cx, top, h, word='LỘC'):
    w = h * 0.82
    body_top, body_bot = top + h * 0.12, top + h * 0.86
    cy, ry = (body_top + body_bot) / 2, (body_bot - body_top) / 2
    ribs = ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="{w / 2 * k}" ry="{ry}" fill="none" stroke="#7E0A12" stroke-width="3" opacity=".55"/>'
                   for k in (0.35, 0.7))
    tassel = ''.join(f'<line x1="{cx - 14 + i * 4.6:.1f}" y1="{top + h * 0.97}" x2="{cx - 16 + i * 5:.1f}" y2="{top + h * 1.32}" stroke="#E5332F" stroke-width="3.2"/>' for i in range(7))
    return f"""<g filter="url(#sh)">
<line x1="{cx}" y1="0" x2="{cx}" y2="{top + 4}" stroke="#C98A0B" stroke-width="5"/>
<rect x="{cx - w * 0.3}" y="{top}" width="{w * 0.6}" height="{h * 0.14}" rx="8" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>
<ellipse cx="{cx}" cy="{cy}" rx="{w / 2}" ry="{ry}" fill="url(#redS)" stroke="#6B0710" stroke-width="4"/>{ribs}
<ellipse cx="{cx - w * 0.18}" cy="{cy - ry * 0.35}" rx="{w * 0.08}" ry="{ry * 0.35}" fill="#fff" opacity=".18"/>
<circle cx="{cx}" cy="{cy}" r="{w * 0.22}" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>
<text x="{cx}" y="{cy + w * 0.085}" font-size="{w * 0.2:.0f}" text-anchor="middle" fill="#A50E1A">{word}</text>
<rect x="{cx - w * 0.3}" y="{top + h * 0.84}" width="{w * 0.6}" height="{h * 0.14}" rx="8" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>
<circle cx="{cx}" cy="{top + h * 1.0}" r="8" fill="url(#gold)"/>{tassel}</g>"""


def firecrackers(x, top, n, rng):
    parts = [f'<path d="M{x} {top - 40} Q{x + 6} {top + n * 34 / 2} {x} {top + n * 34}" stroke="#7A3E00" stroke-width="4" fill="none"/>']
    for i in range(n):
        y = top + i * 34
        for side in (-1, 1):
            a = side * rng.uniform(52, 72)
            parts.append(f'<g transform="translate({x},{y}) rotate({a:.0f})"><rect x="-11" y="0" width="22" height="56" rx="5" fill="url(#redS)" stroke="#5E050C" stroke-width="2.5"/>'
                         f'<rect x="-11" y="0" width="22" height="9" fill="url(#goldH)"/><rect x="-11" y="47" width="22" height="9" fill="url(#goldH)"/>'
                         f'<line x1="0" y1="56" x2="0" y2="66" stroke="#4A2A18" stroke-width="2"/></g>')
    parts.append(lantern(x, top + n * 34, 70, ''))
    return f'<g filter="url(#shs)">{"".join(parts)}</g>'


def couplet(x, y, w, h, text):
    chars = text.split(' ')
    step = (h - 60) / len(chars)
    t = ''.join(f'<text x="{x + w / 2}" y="{y + 50 + step * (i + 0.62):.0f}" font-size="{min(step * 0.55, (w - 20) / (0.62 * max(map(len, chars)))):.0f}" text-anchor="middle" fill="url(#gold)" stroke="#5E050C" stroke-width="1.5">{c}</text>' for i, c in enumerate(chars))
    return f"""<g filter="url(#sh)">
<rect x="{x - 8}" y="{y}" width="{w + 16}" height="18" rx="6" fill="url(#goldH)" stroke="#7A3E00" stroke-width="2"/>
<rect x="{x}" y="{y + 14}" width="{w}" height="{h}" fill="url(#red)" stroke="#F7C531" stroke-width="4"/>
<rect x="{x + 8}" y="{y + 24}" width="{w - 16}" height="{h - 20}" fill="none" stroke="#F7C531" stroke-width="1.5"/>{t}
<rect x="{x - 8}" y="{y + h + 10}" width="{w + 16}" height="18" rx="6" fill="url(#goldH)" stroke="#7A3E00" stroke-width="2"/></g>"""


def lixi(cx, cy, w, h, rot=0, part='whole'):
    """part: whole | back (inside of the open pocket) | front (the pocket the product sits in)."""
    x, y = -w / 2, -h / 2
    seal = (f'<circle cx="0" cy="{y + h * 0.42}" r="{w * 0.17}" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>'
            f'<text x="0" y="{y + h * 0.42 + w * 0.06}" font-size="{w * 0.15:.0f}" text-anchor="middle" fill="#A50E1A">LỘC</text>')
    deco = f'<rect x="{x + 10}" y="{y + 10}" width="{w - 20}" height="{h - 20}" rx="10" fill="none" stroke="#F7C531" stroke-width="2.5" stroke-dasharray="10 6"/>'
    if part == 'back':
        body = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#7E0A12" stroke="#F7C531" stroke-width="5"/>'
                f'<path d="M{x} {y} L0 {y - h * 0.32} L{-x} {y} Z" fill="url(#red)" stroke="#F7C531" stroke-width="5"/>')
    elif part == 'front':
        py = y + h * 0.28
        body = (f'<path d="M{x} {py} L0 {py + h * 0.24} L{-x} {py} L{-x} {y + h - 16} Q{-x} {y + h} {-x - 16} {y + h} L{x + 16} {y + h} Q{x} {y + h} {x} {y + h - 16} Z" '
                f'fill="url(#red)" stroke="#F7C531" stroke-width="5"/>'
                f'<circle cx="0" cy="{py + h * 0.42}" r="{w * 0.17}" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>'
                f'<text x="0" y="{py + h * 0.42 + w * 0.06}" font-size="{w * 0.15:.0f}" text-anchor="middle" fill="#A50E1A">LỘC</text>'
                f'<path d="M{x + 20} {y + h - 30} Q0 {y + h - 50} {-x - 20} {y + h - 30}" fill="none" stroke="#F7C531" stroke-width="3"/>')
    else:
        body = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="url(#red)" stroke="#F7C531" stroke-width="4"/>{deco}'
                f'<path d="M{x} {y + h * 0.18} Q0 {y + h * 0.5} {-x} {y + h * 0.18}" fill="none" stroke="#F7C531" stroke-width="4"/>{seal}')
    return f'<g transform="translate({cx},{cy}) rotate({rot})" filter="url(#sh)">{body}</g>'


def banh_chung(cx, cy, s, rot=0):
    return f"""<g transform="translate({cx},{cy}) rotate({rot})" filter="url(#sh)">
<path d="M{-s / 2} {-s / 2 + 18} L{-s / 2 + 22} {-s / 2} L{s / 2 + 22} {-s / 2} L{s / 2} {-s / 2 + 18} Z" fill="#8BCB5A" stroke="#1F5E25" stroke-width="3"/>
<path d="M{s / 2} {-s / 2 + 18} L{s / 2 + 22} {-s / 2} L{s / 2 + 22} {s / 2 - 18} L{s / 2} {s / 2} Z" fill="#2F7D32" stroke="#1F5E25" stroke-width="3"/>
<rect x="{-s / 2}" y="{-s / 2 + 18}" width="{s}" height="{s - 18}" fill="url(#bc)" stroke="#1F5E25" stroke-width="3"/>
<path d="M{-s / 2 + 8} {-s / 2 + 30} L{s / 2 - 8} {-s / 2 + 30}" stroke="#A7D982" stroke-width="2" opacity=".7"/>
<g stroke="#F5E6C4" stroke-width="5"><line x1="{-s / 6}" y1="{-s / 2 + 18}" x2="{-s / 6}" y2="{s / 2}"/><line x1="{s / 6}" y1="{-s / 2 + 18}" x2="{s / 6}" y2="{s / 2}"/>
<line x1="{-s / 2}" y1="{-s / 12 + 9}" x2="{s / 2}" y2="{-s / 12 + 9}"/><line x1="{-s / 2}" y1="{s / 4 + 4}" x2="{s / 2}" y2="{s / 4 + 4}"/></g></g>"""


def ingot(cx, cy, s, rot=0):
    return (f'<g transform="translate({cx},{cy}) rotate({rot}) scale({s / 100})" filter="url(#shs)">'
            '<path d="M-50 0 Q-60 -26 -34 -22 Q-20 -46 0 -44 Q20 -46 34 -22 Q60 -26 50 0 Q30 22 0 22 Q-30 22 -50 0 Z" fill="url(#gold)" stroke="#7A3E00" stroke-width="3"/>'
            '<ellipse cx="0" cy="-22" rx="22" ry="14" fill="#FFE680" stroke="#7A3E00" stroke-width="2.5"/></g>')


def coin(cx, cy, r, rot=0):
    return (f'<g transform="translate({cx},{cy}) rotate({rot})" filter="url(#shs)"><circle r="{r}" fill="url(#gold)" stroke="#7A3E00" stroke-width="2.5"/>'
            f'<circle r="{r * 0.78}" fill="none" stroke="#FFF4B8" stroke-width="1.6"/><rect x="{-r * 0.26}" y="{-r * 0.26}" width="{r * 0.52}" height="{r * 0.52}" fill="#7A3E00"/></g>')


def greeting(cx, cy, text):
    return f"""<g filter="url(#sh)">
<path d="M{cx - 330} {cy - 34} L{cx + 330} {cy - 34} L{cx + 300} {cy} L{cx + 330} {cy + 34} L{cx - 330} {cy + 34} L{cx - 300} {cy} Z" fill="url(#red)" stroke="#F7C531" stroke-width="4"/>
<text x="{cx}" y="{cy + 14}" font-size="40" text-anchor="middle" fill="url(#gold)" stroke="#5E050C" stroke-width="1.2" letter-spacing="2">{text}</text></g>"""


def layers(seed=7):
    rng = random.Random(seed)
    back = []
    # couplets at both edges, behind the scene
    back.append(couplet(14, 720, 130, 820, 'AN KHANG THỊNH VƯỢNG'))
    back.append(couplet(936, 720, 130, 820, 'VẠN SỰ NHƯ Ý'))
    # mai branch sweeping in from the top-left, đào from the top-right
    back.append(branch([(-30, 690), (110, 740), (240, 760), (380, 800)], 22, rng, 'mai', 1.3, (24, 38)))
    back.append(branch([(110, 740), (170, 840)], 12, rng, 'mai', 1.2, (22, 32)))
    back.append(branch([(1110, 690), (980, 730), (870, 760)], 20, rng, 'dao', 1.3, (22, 34)))
    lanterns = lantern(110, 160, 180) + lantern(970, 160, 180)
    front = []
    props = [banh_chung(950, 1560, 120, -6), ingot(610, 1600, 110, -8), coin(560, 1545, 24, 20), coin(690, 1590, 20, -14),
             lixi(150, 1600, 96, 140, -16), lixi(235, 1630, 84, 122, 10)]
    petals = []
    for _ in range(14):
        x, y = rng.uniform(40, 1040), rng.uniform(700, 1720)
        if 140 < x < 980 and 880 < y < 1480:
            continue
        petals.append(blossom(x, y, rng.uniform(13, 20), 'mai' if rng.random() < 0.6 else 'dao', rot=rng.uniform(0, 72)))
    return {
        'back': page(''.join(back)),
        'top': page(lanterns + greeting(540, 246, 'CHÚC MỪNG NĂM MỚI')),
        'props': page(''.join(props)),
        'front': page(''.join(front) + f'<g filter="url(#shs)" opacity=".95">{"".join(petals)}</g>'),
        'pocket-back': page(lixi(540, 960, 470, 600, 0, 'back')),
        'pocket-front': page(lixi(540, 960, 470, 600, 0, 'front')),
    }


def render(out_dir=OUT, seed=7):
    from playwright.sync_api import Error, sync_playwright
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        exe = os.getenv('PAPERCRAFT_CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)
        try:
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch(channel='chrome')
        except Error:
            b = pw.chromium.launch()
        pg = b.new_page(viewport={'width': 1080, 'height': 1920})
        for name, html in layers(seed).items():
            path = out_dir / f'{name}.svg.html'
            path.write_text(html, encoding='utf-8')
            pg.goto(path.resolve().as_uri())
            pg.wait_for_timeout(200)
            pg.screenshot(path=str(out_dir / f'{name}.png'), omit_background=True)
            print(out_dir / f'{name}.png')
        b.close()


if __name__ == '__main__':
    render(sys.argv[1] if len(sys.argv) > 1 else OUT)
