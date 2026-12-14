"""Two optional local studies. Reuse existing timelines, products and soundtrack masters."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json

from camera_demos import mark
from story import compile_story
from story_demo import END, TIMELINE, act, cue, draft
from world_demos import ROOT, write


def photo(pid):
    return {
        'items': [pid],
        'camera': [
            mark(0, 15.6, 10, -0.15, [0, 3, 0.23], frame=(0.5, 0.41)),
            mark(END, 14.3, 7, 0.08, [0, 3, 0.23], frame=(0.5, 0.41)),
        ],
    }


def gym():
    movie = draft()
    movie['props'] = [p for p in movie['props'] if p['id'] not in ('layers', 'stretch')]
    for p in movie['props']:
        if p.get('profile'):
            p['temperament'] = 'reserved' if p['profile'] == 'minh' else 'lively'
        if p['id'] == 'palmView':
            p['dx'] = 0
    scenes = movie['scenes']
    by_id = {s['id']: s for s in scenes}
    by_id['callus']['camera'][0].update(dist=19, pitch=10, frame=[0.5, 0.44])
    for key in by_id['date']['acts']:
        if key.get('beat') == 'withdraw':
            key.update(accent='recoil')
        if key.get('pose') == 'shy':
            key.update(accent='think', mood='forcedSmile')
        if key.get('t') == 5.335:
            key.update(mood='unsure')
        if key.get('t') == 5.94:
            key.update(mood='sheepish', accent='release')
    by_id['first-rep']['acts'][-1].update(accent='strain')
    by_id['sting']['acts'][-1].update(accent='recoil')
    by_id['discovery']['acts'][2].update(accent='think', mood='resolve')
    by_id['padding'].update(photo('palmView'))
    movie['props'].append(
        {
            'id': 'try',
            'type': 'girl',
            'at': 'quay',
            'profile': 'mai',
            'character': 'mai',
            'role': 'gymer',
            'color': '#d63e56',
            'standing': True,
            'gloves': True,
            'pose': 'padCheck',
            'talk': False,
            'look': [0.12, -0.94],
            'temperament': 'lively',
        }
    )
    scenes.insert(
        scenes.index(by_id['grip']),
        {
            'id': 'press',
            'start': cue('lớp đệm'),
            'at': 'quay',
            'cast': ['try'],
            'items': [],
            'quiet': True,
            'camera': [
                mark(0, 5.85, 16, 0.28, [-0.22, 0.06, 0.12], 'handR:try', (0.5, 0.42), band=0.23),
                mark(END, 5.12, 10, 0.51, [-0.13, 0.07, 0.12], 'handR:try', (0.5, 0.42), band=0.23),
            ],
            'acts': [
                act('try', 'đệm', press=0.68, dur=0.42),
                act('try', 'dày', press=1, dur=0.22),
                act('try', 'êm', press=0, dur=0.4),
            ],
        },
    )
    by_id['repeat']['acts'][2].update(accent='strain', mood='resolve')
    by_id['repeat']['acts'][-1].update(accent='release', mood='relieved')
    by_id['stretch'].update(photo('back'))
    friend = next(p for p in movie['props'] if p['id'] == 'friend')
    solo = dict(friend, id='solo', dx=-0.6)
    del solo['lookAt']
    movie['props'].append(solo)
    fingers = by_id['fingers']
    fingers['cast'] = ['solo']
    for mark_ in fingers['camera']:
        mark_['follow'] = 'handR:solo'
    for key in fingers['acts']:
        key['id'] = 'solo'
    scenes.insert(
        scenes.index(by_id['high-five']),
        {
            'id': 'flex',
            'start': cue('co giãn'),
            'at': 'bridge',
            'cast': ['solo'],
            'items': [],
            'camera': [
                mark(0, 8.6, 12, 0.29, [-0.45, 0.24, 0], 'handR:solo', (0.51, 0.42)),
                mark(END, 14, 9, 0.06, [0.38, 3.3, 0.3], 'prop:solo', (0.5, 0.42)),
            ],
            'acts': [
                act('solo', 0, handR=[0.68, 1.86, 0.92], gripR='wrap', wristR=-0.62, dur=0.45),
                act('solo', 0.55, handR=[0.91, 2.28, 0.71], gripR='open', wristR=0.16, dur=0.5),
                act('solo', 1.06, look=[-0.86, 0], dur=0.3),
            ],
            'direction': {'lead': 'solo', 'intent': 'relief', 'on': 0.52, 'focus': [0.62, -0.72]},
        },
    )
    for key in by_id['high-five']['acts'][-2:]:
        key.update(mood='delight', accent='laugh')
    return movie


def export(name, source, timeline):
    film = compile_story(source, json.loads(timeline.read_text(encoding='utf-8-sig')))
    key = 'directed-' + name
    write(film['world']['kind'], key, film)
    (ROOT / ('films/world-review-' + key) / 'story.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2), encoding='utf-8'
    )


if __name__ == '__main__':
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--noel', action='store_true')
    if parser.parse_args().noel:
        from noel_demo import TIMELINE as NOEL_TIMELINE
        from noel_demo import noel

        export('noel', noel(), NOEL_TIMELINE)
    else:
        export('gym', gym(), TIMELINE)
