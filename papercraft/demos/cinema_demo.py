"""Two voice-timed studies with cut continuity and recurring character beats."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import argparse
import json

import advanced_demo
from camera_demos import mark
from story import compile_story
from story_demo import END, TIMELINE, act, cue
from world_demos import ROOT, write


def beat(scene, pid, t, reaction, dur=0.82):
    return {'scene': scene, 'id': pid, 't': t, 'reaction': reaction, 'dur': dur}


def link(a, b, dist, center, part='face'):
    return {'from': part + ':' + a, 'to': part + ':' + b, 'dist': dist, 'frame': center}


def birds(t, x, y, z, side=1):
    return {'kind': 'birds', 'position': [x, y, z], 't': t, 'side': side}


def garland(pid, t):
    return {
        'kind': 'lights',
        'item': pid,
        't': t,
        'points': [
            [-1.2, 1.48, 0.12],
            [0.46, 1.68, 0.12],
            [1.31, 1.42, 0.12],
            [0.77, 2.63, 0.12],
            [-0.79, 2.36, 0.12],
            [-0.39, 3.24, 0.12],
            [0.32, 3.73, 0.12],
            [0, 5.35, 0.12],
        ],
    }


def noel():
    film = advanced_demo.noel()
    props, shots = advanced_demo.tracks(film)
    film.update(
        cinematic=True,
        arc={
            'setup': beat('catch', 'an', cue('nhưng', -0.14), 'doubleTake'),
            'turn': beat('price', 'host', cue('giá hơn'), 'holdSmile', 1.17),
            'payoff': beat('hang', 'treeAn', cue('treo', 0.17), 'laugh', 0.87),
        },
    )
    # Begin on the hillside. Save the lights for the ornament and its callback.
    shots['invite']['camera'][0].update(dist=29, pitch=15, azim=0.28, target=[1.34, 2.41, 0])
    shots['invite']['camera'][1].update(dist=20.8, pitch=10, target=[1.04, 2.68, 0])
    shots['catch']['acts'].append(act('khoa', cue('muốn', -0.08), reaction='wince', dur=0.78))
    shots['limit']['acts'].append(act('huong', 0.42, reaction='notice', dur=0.74))
    # The colleague who made the rules gently refuses each idea in turn.
    reject = shots['banned']
    film['props'].append(
        dict(
            props['huong'],
            id='referee',
            dx=-4.19,
            dz=0.97,
            scale=0.89,
            lookAt='stuck',
            pose='idle',
            wristL=2.8,
            wristR=-2.8,
        )
    )
    reject['cast'].append('referee')
    reject['moves'].append(advanced_demo.arrival('referee', 0, 0.67, -1.18, -0.15))
    reject['acts'][1].update(posture='nod')
    reject['acts'] += [
        act(
            'referee',
            cue('cây', -0.29),
            pose='presentR',
            gripR='open',
            wristR=-0.27,
            mood='resolve',
            dur=0.23,
        ),
        act(
            'referee',
            'gấu',
            pose='clasp',
            wristL=0.72,
            wristR=-0.72,
            mood='unsure',
            dur=0.29,
        ),
        act(
            'referee',
            cue('ly', -0.15),
            pose='recoil',
            gripR='open',
            wristR=-0.38,
            reaction='doubleTake',
            dur=0.54,
        ),
        act(
            'stuck',
            2.27,
            posture='stand',
            pose='shy',
            look=[-0.8, -0.51],
            mood='unsure',
            dur=0.52,
        ),
    ]
    reject['camera'] = [
        mark(0, 33.4, 13, -0.05, [-0.98, 2.56, 1.77], frame=(0.5, 0.43)),
        mark(1.93, 30.8, 11, -0.04, [-0.62, 2.54, 1.79], frame=(0.5, 0.43)),
        mark(2.24, 14.1, 9, 0.1, [0, -0.42, 0], 'face:stuck', (0.49, 0.39), cut=True),
        mark(END, 12, 8, 0, [0, 0, 0], 'face:stuck'),
    ]
    # Repeat a hand-to-cheek pose across a change of location.
    props['host'].update(pose='shy', wristL=2.8, wristR=-0.24, mood='unsure', look=[-0.8, -0.51])
    shots['dilemma']['match'] = link('stuck', 'host', 12, [0.49, 0.35])
    shots['dilemma']['acts'].append(act('host', 0.34, reaction='notice', dur=0.92))
    shots['ask']['acts'].append(act('huong', 1.68, reaction='relax', dur=0.9))
    # A child in the square follows the ornament with his eyes before applauding.
    film['props'].append(
        {
            'id': 'bin',
            'profile': 'bin',
            'character': 'Bin',
            'type': 'boy',
            'at': 'square',
            'standing': True,
            'dx': 2.86,
            'dy': 0.02,
            'dz': 1.12,
            'look': [-0.8, 0.45],
            'talk': False,
            'yaw': -0.32,
            'temperament': 'lively',
            'pose': 'idle',
            'color': '#b94936',
            'outfit': 'varsity',
            'mood': 'curious',
        }
    )
    hang = shots['hang']
    hang['cast'].append('bin')
    hang['background'] = [garland('pine', cue('treo', 0.19))]
    hang['moves'].append(advanced_demo.arrival('bin', 0.1, 0.9, 1.72, -0.74))
    hang['acts'] += [
        act(
            'bin',
            cue('treo', 0.2),
            pose='clasp',
            wristL=0.87,
            wristR=-0.87,
            look=[-0.68, 0.93],
            mood='delight',
            dur=0.31,
        ),
        act(
            'bin',
            1.32,
            pose='cheer',
            wristL=0.28,
            wristR=-0.28,
            reaction='laugh',
            dur=0.47,
        ),
    ]
    hang['camera'][1:] = [
        mark(0.84, 23.8, 11, 0.08, [0.22, 3.12, 1.4], frame=(0.5, 0.39)),
        mark(1.53, 26.8, 10, 0.16, [0.3, 3.07, 1.12], frame=(0.5, 0.42)),
        mark(END, 27.4, 9, 0.17, [0.32, 3.07, 1.12], frame=(0.5, 0.42)),
    ]
    give = shots['give']
    props['again'].update(look=[-0.73, -0.52], mood='delight', yaw=0, pose='idle', wristL=1.36)
    # Stay close to the eyes as the parcel leaves the frame.
    give['camera'][-2].update(dist=12.9)
    give['acts'].append(act('khoa', 2.06, handL=[-0.7, 1.22, 0.53], dur=0.44))
    shots['more']['acts'][0].update(look=[0.78, -0.61], dur=0.45)
    shots['more']['acts'].append(act('again', 0.04, turn=0.21, dur=0.39))
    give['acts'] += [act('khoa', 1.91, look=[-0.73, -0.52], reaction='notice', dur=0.64)]
    give['camera'][-1:] = [
        mark(2.07, 15.6, 9, -0.08, [0, -0.45, 0], 'face:khoa', (0.52, 0.39), cut=True),
        mark(END, 14.3, 8, -0.08, [0, 0, 0], 'face:khoa'),
    ]
    shots['more']['match'] = link('khoa', 'again', 11.7, [0.5, 0.41])
    shots['more']['camera'][1].update(dist=14.5, follow='face:again', target=[0.53, -0.69, 0.18])
    shots['more']['acts'].append(act('again', 1.52, reaction='laugh', dur=0.71))
    shots['happy']['items'].append('fir')
    shots['happy']['background'] = [garland('fir', 0.26)]
    shots['cart']['acts'].append(act('host', 1.21, reaction='laugh', dur=0.8))
    return film


def gym():
    film = advanced_demo.gym()
    _, shots = advanced_demo.tracks(film)
    film.update(
        cinematic=True,
        arc={
            'setup': beat('date', 'girl', 2.27, 'doubleTake', 0.79),
            'turn': beat('sting', 'mai', 0.24, 'wince', 0.83),
            'payoff': beat('high-five', 'friend', 1.37, 'laugh', 0.86),
        },
    )
    date = shots['date']
    # Leave the rail above the subtitle band until the insert on the hands.
    for key in date['camera'][:2]:
        key['frame'] = [0.5, 0.419]
    date['background'] = [birds(0.66, 1.12, 1.34, 10.68, -1)]
    date['acts'].append(act('boy', 4.68, reaction='holdSmile', dur=1.13))
    # The spotter steps forward when the first lift hurts. He checks
    # the second attempt and celebrates only when the lift succeeds.
    film['props'].append(
        {
            'id': 'spotter',
            'type': 'boy',
            'profile': 'nam',
            'character': 'nam',
            'role': 'gymer',
            'at': 'gym',
            'standing': True,
            'dx': 3.04,
            'dy': 0.225,
            'dz': -1.76,
            'scale': 0.88,
            'temperament': 'measured',
            'yaw': -0.42,
            'pose': 'idle',
            'lookAt': 'first',
            'color': '#21796a',
            'mood': 'calm',
            'talk': False,
        }
    )
    first = shots['first-rep']
    first['cast'].append('spotter')
    first['moves'] = [advanced_demo.arrival('spotter', 0.57, 0.92, 0.26, -1.47)]
    first['acts'] += [
        act('spotter', 0.58, pose='talk', wristR=-0.61, reaction='notice', dur=0.73),
        act(
            'spotter',
            1.4,
            pose='reachL',
            wristL=1.41,
            gripL='open',
            mood='worried',
            dur=0.44,
        ),
    ]
    first['camera'] = [
        mark(0, 23.6, 15, 0.12, [0.5, 2.76, 0], frame=(0.5, 0.44)),
        mark(END, 22.7, 10, 0.06, [0.47, 2.87, 0], frame=(0.5, 0.42)),
    ]
    repeat = shots['repeat']
    repeat['cast'].append('spotter')
    repeat['acts'] += [
        act(
            'spotter',
            0,
            lookAt='test',
            pose='idle',
            wristL=2.82,
            mood='curious',
            dur=0.35,
        ),
        act('spotter', 'tình trạng', posture='stoop', dur=0.52),
        act(
            'spotter',
            cue('lúc cầm', 0.27),
            posture='stand',
            pose='cheer',
            wristL=0.3,
            wristR=-0.3,
            mood='happy',
            reaction='relax',
            dur=0.77,
        ),
    ]
    repeat['camera'] = [
        mark(0, 22.8, 11, 0.09, [0.47, 2.87, 0], frame=(0.5, 0.42)),
        mark(1.8, 23.3, 12, 0.04, [0.42, 2.88, 0], frame=(0.5, 0.42)),
        mark(2.71, 22.8, 10, 0.02, [0.5, 2.9, 0], frame=(0.5, 0.42)),
        mark(2.77, 8.75, 9, 0.62, [0, 0.21, 0], 'handR:test', (0.5, 0.42), cut=True),
        mark(END, 8.45, 9, 0.71, [0, 0, 0], 'handR:test'),
    ]
    shots['grip']['match'] = link('try', 'test', 6.85, [0.5, 0.43], 'handR')
    shots['fingers']['match'] = link('test', 'solo', 8.45, [0.5, 0.43], 'handR')
    # Recall the earlier startled hand withdrawal for a fraction of a second.
    # Let Mai decide to return the gesture before the established contact.
    greet = shots['high-five']['acts']
    greet[0].pop('lookAt')
    greet[0].update(
        handL=[-0.22, 1.92, 0.69],
        wristL=0.61,
        mood='unsure',
        look=[-0.91, -0.42],
        dur=0.26,
    )
    greet[2].update(delay=0.34, dur=0.29, mood='resolve', lookAt='minh')
    greet.append(act('friend', 0.09, reaction='notice', dur=0.42))
    shots['high-five']['background'] = [birds(0.59, -0.61, -0.033, -1.17)]
    shots['cart']['acts'].append(act('guide', 1.18, reaction='relax', dur=0.77))
    return film


def edition(name, path=None):
    source = gym() if name == 'gym' else noel()
    source.pop('arc')
    source.update(
        inertia=True,
        soundDesign='natural',
        storyPath=path or ('connection' if name == 'gym' else 'discovery'),
    )
    if name == 'gym':
        _, scenes = advanced_demo.tracks(source)
        # Tag one palm only. The sound follows the end of the reach after retiming.
        contact = next(a for a in scenes['high-five']['acts'] if a.get('palmL') and a.get('handL'))
        contact['foley'] = 'palm'
    return source


def build(name, source, timeline, prefix='cinema6-'):
    film = compile_story(source, json.loads(timeline.read_text(encoding='utf-8-sig')))
    write(film['world']['kind'], prefix + name, film)
    (ROOT / f'films/world-review-{prefix}{name}/story.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2), encoding='utf8'
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--noel', action='store_true')
    parser.add_argument(
        '--edition',
        action='store_true',
        help='build the 6.10 studies in separate folders',
    )
    args = parser.parse_args()
    for name, source, timeline in [
        ('gym', gym, TIMELINE),
        ('noel', noel, advanced_demo.action_demo.TIMELINE),
    ]:
        if name == 'noel' and not args.noel:
            continue
        if args.edition:
            build(name, edition(name), timeline, 'cinema610-')
        else:
            build(name, source(), timeline)
