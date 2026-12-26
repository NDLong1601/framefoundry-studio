"""Sparse, locally generated foley. Only score actions with an on-screen source."""

import math
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

RATE = 48000
# Priority, minimum repeat interval, level below nearby speech (80 ms RMS).
PALETTE = {
    'palm': (5, 4, 12),
    'wood': (3, 4, 15),
    'paper': (3, 4, 16),
    'cloth': (2, 4, 17),
    'wings': (1, 12, 18),
    'ornament': (4, 6, 15),
}


def schedule(film):
    candidates = []

    def add(t, name, source, actor=None, item=None):
        if name not in PALETTE:
            raise ValueError(f'Unknown natural sound {name}')
        shot = next((s for s in film['shots'] if s['start'] <= t < s['end']), None)
        if not shot or shot.get('muteFoley') or shot['end'] - t < 0.12:
            return
        if actor and (actor not in shot.get('cast', props) or props[actor]['at'] != shot['at']):
            return
        if item and item not in shot.get('items', props):
            return
        candidates.append((round(t, 6), name, source, shot['end']))

    props = {p['id']: p for p in film['props']}
    for shot in film['shots']:
        for e in shot.get('background', []):
            if e['kind'] == 'birds':
                add(shot['start'] + e['t'], 'wings', shot['id'])
    for event in film.get('events', []):
        name = event.get('foley')
        item = event.get('item')
        if name and isinstance(item, str) and item in props:
            add(event['t'], name, item, item=item)
    for p in props.values():
        if p['type'] == 'adventBox':
            for door in p['openings']:
                if not door.get('by'):
                    continue
                add(door['t'], 'paper', p['id'], door['by'], p['id'])
                carry = door.get('carry')
                if carry and props[carry['item']]['type'] == 'treeCharm':
                    add(
                        carry['place'],
                        'ornament',
                        carry['item'],
                        carry['to'],
                        carry['item'],
                    )
        if p['type'] == 'present' and 'grasp' in p:
            add(p['grasp']['put'], 'wood', p['id'], p['grasp']['by'], p['id'])
    for e in film.get('exchanges', []):
        if e.get('item') == 'parcel':
            add(e['t'], 'paper', e['id'], e['to'])
    for a in film.get('acts', []):
        pid = a['id']
        if 'foley' in a:
            if a['foley'] is not False:
                add(a['t'] + a.get('dur', 0.28), a['foley'], pid, pid)
        elif props[pid].get('pose') == 'padCheck' and a.get('press') == 1:
            add(a['t'], 'cloth', pid, pid)

    # Preserve a later contact over an earlier incidental noise. Never stack
    # effects, even when multiple actors or objects move on the same frame.
    selected = []
    for hit in sorted(candidates, key=lambda h: (-PALETTE[h[1]][0], h[0])):
        t, name, *_ = hit
        if all(abs(t - u) >= (PALETTE[name][1] if name == other else 1.15) for u, other, *_ in selected):
            selected.append(hit)
    return sorted(selected)


def synth(name, seed):
    """Short, damped resonances and band-limited friction, never a stock notification."""
    rng = np.random.default_rng(seed)
    t = np.arange(round(0.56 * RATE)) / RATE
    freq = np.fft.rfftfreq(t.size, 1 / RATE)

    def texture(low, high):
        band = (1 - np.exp(-((freq / low) ** 2))) * np.exp(-((freq / high) ** 2))
        x = np.fft.irfft(np.fft.rfft(rng.normal(size=t.size)) * band)
        return x / np.std(x)

    def hit(at, attack, decay):
        age = np.maximum(t - at, 0)
        return (1 - np.exp(-age / attack)) * np.exp(-age / decay)

    def body(hz, decay):
        return np.sin(2 * np.pi * hz * rng.uniform(0.97, 1.03) * t) * hit(0, 0.001, decay)

    if name == 'wings':
        x = sum(
            texture(320, 1730 + 180 * i) * hit(at, 0.017, 0.034) * volume
            for i, (at, volume) in enumerate([(0, 1), (0.102, 0.77), (0.171, 0.58), (0.26, 0.34)])
        )
    elif name in ('cloth', 'paper'):
        paper = name == 'paper'
        x = texture(320, 1860 if paper else 1320) * (hit(0, 0.019, 0.048) + 0.52 * hit(0.098, 0.015, 0.039))
        if paper:
            for at in rng.uniform(0, 0.16, 9):
                x += 0.33 * texture(490, 2520) * hit(at, 0.001, 0.005)
            x += 0.28 * texture(115, 520) * hit(0.034, 0.005, 0.04)
    elif name == 'palm':
        x = texture(250, 2650) * (hit(0, 0.001, 0.022) + 0.47 * hit(0.009, 0.002, 0.032))
        x += 0.77 * body(206, 0.035) + 0.4 * body(405, 0.022)
    elif name == 'wood':
        x = 0.54 * texture(190, 990) * hit(0, 0.002, 0.035) + body(151, 0.043) + 0.41 * body(309, 0.034)
    elif name == 'ornament':
        x = texture(320, 1700) * (hit(0, 0.002, 0.016) + 0.37 * hit(0.064, 0.003, 0.02))
        x += 0.44 * body(443, 0.021) + 0.32 * body(793, 0.019) + 0.19 * body(1221, 0.026)
    else:
        raise ValueError(name)
    return x * np.clip((t[-1] - t) / 0.042, 0, 1)


def level(x):
    """Loudest 80 ms, sampled at 10 ms intervals."""
    energy = np.cumsum(np.concatenate(([0.0], np.square(x, dtype=float))))
    width = min(len(x), RATE * 8 // 100)
    return math.sqrt(max(0, np.max((energy[width:] - energy[:-width])[:: RATE // 100]) / width))


def render(hits, reference, gain):
    if not math.isfinite(gain) or gain < 0:
        raise ValueError('gain needs a non-negative finite number')
    stem = np.zeros(len(reference))
    for t, name, source, end in hits:
        i = round(t * RATE)
        n = min(len(stem), round(end * RATE)) - i
        if n < RATE // 10:
            raise ValueError(f'{source} outside audio track')
        x = synth(name, i)[:n]
        fade = RATE // 50
        x[-fade:] *= np.linspace(1, 0, fade)
        voice = level(reference[max(0, i - RATE // 20) : i + RATE // 6])
        # In a pause, keep the sound subtle. Adapt the entire hit together
        # instead of pumping its tail on each syllable.
        target = np.clip(voice, 0.045, 0.22) * 10 ** (-PALETTE[name][2] / 20)
        x *= min(target * (gain / 0.5) / level(x), 0.145 / np.max(np.abs(x)))
        stem[i : i + len(x)] += x
    return stem


def mix(film, video, output, gain):
    hits = schedule(film)
    if not hits or gain == 0:
        shutil.copyfile(video, output)
        return
    ff = ['ffmpeg', '-v', 'error', '-y', '-i', video]
    raw = subprocess.check_output([*ff, '-map', '0:a:0', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'])
    stem = render(hits, np.frombuffer(raw, '<f4'), gain)
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / 'foley.wav'
        with wave.open(str(wav), 'wb') as f:
            f.setparams((1, 2, RATE, 0, 'NONE', 'NONE'))
            f.writeframes(np.round(stem * 32767).astype('<i2').tobytes())
        graph = (
            '[0:a]aformat=sample_rates=48000:channel_layouts=stereo[base];'
            '[1:a]pan=stereo|c0=c0|c1=c0[fx];'
            '[base][fx]amix=inputs=2:normalize=0:duration=first,'
            'alimiter=limit=0.95:level=0:latency=1[aout]'
        )
        subprocess.run(
            [
                *ff,
                '-i',
                wav,
                '-filter_complex',
                graph,
                '-map',
                '0:v:0',
                '-map',
                '[aout]',
                '-c:v',
                'copy',
                '-c:a',
                'alac',
                '-movflags',
                '+faststart',
                output,
            ],
            check=True,
        )
    print(f'{len(hits)} natural sounds -> {output}')
    for t, name, source, _ in hits:
        print(f'  {t:6.2f}s {name} ({source})')
