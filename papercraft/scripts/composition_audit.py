"""Check projected subject size, empty shots and loss of visibility."""
from scene_samples import FPS, cli


def problems(shot, subjects):
    if not subjects and not shot.get('cast') and not shot.get('items'):
        return {'empty': 'khung trống, thiếu nhân vật hoặc vật chính'}
    seen = {name: s for name, s in subjects.items() if s['visible'] > 0}
    if not seen:
        return {'empty': 'không thấy chủ thể, kiểm tra vật che và hướng máy'}
    issues = {}
    if max(s['height'] for s in seen.values()) < .24 and not shot.get('background'):
        issues['small'] = 'chủ thể cao dưới 24% khung, đưa máy gần hơn'
    for name, s in subjects.items():
        if s['visible'] < .35 and (s['hits'] >= 3 or not s['height']):
            issues[name] = f'{name} bị che hoặc ngoài khung trên 65%'
    return issues


def audit(film, frames):
    issues, runs = [], {}
    for frame in frames + [None]:
        active = {}
        if frame:
            k, t = frame['k'], frame['t']
            shot = film['shots'][k]
            if t-shot['start'] >= max(.15, shot.get('reveal', 0) or 0):
                for key, msg in problems(shot, frame['subjects']).items():
                    active[k, key] = msg
        for key in list(runs):
            if key not in active:
                start, end, msg = runs.pop(key)
                label = film['shots'][key[0]]['id']
                if end-start >= .8-1e-6:
                    issues.append(f'composition {start:.2f}–{end:.2f}s {label}: {msg}')
        for key, msg in active.items():
            start = runs[key][0] if key in runs else t
            runs[key] = (start, min(t+1/FPS, shot['end']), msg)
    return issues


if __name__ == '__main__':
    raise SystemExit(cli(audit))
