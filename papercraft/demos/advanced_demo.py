"""Film studies for advanced motion, shared props and response timing."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import argparse
import json

import action_demo
import directed_demos
from camera_demos import mark
from story import compile_story
from story_demo import END, TIMELINE, act, cue
from world_demos import ROOT, write


def tracks(movie):
    movie['advancedMotion'] = True
    return {p['id']: p for p in movie['props']}, {s['id']: s for s in movie['scenes']}


def arrival(pid, start, duration, x, z):
    return {'id': pid, 'style': 'walk', 't': start, 'dur': duration, 'from': [x, z], 'to': [0, 0]}


def gym():
    movie = directed_demos.gym()
    props, shots = tracks(movie)
    props['pair']['grasp'] = {
        'by': 'guide',
        'hand': 'L',
        'anchor': [2.19, 1.53, 0.15],
        'take': cue('đôi bao tay'),
        'put': cue('này vào', 0.53),
        'grip': 'pinch',
        'load': 0.28,
    }
    props['guide'].update(dx=2.61, gloves=False)
    shots['discovery']['acts'][1].update(handL=[-0.86, 2.35, 0.57], dur=0.45)
    shots['discovery']['acts'].append(act('guide', 2.29, pose='idle', wristL=2.77, dur=0.65))
    shots['discovery']['camera'][1].update(dist=26.4, target=[0, 2.94, 0])
    shots['discovery']['camera'][2].update(dist=25.8, target=[0, 3.07, 0])
    greet = shots['high-five']
    greet['moves'] = [arrival('minh', 0, 0.72, -0.06, -1.32), arrival('friend', 0.11, 0.63, 0.06, -1.1)]
    greet['camera'][:2] = [
        mark(0, 22, 12, -0.04, [1.84, 1.62, 0], 'feet:minh', (0.5, 0.46)),
        mark(0.88, 21.9, 10, -0.06, [0, 3.21, 0], frame=(0.5, 0.44)),
    ]
    return movie


def noel():
    movie = action_demo.draft()
    props, shots = tracks(movie)
    movie['props'] += [
        dict(props['seat'], id='giftStand', dx=0, dz=1.78, scale=1.24),
        dict(
            props['wrap'],
            id='offering',
            dx=0,
            dy=1.49,
            dz=1.78,
            yaw=0,
            scale=0.52,
            grasp={
                'by': 'an',
                'hand': 'R',
                'anchor': [-0.59, 0.52, 0.1],
                'take': 0,
                'put': cue('trao đổi', -0.22),
                'grip': 'wrap',
                'load': 0.65,
            },
        ),
    ]
    intro = shots['invite']
    intro['reveal'] = 0.36
    for scene in [intro, shots['catch']]:
        scene['items'] = ['fir', 'offering', 'giftStand', 'seat']
    props['an'].update(pose='talk', wristR=-1.43)
    intro['acts'][0] = act('an', 0.15, handR=[0.83, 1.64, 0.76], look=[0.82, -0.42], dur=0.34)
    intro['acts'][2] = act('an', 1.35, handR=[1.1, 1.52, 0.57], posture='nod', dur=0.43)
    intro['acts'][4].update(posture='stand', lookAt='khoa')
    intro['acts'].append(
        act('an', 2.02, pose='presentR', wristR=-1.1, gripR='open', lookAt='khoa', dur=0.45)
    )
    intro['camera'] = [
        mark(0, 16.9, 7, 0.12, [0.78, 1.81, 0], 'feet:an', (0.48, 0.48)),
        mark(1.06, 17.6, 9, 0.07, [0.94, 2.38, 0], 'feet:an', (0.48, 0.45)),
        mark(1.1, 24.4, 9, 0.1, [0, 2.7, 1.4], frame=(0.5, 0.45), cut=True),
        mark(END, 22.9, 9, -0.08, [0, 3, 1.43], frame=(0.5, 0.43)),
    ]
    for name in ('catch', 'dilemma', 'ask'):
        shots[name]['direction'].update(intent='context')
    for beat in shots['catch']['acts']:
        if beat.get('pose') == 'recoil':
            beat.update(mood='shock')
        if beat.get('posture') == 'sit':
            beat.pop('accent')
    shots['catch']['direction'].update(lead='khoa', partner='an', focus=[-0.68, -0.54])
    shots['catch']['camera'] = [
        mark(0, 11.8, 6, -0.63, [0, -0.38, 0], 'face:an', (0.39, 0.41), shoulder='khoa'),
        mark(1.89, 11.5, 7, -0.61, [0, -0.38, 0], 'face:an', (0.39, 0.41), shoulder='khoa'),
        mark(1.93, 11.8, 6, 0.63, [0, -0.38, 0], 'face:khoa', (0.61, 0.41), shoulder='an', cut=True),
        mark(END, 11.5, 7, 0.61, [0, -0.38, 0], 'face:khoa', (0.61, 0.41), shoulder='an'),
    ]
    # The rule keeper carries the budget sign. Khoa later turns to her
    # for approval before all three can celebrate.
    rules = shots['limit']
    rules.update(
        cast=['an', 'khoa', 'huong'],
        items=['limit'],
        moves=[
            arrival('huong', 0, 0.64, 0, -1.25),
            {'id': 'an', 't': 0, 'style': 'walk', 'dur': 0.55, 'to': [-0.99, -0.32]},
            {'id': 'khoa', 't': 0.05, 'style': 'walk', 'dur': 0.58, 'to': [0.99, -0.32]},
        ],
        camera=[
            mark(0, 29.5, 10, -0.04, [0, 2.9, 1], frame=(0.5, 0.42)),
            mark(END, 28, 8, 0.03, [0, 2.8, 1], frame=(0.5, 0.42)),
        ],
    )
    props['limit'].update(
        dz=1.94,
        dy=0.21,
        high=1.69,
        yaw=0,
        size=0.51,
        grasp={
            'by': 'huong',
            'hand': 'R',
            'anchor': [0.11, 1.64, 0.105],
            'take': cue('Ngân sách một'),
            'carried': True,
            'put': cue('rưỡi', 0.1),
            'grip': 'wrap',
            'load': 0.22,
        },
    )
    props['huong'].update(dz=1.24, pose='talk', wristL=2.82, wristR=-1.43)
    rules['acts'] += [
        act('khoa', 0, posture='stand', dur=0.24),
        act('huong', 0, handR=[0.06, 1.25, 0.79], mood='resolve', lookAt='an', dur=0.16),
        act('huong', 0.67, lookAt='khoa', posture='nod', dur=0.38, beat='rule'),
        {'id': 'khoa', 'after': 'rule', 'delay': 0.29, 'mood': 'unsure', 'lookAt': 'huong'},
        act('huong', 1.23, pose='idle', posture='stand', wristR=-2.82, dur=0.42),
    ]
    ask = shots['ask']
    ask.update(
        cast=['an', 'khoa', 'huong'],
        items=[],
        camera=[
            mark(0, 29, 10, 0.06, [0, 2.86, 1], frame=(0.5, 0.42)),
            mark(1.67, 28, 10, -0.03, [0, 2.86, 1], frame=(0.5, 0.42)),
            mark(1.71, 13.6, 7, 0, [0, -0.36, 0], 'face:huong', (0.5, 0.4), cut=True),
            mark(END, 12.7, 7, 0, [0, -0.36, 0], 'face:huong', (0.5, 0.4)),
        ],
    )
    ask['acts'][2].update(beat='appeal', lookAt='huong')
    ask['acts'] += [
        act('huong', 0, lookAt='khoa', mood='unsure'),
        {'id': 'huong', 'after': 'appeal', 'delay': 0.37, 'posture': 'nod', 'mood': 'happy', 'dur': 0.35},
        act('huong', 2.12, posture='stand', mood='delight', dur=0.32),
    ]
    shots['happy']['moves'].append(
        {'id': 'huong', 't': 0.07, 'style': 'walk', 'dur': 0.57, 'to': [0, -0.7]}
    )
    shots['give']['moves'] = [
        {'id': pid, 't': 0, 'style': 'walk', 'dur': 0.58, 'to': [0, 0]} for pid in ('an', 'khoa')
    ]
    return movie


def build(name, source, timeline):
    film = compile_story(source, json.loads(timeline.read_text(encoding='utf-8-sig')))
    write(film['world']['kind'], 'acting55-' + name, film)
    (ROOT / f'films/world-review-acting55-{name}/story.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2), encoding='utf8'
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--noel', action='store_true')
    args = parser.parse_args()
    build('gym', gym(), TIMELINE)
    if args.noel:
        build('noel', noel(), action_demo.TIMELINE)
