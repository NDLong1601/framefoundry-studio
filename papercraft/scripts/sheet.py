#!/usr/bin/env python3
"""Contact sheet: the film's key frames in one image, to look at once instead of a dozen stills.

    python -B papercraft/scripts/sheet.py <ten> [--max 9] [--at 3.2,7.5] [--cols 3] [--tile 360x640]

<ten> is a film folder name (papercraft/films/<ten>) or a path to its film.json. Writes
papercraft/films/<ten>/frames/sheet.jpg and prints its path. Each tile is labelled with its time, scene
and why it was picked:

  hook     0.5 s, the opening close-up
  world    early in a reveal, while the house unfolds and the street is alive
  contact  a hand taking a held item (grasp) or a hand-over (exchanges)
  product  the first scene with the product in it (after its reveal, if any)
  cta      0.4 s before the end
  scene    the middle of other scenes, spread over the film

--at adds your own times first (a contact the list misses). The capture log is printed only on failure.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def locate(arg):
    path = Path(arg)
    film = path if path.suffix == '.json' else path / 'film.json' if path.is_dir() else ROOT / 'films' / arg / 'film.json'
    return film.resolve()


def shot_at(film, t):
    return next((s for s in film['shots'] if s['start'] <= t < s['end']), film['shots'][-1])


def pick(film, limit, extra):
    duration = float(film['duration'])
    shots = film['shots']
    products = {p['id'] for p in film['props'] if p.get('type') == 'product'}
    want = [(t, 'chosen') for t in extra]
    want.append((min(0.5, shots[0]['end'] / 2), 'hook'))
    want += [(s['start'] + s['reveal'] * 0.4, 'world') for s in shots if s.get('reveal')]
    for p in film['props']:
        grasp = p.get('grasp')
        if isinstance(grasp, dict) and isinstance(grasp.get('take'), (int, float)):
            want.append((grasp['take'] + 0.35, 'contact'))
    want += [(e['t'], 'contact') for e in film.get('exchanges') or [] if isinstance(e.get('t'), (int, float))]
    showing = [s for s in shots if products & set(s.get('items', []))]
    product = next((s for s in showing if not s.get('reveal')), showing[0] if showing else None)
    if product:
        want.append(((product['start'] + product['end']) / 2, 'product'))
    want.append((max(0.0, duration - 0.4), 'cta'))
    rest = [((s['start'] + s['end']) / 2, 'scene') for s in shots]

    chosen = []
    def add(t, why):
        t = round(min(max(t, 0.0), duration - 0.05), 2)
        if len(chosen) < limit and all(abs(t - c) >= 0.4 for c, _ in chosen):
            chosen.append((t, why))
    for t, why in want:
        add(t, why)
    covered = {shot_at(film, t)['id'] for t, _ in chosen}
    unseen = [r for r in rest if shot_at(film, r[0])['id'] not in covered]
    # spread the remaining slots over the unseen scenes, keeping their order
    room = limit - len(chosen)
    if room > 0 and unseen:
        step = max(1, len(unseen) / room)
        for i in range(min(room, len(unseen))):
            add(*unseen[int(i * step)])
    return sorted(chosen)


def font(size):
    for name in ('arialbd.ttf', 'DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('film')
    ap.add_argument('--max', type=int, default=9)
    ap.add_argument('--at', default='', help='extra times in seconds, comma separated')
    ap.add_argument('--cols', type=int, default=3)
    ap.add_argument('--tile', default='360x640')
    ap.add_argument('--out', default=None, help='default: <film folder>/frames/sheet.jpg')
    a = ap.parse_args()

    film_path = locate(a.film)
    film = json.loads(film_path.read_text(encoding='utf-8-sig'))
    extra = [float(x) for x in a.at.split(',') if x.strip()]
    frames = pick(film, a.max, extra)
    page = film_path.parent.relative_to(ROOT).as_posix() + '/index.html'
    w, h = map(int, a.tile.lower().split('x'))

    with tempfile.TemporaryDirectory(dir=film_path.parent) as tmp:
        out_rel = Path(tmp).relative_to(ROOT).as_posix()
        shots = [f'k{i:02d}:time={t},10' for i, (t, _) in enumerate(frames)]
        env = dict(os.environ, PYTHONUTF8='1')
        proc = subprocess.run([sys.executable, '-I', str(HERE / 'capture.py'), str(ROOT), *shots,
                               '--page', page, '--out', out_rel, '--size', f'{w}x{h}'],
                              cwd=ROOT, env=env, capture_output=True, text=True, encoding='utf-8', errors='replace')
        files = [Path(tmp) / f'k{i:02d}.png' for i in range(len(frames))]
        if proc.returncode or not all(f.exists() for f in files):
            print(proc.stdout[-3000:], proc.stderr[-3000:], sep='\n')
            print('sheet: capture failed')
            return False

        cols = min(a.cols, len(frames))
        rows = -(-len(frames) // cols)
        gap, band = 6, max(26, h // 18)
        sheet = Image.new('RGB', (cols * w + (cols + 1) * gap, rows * (h + band) + (rows + 1) * gap), (24, 24, 28))
        draw = ImageDraw.Draw(sheet)
        label = font(int(band * 0.62))
        for i, ((t, why), file) in enumerate(zip(frames, files)):
            x = gap + (i % cols) * (w + gap)
            y = gap + (i // cols) * (h + band + gap)
            sheet.paste(Image.open(file).convert('RGB').resize((w, h)), (x, y + band))
            text = f'{t:.1f}s {why} · {shot_at(film, t)["id"]}'
            while draw.textlength(text, font=label) > w - 10 and len(text) > 8:
                text = text[:-2] + '…'
            draw.text((x + 6, y + band // 2), text, font=label, fill=(240, 240, 240), anchor='lm')

    out = Path(a.out) if a.out else film_path.parent / 'frames' / 'sheet.jpg'
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, quality=86)
    print(out)
    for t, why in frames:
        print(f'  {t:5.1f} s  {why:8} {shot_at(film, t)["id"]}')
    return True


if __name__ == '__main__':
    raise SystemExit(0 if main() else 1)
