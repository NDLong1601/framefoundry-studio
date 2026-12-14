"""Stage the Noel story with live contacts and a match cut across locations."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json

from camera_demos import mark
from noel_demo import TIMELINE, noel
from story import compile_story
from story_demo import END, act, cue
from world_demos import ROOT, write


def draft():
    film = noel()
    props = {p['id']: p for p in film['props']}
    scenes = {s['id']: s for s in film['scenes']}

    def add(pid, kind, at, x, y, z, **fields):
        prop = dict(id=pid, type=kind, at=at, dx=x, dy=y, dz=z, standing=True, sway=0, **fields)
        film['props'].append(prop)
        return prop

    # The invitation gets Khoa up from his seat. Let the approaching
    # colleague slow down before turning in place.
    add('seat', 'stool', 'office', 1.86, 0.21, 0.77)
    props['khoa'].update(posture='sit', mood='calm', look=[-0.1, -0.8])
    del props['khoa']['lookAt']
    props['an'].update(pose='idle', wristR=-2.8, yaw=0.51)
    intro = scenes['invite']
    intro['items'] = intro['items'] + ['seat']
    intro['moves'] = [
        dict(id='an', t=0.18, style='walk', steps=4, dur=1.14, **{'from': [-2.32, 1.46]}, to=[0, 0])
    ]
    intro['acts'][0].update(t=0.59, dur=0.48)
    intro['acts'][1].update(t=1.22, posture='stand', dur=0.55)
    intro['acts'] += [
        act('khoa', 0.73, lookAt='an', mood='curious', accent='think'),
        act('khoa', 1.85, turn=-0.36, dur=0.44),
        act('an', 1.39, turn=-0.24, dur=0.42),
    ]
    intro['camera'] = [
        mark(0, 46, 26, 0.36, [-1.3, 3, 1.6], frame=(0.5, 0.42)),
        mark(1.32, 28.6, 14, 0.21, [-0.3, 2.65, 1.4], frame=(0.5, 0.42)),
        mark(END, 22.9, 9, -0.08, [0, 3, 1.43], frame=(0.5, 0.43)),
    ]
    for name in ('catch', 'limit', 'ask', 'give'):
        scenes[name]['items'] = scenes[name]['items'] + ['seat']
    for name in ('catch', 'dilemma', 'ask'):
        plan = scenes[name]['direction']
        plan.update(intent='auto')
        del plan['on']
    scenes['catch']['acts'] += [
        act('khoa', cue('muốn'), posture='sit', dur=0.49, accent='recoil'),
        act('an', 0.06, turn=-0.51, dur=0.49),
        act('khoa', 0.22, turn=0, dur=0.43),
    ]
    # Follow An along the row of rejected ideas.
    banned = scenes['banned']
    props['stuck']['yaw'] = 0.37
    banned.update(
        moves=[
            {
                'id': 'stuck',
                't': 0.14,
                'style': 'walk',
                'steps': 5,
                'dur': 2.22,
                'from': [-1.85, -0.59],
                'to': [1.73, -0.59],
            }
        ]
    )
    banned['camera'] = [
        mark(0, 26, 18, -0.14, [0, 2.54, 1.9], frame=(0.5, 0.42)),
        mark(END, 25.8, 13, 0.07, [0, 2.65, 1.9], frame=(0.5, 0.42)),
    ]
    banned['acts'] += [act('stuck', 2.4, turn=-0.37, dur=0.37)]
    # Same character, outfit, grip and prop through the edit from cabin to square.
    role = {
        'profile': 'an',
        'character': 'An',
        'outfit': 'cardigan',
        'color': '#29786a',
        'temperament': 'lively',
        'talk': False,
    }
    add('openAn', 'girl', 'cabin', -2.59, 0.21, 2.02, yaw=0.19, look=[0.82, -0.46], mood='curious', **role)
    add(
        'treeAn',
        'girl',
        'square',
        -1.64,
        0.01,
        1.24,
        yaw=0.34,
        look=[0.67, -0.6],
        mood='happy',
        pose='talk',
        wristR=-1.43,
        **role,
    )
    props['doors'].update(
        dx=1.12,
        dy=0.72,
        dz=1.4,
        legs=True,
        openings=[
            {
                'day': 7,
                'hinge': 'bottom',
                't': cue('mỗi ô'),
                'by': 'openAn',
                'hand': 'R',
                'carry': {
                    'item': 'charm',
                    'take': cue('mô hình', 0.22),
                    'cut': cue('có dây'),
                    'to': 'treeAn',
                    'place': cue('treo', 0.19),
                },
            }
        ],
    )
    add(
        'giftBox',
        'adventBox',
        'office',
        1.12,
        0.72,
        1.4,
        legs=True,
        openings=[{'day': 13, 't': cue('mà có', 0.66), 'by': 'again', 'hand': 'R'}],
    )
    props['charm'].update(dy=3.59, dz=1.49)
    shot = scenes['open']
    shot.update(
        cast=['openAn'],
        items=['doors', 'charm'],
        camera=[
            mark(0, 28.9, 15, 0.11, [0.22, 2.85, 1.45], frame=(0.5, 0.43)),
            mark(0.82, 26.6, 10, 0.03, [0.18, 2.92, 1.43], frame=(0.5, 0.43)),
            mark(0.86, 8.4, 9, 0.22, [-1.11, 3.02, 2.03], cut=True, frame=(0.48, 0.35)),
            mark(1.61, 7.82, 9, 0.18, [-1.11, 2.82, 2.18], frame=(0.50, 0.30)),
            mark(2.29, 7.36, 7, 0.15, [-1.11, 3.02, 2.16], frame=(0.51, 0.34)),
            mark(2.95, 9.2, 8, 0.11, [-1.18, 2.78, 2.57], frame=(0.51, 0.29)),
            mark(END, 12.35, 10, 0.02, [-1.81, 3.16, 2.54], frame=(0.51, 0.37)),
        ],
        acts=[
            act('openAn', 0.14, pose='talk', wristR=-1.21, look=[0.78, -0.51]),
            act('openAn', 1.67, handR=[0.94, 2.11, 0.69], gripR='open', dur=0.32),
            act('openAn', 2.24, handR=[0.82, 2.13, 0.83], mood='delight', dur=0.51, accent='laugh'),
            act('openAn', 3.23, handR=[0.59, 2.27, 0.88], look=[0.52, -0.63], dur=0.54),
        ],
    )
    shot = scenes['hang']
    shot.update(
        cast=['treeAn'],
        moves=[
            {
                'id': 'treeAn',
                't': 0,
                'style': 'walk',
                'steps': 2,
                'dur': 0.52,
                'from': [-0.83, 0.03],
                'to': [0, 0],
            }
        ],
        camera=[
            mark(0, 12.4, 10, 0.02, [-1.78, 3.16, 1.99], frame=(0.49, 0.37)),
            mark(0.88, 15, 12, 0.03, [-1.04, 3.05, 1.8], frame=(0.5, 0.42)),
            mark(END, 22, 14, 0.2, [-0.47, 3.02, 1.03], frame=(0.5, 0.43)),
        ],
        acts=[
            act('treeAn', 0, handR=[0.59, 2.27, 0.88], dur=0.01),
            act('treeAn', 0.42, look=[0.86, -0.13], mood='resolve'),
            act(
                'treeAn',
                1.04,
                pose='clasp',
                mood='delight',
                accent='release',
                wristL=0.81,
                wristR=-0.81,
                dur=0.53,
            ),
        ],
    )
    # Khoa opens a second door himself after taking possession.
    add(
        'again',
        'boy',
        'office',
        -2.6,
        0.21,
        1.93,
        yaw=0.21,
        look=[0.85, -0.76],
        pose='talk',
        profile='khoa',
        character='Khoa',
        temperament='measured',
        talk=False,
        outfit='varsity',
        color='#a83c47',
    )
    scenes['more'].update(
        at='office',
        items=['giftBox'],
        cast=['again'],
        camera=[
            mark(0, 27, 14, -0.09, [0.21, 2.7, 1.46], frame=(0.5, 0.42)),
            mark(0.51, 26.5, 12, -0.06, [0.21, 2.7, 1.46], frame=(0.5, 0.42)),
            mark(0.55, 9.3, 12, 0.17, [-1.11, 2.26, 2.18], cut=True, frame=(0.5, 0.41)),
            mark(1.63, 8.4, 9, 0.11, [-1.11, 2.26, 2.18], frame=(0.5, 0.41)),
            mark(1.67, 12.7, 8, 0.04, [-1.92, 2.91, 1.81], cut=True, frame=(0.5, 0.42)),
            mark(END, 13, 8, 0.01, [-1.92, 2.91, 1.81], frame=(0.5, 0.42)),
        ],
        acts=[
            act('again', 0, posture='stoop', wristR=-1.1, dur=0.37),
            act(
                'again',
                1.32,
                pose='clasp',
                posture='stand',
                wristL=0.82,
                wristR=-0.82,
                mood='delight',
                accent='laugh',
                dur=0.49,
            ),
        ],
    )
    # A third colleague reacts to the receiver, then the giver joins in.
    add(
        'huong',
        'girl',
        'office',
        0,
        0.21,
        0.32,
        profile='huong',
        character='Huong',
        temperament='lively',
        talk=False,
        outfit='sailor',
        color='#d2772b',
        lookAt='khoa',
        pose='clasp',
        wristL=0.84,
        wristR=-0.84,
    )
    happy = scenes['happy']
    happy['bursts'][0].update(dy=5.55, dz=-0.6, count=17)
    happy.update(
        cast=['an', 'khoa', 'huong'],
        items=['seat'],
        camera=[
            mark(0, 23.3, 12, -0.11, [0, 3, 1.6], frame=(0.5, 0.43)),
            mark(END, 29, 16, 0.17, [0, 2.83, 1], frame=(0.5, 0.43)),
        ],
        moves=[
            {'id': 'an', 't': 0.02, 'to': [-0.99, 0.38], 'style': 'walk', 'dur': 0.65},
            {'id': 'khoa', 't': 0.03, 'to': [0.99, 0.38], 'style': 'walk', 'dur': 0.66},
        ],
        acts=[
            act('khoa', 0, pose='clasp', wristL=0.82, wristR=-0.82, dur=0.39, beat='grin'),
            {
                'id': 'huong',
                'after': 'grin',
                'delay': 0.35,
                'pose': 'cheer',
                'wristR': -0.26,
                'wristL': 0.26,
                'accent': 'laugh',
                'mood': 'delight',
                'dur': 0.48,
            },
            act('an', 0.52, pose='cheer', wristL=0.35, wristR=-0.35, mood='delight', dur=0.48),
        ],
    )
    return film


if __name__ == '__main__':
    source = draft()
    film = compile_story(source, json.loads(TIMELINE.read_text(encoding='utf-8-sig')))
    write('doi-thong', 'action-noel', film)
    (ROOT / 'films/world-review-action-noel/story.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2), encoding='utf8'
    )
