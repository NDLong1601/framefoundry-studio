"""Report held poses and repeated actions on the film clock."""
from collections import defaultdict
from math import dist

from scene_samples import FPS, cli


def moved(a, b):
    # Quaternion q and -q describe the same orientation.
    for i in (3, 7, 11, 18, 28):
        q, r = a[i:i+4], b[i:i+4]
        if min(dist(q, r), dist(q, [-v for v in r])) > .09:
            return True
    return any(dist(a[i:i+3], b[i:i+3]) > .12 for i in (0, 15, 22, 25, 32))


def audit(film, frames):
    issues = []
    tracks = defaultdict(list)
    # Brief facial responses (notice, doubleTake...) can play without moving a limb.
    responses = defaultdict(list)
    for a in film.get('acts', []):
        if a.get('reaction'):
            responses[a['id']].append((a['t'], a['t']+a.get('dur', .28)))
    for frame in frames:
        for actor, info in frame['subjects'].items():
            responding = any(lo <= frame['t'] < hi for lo, hi in responses[actor])
            if 'pose' in info and info['visible'] > 0 and not responding:
                tracks[frame['k'], actor].append((frame['t'], info['pose']))
    for (k, actor), samples in tracks.items():
        shot = film['shots'][k]
        start, base = samples[0]
        last = start
        for t, pose in samples[1:] + [(shot['end'] + 1, None)]:
            if t-last > 1.1/FPS or moved(base, pose):
                end = min(shot['end'], last+1/FPS)
                if end-start >= 1.8-1e-6:
                    issues.append(f'motion {start:.2f}–{end:.2f}s {shot["id"]} {actor}: giữ nguyên tư thế, thêm phản ứng hoặc cắt cảnh')
                start, base = t, pose
            last = t
    repeats = {}
    for act in sorted(film.get('acts', []), key=lambda a: a['t']):
        actor, t = act['id'], act['t']
        label = act.get('gesture') or act.get('pose')
        if not label:
            continue
        signature = [act.get(key) for key in ('gesture', 'pose', 'handL', 'handR', 'gripL', 'gripR', 'posture')]
        old, last, count = repeats.get(actor, (None, -10, 0))
        count = count+1 if old == signature and t-last <= 4 else 1
        if count == 3:
            issues.append(f'motion {t:.2f}s {actor}: lặp {label} ba lần liên tiếp')
        repeats[actor] = signature, t, count
    return issues


if __name__ == '__main__':
    raise SystemExit(cli(audit))
