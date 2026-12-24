#!/usr/bin/env python3
"""Fast parallel renderer for a paper film.

- Splits the film on shot boundaries across N parallel browser workers.
- Renders natively at 1080x1920 when Chrome has a hardware GPU (Windows, macOS, NVIDIA on Linux);
  on a CPU-only Linux box it renders 720x1280 with SwiftShader and upscales with lanczos.
- With --subtitles, burns the one-line pill captions in the same encode, so the picture is compressed only once.
- The audio track is lossless ALAC: sfx.py and music.py mix on top of it and music.py encodes AAC once at the end.

  python papercraft/scripts/fast.py papercraft/films/<ten> projects/papercraft/<ten>/voice.wav film.mp4 \
      [--subtitles projects/papercraft/<ten>/timeline.json] [--no-paper-audio] [--require-world] [--jobs 4] [--size auto] [--fps 30]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

from render_env import has_gpu, render_env

GPU = has_gpu()

ap = argparse.ArgumentParser()
ap.add_argument('film_dir')
ap.add_argument('voice')
ap.add_argument('out')
ap.add_argument('--jobs', type=int, default=min(3 if GPU else 4, os.cpu_count() or 2))
ap.add_argument('--size', default='auto', help='auto = 1080x1920 with a GPU, 720x1280 on CPU')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--subtitles', metavar='TIMELINE', help='burn pill subtitles from this timeline.json in the same encode')
ap.add_argument('--subtitle-args', default='', help='extra arguments for subtitles.py, e.g. "--y 0.74"')
ap.add_argument('--no-paper-audio', action='store_true', help='disable procedural PaperSound flap foley')
ap.add_argument('--require-world', action='store_true', help='validate the open-world configuration before rendering')
a = ap.parse_args()

render_size = ('1080x1920' if GPU else '720x1280') if a.size == 'auto' else a.size

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)  # papercraft/
film_dir = os.path.abspath(a.film_dir)
page = os.path.relpath(os.path.join(film_dir, 'index.html'), root).replace('\\', '/')
film_path = os.path.join(film_dir, 'film.json')
if a.require_world:
    check = [sys.executable, os.path.join(here, 'validate_film.py'), film_path, '--require-world']
    if a.subtitles:
        check += ['--timeline', a.subtitles]
    if subprocess.run(check).returncode:
        sys.exit(1)
with open(film_path, encoding='utf-8-sig') as source:
    F = json.load(source)
total = max(s['end'] for s in F['shots'])

# Cut segments on shot boundaries near the even split so a cut hides any seam
n = max(1, a.jobs)
cuts = [0.0]
bounds = sorted({round(s['start'], 3) for s in F['shots']} - {0.0})
for k in range(1, n):
    want = total * k / n
    c = min(bounds, key=lambda b: abs(b - want)) if bounds else want
    if c > cuts[-1] + 1.0:
        cuts.append(c)
cuts.append(total)
fr = [round(c * a.fps) for c in cuts]


def has_audio_stream(mp4_path):
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', mp4_path],
        capture_output=True, text=True,
    )
    return bool(r.stdout.strip())


tmp = tempfile.mkdtemp(prefix='fast-')
try:
    env = render_env()
    t0 = time.time()
    procs = []
    for i in range(len(fr) - 1):
        start, sec = fr[i] / a.fps, (fr[i + 1] - fr[i]) / a.fps
        cmd = [
            sys.executable, '-I', os.path.join(here, 'capture.py'), root,
            '--page', page, '--out', os.path.join(tmp, f's{i}'),
            '--size', render_size, f'seg:timeline={sec:.4f},{a.fps},{start:.4f}',
        ]
        if not a.no_paper_audio:
            cmd.append('--audio')
        log = open(os.path.join(tmp, f's{i}.log'), 'w', encoding='utf-8')
        procs.append((subprocess.Popen(cmd, env=env, stdout=log, stderr=subprocess.STDOUT), log))

    print(f'fast: {len(procs)} segments at {render_size} {a.fps} fps (GPU={GPU}), cuts {cuts}', flush=True)
    failed = None
    for i, (p, log) in enumerate(procs):
        if p.wait() and failed is None:
            failed = i
        log.close()
    if failed is not None:
        tail = open(os.path.join(tmp, f's{failed}.log'), encoding='utf-8', errors='replace').read()[-1200:]
        sys.exit(f'fast: segment {failed} failed:\n{tail}')
    print(f'fast: segments rendered in {time.time() - t0:.1f} s', flush=True)

    seg_paths = [os.path.join(tmp, f's{i}', 'seg.mp4') for i in range(len(procs))]
    paper_audio = (not a.no_paper_audio) and all(has_audio_stream(sp) for sp in seg_paths)
    with open(os.path.join(tmp, 'list.txt'), 'w', encoding='utf-8') as f:
        for sp in seg_paths:
            f.write("file '{}'\n".format(sp.replace('\\', '/')))

    vf = ['fps=30', 'format=yuv420p'] if render_size == '1080x1920' else ['scale=1080:1920:flags=lanczos', 'fps=30', 'format=yuv420p']
    if a.subtitles:
        # Run ffmpeg inside the temp folder with relative names: a Windows drive colon breaks the ass filter.
        subprocess.run([
            sys.executable, '-X', 'utf8', os.path.join(here, 'subtitles.py'), os.path.abspath(a.subtitles),
            os.path.join(tmp, 'sub.ass'), *a.subtitle_args.split(),
        ], check=True, stdout=subprocess.DEVNULL)
        shutil.copytree(os.path.join(root, 'kit', 'fonts'), os.path.join(tmp, 'fonts'))
        vf.append('ass=sub.ass:fontsdir=fonts')

    inputs = ['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-i', os.path.abspath(a.voice)]
    if paper_audio:
        # Subtle procedural paper-flap foley (+4 dB over the quiet kit baseline) under the voice
        af = ('[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=4dB[pa];'
              '[1:a]aformat=sample_rates=48000:channel_layouts=stereo[va];'
              '[va][pa]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:latency=1[aout]')
        audio = ['-filter_complex', af, '-map', '0:v', '-map', '[aout]']
    else:
        audio = ['-map', '0:v', '-map', '1:a', '-af', 'aformat=sample_rates=48000:channel_layouts=stereo']

    out = os.path.abspath(a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run([
        'ffmpeg', '-y', '-v', 'error', *inputs, *audio, '-vf', ','.join(vf),
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-profile:v', 'high',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
        '-c:a', 'alac', '-t', f'{total:.3f}', '-movflags', '+faststart', out,
    ], check=True, cwd=tmp)
    print(f'fast: {a.out} (paper_foley={paper_audio}, subtitles={bool(a.subtitles)}) in {time.time() - t0:.1f} s total')
finally:
    shutil.rmtree(tmp, ignore_errors=True)
