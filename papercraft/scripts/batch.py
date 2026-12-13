#!/usr/bin/env python3
"""A batch of paper videos for one product: one product image + several voice files -> one video per voice.

Input folder (e.g. C:\\Users\\PC\\Downloads\\<ngay>\\<san-pham>\\): 1 product image (.png/.webp/.jpg) and N voices
(.wav/.mp3/.m4a, any names). Each voice becomes item <ten>-01, <ten>-02 ... in the order of its file name.

  # 1. prepare every item: voice -> projects/<ten>-NN/voice.wav + timeline.json, film folder with index.html
  python papercraft/scripts/batch.py prep <thu-muc-dau-vao> --name <ten>
  # 2. render each item with a film.json into projects/<ten>-NN>/outputs/
  python papercraft/scripts/batch.py render <thu-muc-dau-vao> --name <ten> [--fast] [--fps 30] [--theme auto] [--srt]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from tempfile import mkdtemp

from delivery_paths import PROJECTS_ROOT

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PC = os.path.join(REPO, 'papercraft')
AUDIO = ('.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac')
if not shutil.which('nvidia-smi'):
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
    os.environ.setdefault('PAPERCRAFT_SWIFTSHADER', '1')
IMAGE = ('.png', '.webp', '.jpg', '.jpeg')


def items(src, name):
    voices = sorted(f for f in os.listdir(src) if f.lower().endswith(AUDIO))
    if not voices:
        sys.exit(f'batch: no voice file in {src}')
    return [(f'{name}-{i:02d}', os.path.join(src, v), os.path.splitext(v)[0]) for i, v in enumerate(voices, 1)]


def product(src):
    imgs = sorted(f for f in os.listdir(src) if f.lower().endswith(IMAGE))
    if not imgs:
        sys.exit(f'batch: no product image in {src}')
    return os.path.join(src, imgs[0])


def run(cmd, log, *, show_output=False):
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


def prep(a):
    img = product(a.src)
    for key, voice, stem in items(a.src, a.name):
        pj = PROJECTS_ROOT / key
        os.makedirs(pj, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ac', '1', '-ar', '16000', os.path.join(pj, 'voice.wav')], check=True)
        shutil.copy(img, os.path.join(pj, 'product' + os.path.splitext(img)[1].lower()))
        fd = os.path.join(PC, 'films', key)
        os.makedirs(fd, exist_ok=True)
        html = open(os.path.join(PC, 'films', 'awsooyor', 'index.html'), encoding='utf-8').read().replace('awsooyor', key)
        open(os.path.join(fd, 'index.html'), 'w', encoding='utf-8').write(html)
        if not os.path.exists(os.path.join(pj, 'timeline.json')):
            subprocess.run([sys.executable, os.path.join(REPO, 'pipeline', 'transcribe.py'), pj], check=True, cwd=REPO)
        T = json.load(open(os.path.join(pj, 'timeline.json'), encoding='utf-8'))
        dur = T.get('duration') or (T['words'][-1]['e'] if T.get('words') else 0)
        print(f'{key}: {stem} ({dur:.1f} s) -> projects/{key}/timeline.json, papercraft/films/{key}/ (film.json: {"có" if os.path.exists(os.path.join(fd, "film.json")) else "chưa có"})')


def render(a):
    out_root = Path(a.out).resolve() if a.out else None
    its = items(a.src, a.name)
    cut = next((p for k, _, _ in its for p in [os.path.join(PC, 'films', k, 'product-cut.png')] if os.path.exists(p)), None)
    done, t_all = 0, time.time()
    for key, _, stem in its:
        fd, pj = os.path.join(PC, 'films', key), PROJECTS_ROOT / key
        dst = out_root / stem if out_root else None
        if dst and (dst / 'video-giay.mp4').is_file():
            print(f'{key}: đã có, bỏ qua')
            continue
        film_json = os.path.join(fd, 'film.json')
        if not os.path.exists(film_json):
            print(f'{key}: chưa có film.json, bỏ qua')
            continue
        if cut and not os.path.exists(os.path.join(fd, 'product-cut.png')):
            shutil.copy(cut, os.path.join(fd, 'product-cut.png'))
        renders = Path(fd) / 'frames'
        renders.mkdir(exist_ok=True)
        tmp = mkdtemp(prefix='render-', dir=renders)
        film, wav, tl = os.path.join(tmp, 'film.mp4'), os.path.join(pj, 'voice.wav'), os.path.join(pj, 'timeline.json')
        t0 = time.time()
        log_path = out_root / 'batch-log.txt' if out_root else pj / 'batch.log'
        log_path.parent.mkdir(parents=True, exist_ok=True)
        print(f'{key}: render ...', flush=True)
        try:
            with log_path.open('a', encoding='utf-8') as log:
                run([sys.executable, os.path.join(HERE, 'validate_film.py'), film_json], log)
                if a.fast:
                    run([sys.executable, os.path.join(HERE, 'fast.py'), fd, wav, film, '--fps', str(a.fps)], log)
                else:
                    dur = json.load(open(film_json, encoding='utf-8'))['duration']
                    env_cmd = [
                        sys.executable, '-I', os.path.join(HERE, 'capture.py'), PC,
                        '--page', f'films/{key}/index.html', '--out', tmp,
                        '--size', 'reel', f'film:timeline={dur},30', '--audio', '--music-wav', wav,
                    ]
                    run(env_cmd, log)
                ass = os.path.join(tmp, 'sub.ass')
                run([sys.executable, os.path.join(HERE, 'subtitles.py'), tl, ass, '--film', film_json], log)
                # Use relative forward-slash paths inside FFmpeg ass filter so Windows drive colons (C:\) never break parsing
                rel_ass = os.path.relpath(ass, REPO).replace('\\', '/')
                rel_fonts = os.path.relpath(os.path.join(PC, 'kit', 'fonts'), REPO).replace('\\', '/')
                run([
                    'ffmpeg', '-v', 'error', '-y', '-i', film,
                    '-vf', f'ass={rel_ass}:fontsdir={rel_fonts}',
                    '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                    os.path.join(tmp, 'co-phu-de.mp4'),
                ], log)
                run([sys.executable, os.path.join(HERE, 'sfx.py'), film_json, os.path.join(tmp, 'co-phu-de.mp4'), os.path.join(tmp, 'sfx.mp4')], log)
                run([sys.executable, os.path.join(HERE, 'music.py'), os.path.join(tmp, 'sfx.mp4'), os.path.join(tmp, 'nhac.mp4')], log)
                cmd = [sys.executable, '-X', 'utf8', os.path.join(HERE, 'deliver.py'), film_json, os.path.join(tmp, 'nhac.mp4'), tl]
                if dst:
                    cmd.append(str(dst))
                cmd.append('--clean-render')
                if a.theme:
                    cmd += ['--theme', a.theme]
                if a.srt:
                    cmd.append('--srt')
                if a.date:
                    cmd += ['--date', a.date]
                run(cmd, log, show_output=True)
        except RuntimeError as e:
            print(f'{key}: LỖI {e} (xem {log_path})')
            continue
        done += 1
        print(f'{key}: xong {time.time() - t0:.0f} s', flush=True)
    print(f'batch: {done} video trong {(time.time() - t_all) / 60:.1f} phút -> {out_root or PROJECTS_ROOT}')


ap = argparse.ArgumentParser()
ap.add_argument('step', choices=['prep', 'render'])
ap.add_argument('src')
ap.add_argument('--name', required=True)
ap.add_argument('--out')
ap.add_argument('--fast', action='store_true')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--theme')
ap.add_argument('--srt', action='store_true', help='deliver plain-text subtitles instead of a cover')
ap.add_argument('--date')
a = ap.parse_args()
prep(a) if a.step == 'prep' else render(a)
