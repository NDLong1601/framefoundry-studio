"""Last audio step: lay a background-music bed under a finished paper film, then normalize loudness for TikTok.

- The music loops with a crossfade to the film's length, sits at --db (default -11 dB, the tracks are mastered
  loud at about -10 LUFS), ducks further while the voice speaks (sidechain) and fades in and out.
- The whole mix is normalized in two passes to --lufs (default -14 LUFS integrated, -1.5 dBTP), so every video in a
  batch plays at the same level as the rest of the feed.
- This is the only step that encodes AAC. Earlier steps keep the audio lossless (ALAC).

    python papercraft/scripts/music.py video-giay.mp4 out.mp4 [--music papercraft/kit/music/energetic.mp3] [--db -11]
        [--xfade 1.5] [--lufs -14] [--no-music]
Run it last (after fast.py --subtitles and sfx.py): the voice in the film's audio keys the ducking."""
import argparse
import json
import math
import os
import re
import subprocess

KIT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'kit')

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('out')
ap.add_argument('--music', default=os.path.join(KIT, 'music', 'energetic.mp3'))
ap.add_argument('--db', type=float, default=-11.0, help='music gain in dB')
ap.add_argument('--xfade', type=float, default=1.5, help='crossfade at each loop seam, seconds')
ap.add_argument('--lufs', type=float, default=-14.0, help='integrated loudness target')
ap.add_argument('--true-peak', type=float, default=-1.5)
ap.add_argument('--no-music', action='store_true', help='only normalize loudness')
a = ap.parse_args()


def duration(path):
    probe = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', path],
        capture_output=True, text=True, check=True,
    )
    return float(json.loads(probe.stdout)['format']['duration'])


V = duration(a.video)
graph, inputs = [], ['-i', a.video]
if a.no_music:
    graph.append('[0:a]aformat=sample_rates=48000:channel_layouts=stereo[mix]')
    n, M = 0, 0.0
else:
    M = duration(a.music)
    n = max(1, math.ceil((V + a.xfade) / max(0.1, M - a.xfade)))  # copies needed to cover the film, seams overlapping
    inputs += sum((['-i', a.music] for _ in range(n)), [])
    last = '[1:a]'
    for i in range(1, n):
        graph.append(f'{last}[{i + 1}:a]acrossfade=d={a.xfade}:c1=tri:c2=tri[x{i}]')
        last = f'[x{i}]'
    graph.append(f'{last}atrim=0:{V:.3f},asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,'
                 f'volume={a.db}dB,afade=t=in:d=0.4,afade=t=out:st={max(0, V - 1.2):.3f}:d=1.2[m]')
    graph.append('[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit[v][key]')
    graph.append('[m][key]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[md]')
    graph.append('[v][md]amix=inputs=2:normalize=0:duration=first[mix]')

target = f'I={a.lufs}:TP={a.true_peak}:LRA=11'
measure = subprocess.run(
    ['ffmpeg', '-hide_banner', '-nostats', '-y', *inputs, '-filter_complex',
     ';'.join(graph + [f'[mix]loudnorm={target}:print_format=json[a]']), '-map', '[a]', '-f', 'null', '-'],
    capture_output=True, text=True, check=True,
)
m = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', measure.stderr)[-1])
second = (f'loudnorm={target}:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}'
          f':measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true,aresample=48000')
subprocess.run(
    ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(graph + [f'[mix]{second}[a]']),
     '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', a.out],
    check=True,
)
music = 'no music' if a.no_music else f'{os.path.basename(a.music)} x{n} at {a.db} dB, ducked under the voice'
print(f'music: {music}; loudness {float(m["input_i"]):.1f} -> {a.lufs} LUFS -> {a.out}')
