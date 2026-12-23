#!/usr/bin/env python3
"""A batch of paper videos for one product: one product image + several voice files -> one video per voice.

Input: one voice file or a folder of N voices (.wav/.mp3/.m4a, any names), and a product image (.png/.webp/.jpg) given
with --image or found next to the voices. Voices are taken in file-name order and become projects <ten>-NN, numbered
from --start (default 1). A single voice is a batch of one.

  # 1. prepare: voice -> projects/papercraft/<ten>-NN/voice.wav (original quality) + timeline.json + source.json +
  #    product.png,
  #    papercraft/films/<ten>-NN/index.html + product-cut.png (background removed with rembg when needed)
  python papercraft/scripts/batch.py prep <voice-hoac-thu-muc> --name <ten> [--image <anh>] [--start 1] \
      [--cover tet] [--cover-title "DẪN|NHẤN"] [--cover-sub "Tên sản phẩm"]
  # 2. write papercraft/films/<ten>-NN/story.json, compile film.json with story.py (see SKILL.md), then render all:
  python papercraft/scripts/batch.py render <voice-hoac-thu-muc> --name <ten> [--start 1] [--full] [--jobs N] [--cover auto] [--srt]

The cover type given at prep is kept in project.json and used by render. Pass --cover to render to override it.
Every finished video becomes a new version: output/papercraft/<ten>-NN/vNNN/video.mp4 + cover.jpg.

Render follows the same 7.0 chain as a single film: validate_film.py --require-world --timeline, fast.py with
--no-paper-audio and burned pill subtitles, sfx.py (natural foley), music.py (music bed + -14 LUFS), deliver.py.

Each project remembers the voice it was made from (source.json: file name, size, SHA-256).
prep and render stop when the input folder no longer matches, for example after a voice was added in the middle,
so a video can never be rendered with another voice's timeline or film.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory, mkdtemp

from PIL import Image

from delivery_paths import PAPER, job_dir

HERE = Path(__file__).resolve().parent
PC = HERE.parent
REPO = PC.parent
sys.path.insert(0, str(REPO))
AUDIO = ('.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac')
IMAGE = ('.png', '.webp', '.jpg', '.jpeg')


def items(src, name, start):
    src = Path(src)
    if src.is_file():
        voices = [src] if src.suffix.lower() in AUDIO else []
    else:
        voices = sorted(f for f in src.iterdir() if f.suffix.lower() in AUDIO)
    if not voices:
        sys.exit(f'batch: no voice file in {src}')
    return [(f'{name}-{i:02d}', v) for i, v in enumerate(voices, start)]


def product(src, image=None):
    where = Path(image) if image else (Path(src).parent if Path(src).is_file() else Path(src))
    if where.is_file():
        return where
    imgs = sorted(f for f in where.iterdir() if f.is_file() and f.suffix.lower() in IMAGE) if where.is_dir() else []
    if not imgs:
        sys.exit(f'batch: no product image in {where} (pass --image)')
    from prepare_product import has_transparency

    for candidate in imgs:
        try:
            with Image.open(candidate) as im:
                if has_transparency(im):
                    return candidate
        except OSError:
            continue
    return imgs[0]


def cutout(image, fd):
    """Prepare the film's transparent product image without resizing."""
    target = fd / 'product-cut.png'
    if target.exists():
        return
    from prepare_product import prepare_video_cutout

    try:
        with TemporaryDirectory(dir=fd) as tmp:
            staged = Path(tmp) / target.name
            prepare_video_cutout(image, staged)
            staged.replace(target)
    except ImportError as e:
        sys.exit(f'{fd.name}: cannot remove the background ({e}); install rembg or pass a transparent PNG')
    except ValueError as e:
        sys.exit(f'{fd.name}: {e}')


def fingerprint(voice):
    digest = hashlib.sha256()
    with open(voice, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            digest.update(block)
    return {'voice': voice.name, 'bytes': voice.stat().st_size, 'sha256': digest.hexdigest()}


def seconds(path):
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                           capture_output=True, text=True, check=True)
    return float(probe.stdout)


def check_source(project, voice):
    """Return why this project does not belong to the voice, or None when it matches."""
    record = project / 'source.json'
    timeline = project / 'timeline.json'
    if not record.is_file():
        if not timeline.exists():
            return None
        # Made before source.json existed: accept it only when the voice length matches the timeline.
        expected = float(json.loads(timeline.read_text(encoding='utf-8-sig')).get('duration', 0))
        if abs(seconds(voice) - expected) > 0.3:
            return f'timeline lasts {expected:.2f} s but {voice.name} lasts {seconds(voice):.2f} s'
        return None
    stored = json.loads(record.read_text(encoding='utf-8'))
    current = fingerprint(voice)
    if stored.get('sha256') != current['sha256']:
        return f'was made from {stored.get("voice")}, the folder now gives {voice.name}'
    return None


def run(cmd, log, *, show_output=False):
    cmd = [str(c) for c in cmd]
    log.write('$ ' + ' '.join(cmd) + '\n')
    log.flush()
    result = subprocess.run(
        cmd, stdout=subprocess.PIPE if show_output else log, stderr=subprocess.STDOUT,
        cwd=REPO, encoding='utf-8', errors='replace',
    )
    if show_output:
        log.write(result.stdout)
    if result.returncode:
        raise RuntimeError(f'failed ({result.returncode}): {" ".join(cmd[:3])}')
    if show_output:
        print(result.stdout.strip(), flush=True)


def remember(project, key, a):
    """Register the project for Studio and keep the cover asked for."""
    from core import workspace as ws

    cover = covers.request(a.theme, a.cover_title, a.cover_sub)
    record = project / 'project.json'
    if record.is_file():
        info = ws.read(record)
    elif project.parent.name == PAPER:
        ws.record('papercraft', key, product=a.name, take=key.removeprefix(a.name + '-'))
        info = ws.read(record)
    else:
        info = {'skill': 'papercraft', 'name': key}
    if cover:
        info['cover'] = {**info.get('cover', {}), **cover}
        ws.write(record, info)


def prep(a):
    sys.path.insert(0, str(REPO / 'pipeline'))
    img = product(a.src, a.image)
    plan = items(a.src, a.name, a.start)
    clashes = [(key, why) for key, voice in plan if (why := check_source(job_dir(key), voice))]
    if clashes:
        for key, why in clashes:
            print(f'{key}: {why}', file=sys.stderr)
        sys.exit('batch: the voices no longer match these projects. Use another --name or --start, '
                 'or move the old projects away first.')
    for key, voice in plan:
        pj = job_dir(key)
        pj.mkdir(parents=True, exist_ok=True)
        remember(pj, key, a)
        # Keep the original sample rate and channels; transcribe.py makes its own 16 kHz copy for recognition.
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-map', '0:a:0', '-c:a', 'pcm_s16le',
                        pj / 'voice.wav'], check=True)
        with Image.open(img) as im:
            im.convert('RGBA').save(pj / 'product.png')
        (pj / 'source.json').write_text(json.dumps(fingerprint(voice), ensure_ascii=False, indent=1), encoding='utf-8')
        fd = PC / 'films' / key
        fd.mkdir(parents=True, exist_ok=True)
        shutil.copy(PC / 'kit' / 'film-page.html', fd / 'index.html')
        cutout(img, fd)
        if not (pj / 'timeline.json').exists():
            subprocess.run([sys.executable, REPO / 'pipeline' / 'transcribe.py', pj, '--summary-only'],
                           check=True, cwd=REPO)
        T = json.loads((pj / 'timeline.json').read_text(encoding='utf-8-sig'))
        dur = T.get('duration') or (T['words'][-1]['e'] if T.get('words') else 0)
        has_film = 'có' if (fd / 'film.json').exists() else 'chưa có'
        print(f'{key}: {voice.name} ({dur:.1f} s) -> {pj.relative_to(REPO).as_posix()}/timeline.json, '
              f'papercraft/films/{key}/ (film.json: {has_film})')


def render(a):
    plan = items(a.src, a.name, a.start)
    cut = next((p for key, _ in plan if (p := PC / 'films' / key / 'product-cut.png').exists()), None)
    done, failed, t_all = 0, [], time.time()
    for key, voice in plan:
        fd, pj = PC / 'films' / key, job_dir(key)
        film_json, wav, tl = fd / 'film.json', pj / 'voice.wav', pj / 'timeline.json'
        why = check_source(pj, voice) or (None if tl.exists() else 'no timeline.json, run prep first')
        if why:
            print(f'{key}: LỖI {why}')
            failed.append(key)
            continue
        if not film_json.exists():
            print(f'{key}: chưa có film.json, bỏ qua')
            continue
        if cut and not (fd / 'product-cut.png').exists():
            shutil.copy(cut, fd / 'product-cut.png')
        renders = fd / 'frames'
        renders.mkdir(exist_ok=True)
        tmp = Path(mkdtemp(prefix='render-', dir=renders))
        log_path = pj / 'batch.log'
        t0 = time.time()
        print(f'{key}: render ...', flush=True)
        try:
            with log_path.open('a', encoding='utf-8') as log:
                run([sys.executable, HERE / 'validate_film.py', film_json, '--timeline', tl, '--require-world'], log)
                fast = [sys.executable, HERE / 'fast.py', fd, wav, tmp / 'film.mp4', '--fps', a.fps,
                        '--no-paper-audio', '--subtitles', tl]
                if a.full:
                    fast += ['--size', '1080x1920']
                if a.jobs:
                    fast += ['--jobs', a.jobs]
                run(fast, log)
                run([sys.executable, HERE / 'sfx.py', film_json, tmp / 'film.mp4', tmp / 'sfx.mp4'], log)
                run([sys.executable, HERE / 'music.py', tmp / 'sfx.mp4', tmp / 'video-giay-nhac.mp4'], log)
                cmd = [sys.executable, '-X', 'utf8', HERE / 'deliver.py', film_json, tmp / 'video-giay-nhac.mp4', tl,
                       '--clean-render']
                if a.theme:
                    cmd += ['--theme', a.theme]
                if a.srt:
                    cmd.append('--srt')
                if a.date:
                    cmd += ['--date', a.date]
                run(cmd, log, show_output=True)
        except RuntimeError as e:
            print(f'{key}: LỖI {e} (xem {log_path}, tệp tạm giữ ở {tmp})')
            failed.append(key)
            continue
        done += 1
        print(f'{key}: xong {time.time() - t0:.0f} s', flush=True)
    print(f'batch: {done} video trong {(time.time() - t_all) / 60:.1f} phút -> output/papercraft/')
    if failed:
        sys.exit(f'batch: lỗi ở {", ".join(failed)}')


ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('step', choices=['prep', 'render'])
ap.add_argument('src', help='one voice file or a folder of voices')
ap.add_argument('--image', help='product image file or folder (default: next to the voices)')
ap.add_argument('--name', required=True)
ap.add_argument('--start', type=int, default=1, help='number of the first voice, e.g. 21 to continue after -20')
ap.add_argument('--full', action='store_true', help='render natively at 1080x1920 even without a GPU (slow on CPU)')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--jobs', type=int, help='parallel render segments for fast.py (default: 3 on GPU, 4 on CPU)')
ap.add_argument('--fast', action='store_true', help=argparse.SUPPRESS)  # old flag: render is always fast.py now
ap.add_argument('--cover', '--theme', dest='theme', help='cover type: tet, noel, 8-3, sale-12.12, ... or auto')
ap.add_argument('--cover-title', help='prep only: cover title, LEAD|PUNCH')
ap.add_argument('--cover-sub', help='prep only: product name on the cover')
ap.add_argument('--srt', action='store_true', help='deliver plain-text subtitles instead of a cover')
ap.add_argument('--date')
a = ap.parse_args()
from core import covers  # noqa: E402 - needs the repo on sys.path

try:
    a.theme = a.theme and covers.theme(a.theme)
except ValueError as error:
    ap.error(str(error))
prep(a) if a.step == 'prep' else render(a)
