"""A second local story, using the existing Noel cutout and printed props."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json

from camera_demos import mark
from story_demo import END, act, cue
from world_demos import ROOT, demo

NAME = 'hop-mu-noel-1212-13'
TIMELINE = ROOT.parent / 'projects' / NAME / 'timeline.json'
SOURCE = ROOT / 'films' / NAME


def noel():
    old = json.loads((SOURCE / 'film.json').read_text(encoding='utf-8-sig'))
    film = demo('doi-thong', ['office', 'cabin', 'forest'], 3)
    del film['duration'], film['shots'], film['world']['sceneryOnly']
    film['world'].update(time='day')
    film['stations']['square'] = {'x': -4, 'z': 31}
    base = '../' + NAME + '/'
    film.update(
        product=old['product'],
        cover=old['cover'],
        pieces=base + 'pieces.js',
        timeline=base + old['timeline'],
        scenes=[],
    )
    film['product']['image'] = base + old['product']['image']

    def prop(pid, kind, x, y, z, at='office', **kw):
        film['props'].append(dict(id=pid, type=kind, at=at, dx=x, dy=y, dz=z, standing=True, sway=0, **kw))

    def scene(name, phrase, cast, items, camera=None, acts=(), at='office', **kw):
        film['scenes'].append(
            dict(
                id=name,
                start=cue(phrase) if phrase else 0,
                at=at,
                cast=cast,
                items=items,
                quiet=True,
                camera=camera or [],
                acts=list(acts),
                **kw,
            )
        )

    def lens(a, b, x=0, y=3, z=1.55, angle=0.16):
        return [
            mark(0, a, 14, -angle, [x, y, z], frame=(0.5, 0.42)),
            mark(END, b, 9, angle, [x, y, z], frame=(0.5, 0.42)),
        ]

    def an(pid, x, at='office', **kw):
        prop(
            pid,
            'girl',
            x,
            0.21,
            1.55,
            at,
            profile='an',
            character='An',
            temperament='lively',
            talk=False,
            outfit='cardigan',
            color='#29786a',
            **kw,
        )

    an('an', -1.86, lookAt='khoa', pose='talk', wristR=-0.46)
    prop(
        'khoa',
        'boy',
        1.86,
        0.21,
        1.55,
        profile='khoa',
        character='Khoa',
        temperament='measured',
        talk=False,
        outfit='varsity',
        color='#a83c47',
        lookAt='an',
    )
    an('host', 2.21, 'cabin', look=[-0.81, -0.27], pose='clasp', wristL=0.81, wristR=-0.81)
    an('stuck', 0, look=[-0.82, -0.6], pose='shy', wristR=-0.2, mood='unsure')
    prop('fir', 'fir', 0.06, 0.22, -1.04, scale=1.07)
    prop('wrap', 'present', -0.1, 0.22, 0.21, scale=0.72)
    prop('limit', 'label', 0, 0.21, 2.7, high=1.32, size=0.55, text='150.000đ')
    prop('plant', 'fir', -2.65, 0.21, 2.4, scale=0.37, lights=False)
    prop('bear', 'teddy', 0, 0.21, 2.4, scale=0.78)
    prop('cup', 'mug', 2.65, 0.21, 2.4, scale=0.88)
    for i, x in enumerate([-2.65, 0, 2.65]):
        prop('no' + str(i), 'crossOut', x, 0.21, 2.86, size=1.01)
    prop('cost', 'label', -1, 0.22, 3.52, 'cabin', high=0.54, text='Hơn 200.000đ', size=0.49)
    prop('sample', 'product', -1, 1.18, 1.43, 'cabin', height=3.09)
    prop('stand', 'pedestal', -1, 0.21, 1.38, 'cabin', scale=0.58)
    prop(
        'doors',
        'adventBox',
        0,
        1.02,
        1.31,
        'cabin',
        openings=[
            {'day': 9, 't': cue('mỗi ô')},
            {'day': 5, 't': cue('mà có')},
            {'day': 14, 't': cue('mà có', 0.45)},
            {'day': 17, 't': cue('mà có', 0.86)},
            {'day': 21, 't': cue('mà có', 1.28)},
        ],
    )
    prop('pine', 'fir', 0, 0.01, 0.46, 'square', scale=1.14)
    prop('charm', 'treeCharm', 0, 4.04, 1.18, 'square')
    prop(
        'basket',
        'cart',
        -1,
        0.31,
        2.74,
        'cabin',
        text='Bấm giỏ hàng',
        stick=False,
        pointer='downLeft',
        scale=0.43,
    )
    duo = ['an', 'khoa']
    tree = ['fir', 'wrap']
    hero = ['sample', 'stand']
    scene(
        'invite',
        None,
        duo,
        tree,
        [
            mark(0, 48, 32, 0.27, [0, 3, 0], frame=(0.5, 0.43)),
            mark(1.52, 26, 12, 0.11, [0, 3, 1.1], frame=(0.5, 0.43)),
            mark(END, 22.9, 9, -0.05, [0, 3, 1.43], frame=(0.5, 0.43)),
        ],
        [
            act('an', 0.13, pose='wave', wristR=-0.21, dur=0.41),
            act('khoa', 0.54, pose='talk', wristR=-0.61, dur=0.57),
            act('an', 'Noel', pose='presentR', wristR=-1.11, gripR='open', dur=0.52),
            act(
                'khoa',
                'trao đổi',
                pose='clasp',
                wristL=0.91,
                wristR=-0.91,
                accent='laugh',
                mood='delight',
                dur=0.39,
            ),
            act('an', 2.68, pose='clasp', wristL=0.91, wristR=-0.91, blink=True, mood='delight', dur=0.45),
        ],
        reveal=0.55,
    )
    scene(
        'catch',
        'Nghe thì',
        duo,
        tree,
        acts=[
            act('an', 'nhưng', pose='recoil', wristL=0.34, wristR=-0.34),
            act('khoa', 'đọc luật', pose='shy', wristR=-0.45),
            act('an', 1.84, pose='idle', wristL=2.8, wristR=-2.8, dur=0.5),
        ],
        direction={
            'lead': 'an',
            'partner': 'khoa',
            'intent': 'surprise',
            'on': cue('nhưng'),
            'focus': [0.72, -0.91],
        },
    )
    scene(
        'limit',
        'Ngân sách một',
        duo,
        tree + ['limit'],
        lens(26, 22, 0, 3.21, 2, 0.06),
        [
            act('an', 0, look=[0.82, -0.67], mood='unsure'),
            act('khoa', 0.12, look=[-0.82, -0.63], pose='idle', wristR=-2.84),
            act('an', 'rưỡi', mood='pain', posture='crouch', accent='recoil'),
        ],
    )
    scene(
        'banned',
        'cấm luôn',
        ['stuck'],
        ['plant', 'bear', 'cup'],
        lens(26, 24, 0, 2.86, 1.8, 0.08),
        [
            act('stuck', 'gấu', look=[0, -0.86], mood='worried', accent='think'),
            act('stuck', 'ly', look=[0.85, -0.7], mood='pain', posture='stoop', accent='recoil'),
        ],
        events=[
            {'t': cue(word, -0.19), 'up': ['no' + str(i)]} for i, word in enumerate(['cây', 'gấu', 'ly'])
        ]
        + [{'t': 2.45, 'down': ['no0', 'no1', 'no2']}],
    )
    for prop_ in film['props']:
        if prop_['id'] in ('no0', 'no1', 'no2'):
            prop_['standing'] = False
    scene(
        'dilemma',
        'mà quà',
        ['host'],
        [],
        at='cabin',
        acts=[
            act(
                'host',
                0,
                pose='shy',
                wristL=2.8,
                look=[-0.8, -0.51],
                posture='stand',
                wristR=-0.24,
                mood='unsure',
            ),
            act('host', 'nhìn', pose='clasp', wristL=0.87, wristR=-0.87, dur=0.36),
            act('host', 2, look=[0.76, 0.26]),
        ],
        direction={'lead': 'host', 'intent': 'hesitate', 'on': cue('nhìn'), 'focus': [0, 0]},
    )
    scene(
        'confess',
        'Mình nói',
        ['host'],
        hero,
        lens(24, 22, 0.24, 2.87, 1.56, 0.09),
        [
            act('host', 0, look=[0, 0], mood='unsure', wristL=0.81, wristR=-0.81),
            act('host', 'trước', pose='talk', wristR=-0.38, wristL=2.65),
            act(
                'host',
                'cái hộp',
                pose='presentL',
                handL=[-0.99, 1.86, 0.64],
                wristL=1.19,
                wristR=-2.8,
                look=[-0.8, -0.24],
                gripL='open',
                dur=0.49,
            ),
        ],
        at='cabin',
    )
    scene(
        'price',
        'giá hơn',
        ['host'],
        hero + ['cost'],
        lens(23, 22, 0.23, 2.9, 1.65, 0.05),
        [
            act(
                'host',
                0.11,
                pose='clasp',
                wristL=0.83,
                wristR=-0.83,
                look=[0, 0],
                mood='forcedSmile',
                blink=True,
                accent='think',
            )
        ],
        at='cabin',
    )
    scene(
        'ask',
        'nên hợp',
        duo,
        tree,
        acts=[
            act('an', 0, posture='stand', mood='curious', lookAt='khoa'),
            act('an', 0.36, pose='presentR', gripR='open', wristR=-1.24, dur=0.46),
            act('khoa', 'nâng', posture='nod', dur=0.37),
            act('khoa', 1.88, posture='stand', dur=0.49),
        ],
        direction={
            'lead': 'khoa',
            'partner': 'an',
            'intent': 'discover',
            'on': cue('nâng'),
            'focus': [-0.8, -0.24],
        },
    )
    scene('hero', 'Đó là', [], hero, lens(17.2, 16.1, -1, 2.58, 1.5, 0.12), at='cabin')
    scene(
        'open',
        'hai mươi bốn',
        [],
        ['doors'],
        [
            mark(0, 18.6, 9, 0.14, [0, 2.88, 1.6], frame=(0.5, 0.42)),
            mark(0.98, 18.1, 8, 0.05, [0, 2.88, 1.6], frame=(0.5, 0.42)),
            mark(2.41, 6.6, 7, -0.04, [-0.435, 3.32, 2.2], frame=(0.5, 0.4)),
            mark(END, 5.35, 7, 0.17, [-0.435, 3.32, 2.65], frame=(0.5, 0.4)),
        ],
        at='cabin',
    )
    scene('hang', 'có dây', [], ['pine', 'charm'], lens(6.9, 21, 0, 2.97, 1.16, 0.13), at='square')
    scene(
        'give',
        'Người bốc',
        duo,
        ['fir'],
        [
            mark(0, 24.4, 13, 0.19, [0, 3, 1.65], frame=(0.5, 0.43)),
            mark(0.75, 22.9, 11, 0.08, [0, 3, 1.65], frame=(0.5, 0.43)),
            mark(0.79, 6.8, 11, 0.16, [0, 0.04, 0], 'exchange:gift', (0.5, 0.42), cut=True),
            mark(1.55, 6.1, 9, -0.06, [0, 0.04, 0], 'exchange:gift', (0.5, 0.42)),
            mark(1.59, 23, 11, -0.05, [0, 3, 1.65], frame=(0.5, 0.43), cut=True),
            mark(END, 22.2, 10, -0.16, [0, 3, 1.65], frame=(0.5, 0.43)),
        ],
        [
            act('an', 0, handR=[0.66, 1.71, 0.73], look=[0.71, -0.66], mood='happy'),
            act('an', 0.37, handR=[0.99, 1.71, 0.73], dur=0.61),
            act('khoa', 0.46, handL=[-0.94, 1.61, 0.69], look=[-0.83, -0.74], mood='curious', dur=0.52),
            act('an', 1.61, pose='clasp', wristL=0.83, wristR=-0.83, lookAt='khoa', dur=0.47),
            act(
                'khoa',
                1.63,
                handL=[-0.56, 1.69, 0.77],
                mood='delight',
                accent='laugh',
                lookAt='an',
                dur=0.52,
            ),
        ],
        exchanges=[{'id': 'gift', 't': 1.18, 'from': 'an', 'to': 'khoa', 'item': 'parcel'}],
    )
    scene('more', 'mà có', [], ['doors'], lens(18.9, 18.1, 0, 2.91, 1.95, 0.09), at='cabin')
    scene(
        'happy',
        'Hơn năm',
        duo,
        tree,
        acts=[
            act('an', 0, pose='cheer', wristL=0.35, wristR=-0.35, mood='delight', dur=0.48),
            act('khoa', 0, pose='clasp', wristL=0.82, wristR=-0.82, dur=0.39),
        ],
        direction={'lead': 'khoa', 'partner': 'an', 'intent': 'celebrate', 'on': 0.39},
        bursts=[{'t': 0.54, 'at': 'office', 'dy': 3.8, 'dz': 1.52, 'count': 22}],
    )
    scene(
        'cart',
        'bạn bấm',
        ['host'],
        hero + ['basket'],
        lens(24.1, 22.9, 0.18, 2.71, 1.65, 0.06),
        [
            act('host', 0, pose='pointDown', gripL='point', wristL=2.5, look=[-0.8, -0.8], mood='happy'),
            act('host', 'xem thử', look=[0, 0], mood='delight', accent='laugh'),
        ],
        at='cabin',
    )
    return film
