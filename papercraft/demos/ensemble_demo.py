"""Complete 6.7–6.9 on top of the earlier voice-directed 6.10 studies."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import argparse

from advanced_demo import tracks
from camera_demos import mark
from cinema_demo import build, edition, garland
from noel_demo import TIMELINE as HOLIDAY
from story_demo import END, TIMELINE, act, cue


def gym():
    film = edition('gym')
    props, shots = tracks(film)
    # Nam has his own routine until Mai struggles. His count comes back
    # when she tries the same exercise with a padded grip.
    first, repeat = shots['first-rep'], shots['repeat']
    for shot in (first, repeat):
        shot['acts'] = [a for a in shot['acts'] if a['id'] != 'spotter']
    props['spotter'].pop('lookAt')
    first['tasks'] = [{'id': 'spotter', 'kind': 'warmup', 'partner': 'first', 'on': 0.89}]
    first['moves'][0].update(t=0.91, dur=0.86)
    first['acts'] += [act('first', 1.02, mood='unsure', look=[0.88, -0.22], dur=0.34)]
    repeat['tasks'] = [{'id': 'spotter', 'kind': 'count', 'partner': 'test', 'on': cue('lúc cầm', 0.38)}]
    repeat['acts'] += [
        act('test', 1.36, lookAt='spotter', dur=0.37),
        act('test', 1.9, look=[0.1, 0.3], dur=0.29),
    ]
    # Use the strip of path between the west garden and bench, clear of the fountain.
    film['props'].append(
        {
            'id': 'runner',
            'type': 'boy',
            'at': 'park',
            'profile': 'khoa',
            'standing': True,
            'outfit': 'runner',
            'color': '#d28c43',
            'dx': -5.12,
            'dz': 7.52,
            'dy': 0.02,
            'scale': 0.68,
            'talk': False,
            'mood': 'calm',
            'look': [0.62, 0.06],
            'temperament': 'measured',
        }
    )
    date = shots['date']
    date['cast'].append('runner')
    date['camera'][0].update(target=[-0.96, 2.7, 6.3], dist=39)
    date['moves'] = [
        {'id': 'runner', 'style': 'run', 't': 0, 'dur': 1.68, 'from': [0, -5.72], 'to': [0, 0], 'steps': 9},
        {'id': 'runner', 'style': 'run', 't': 1.68, 'dur': 1.23, 'to': [-4, 0.1], 'steps': 7},
    ]
    # Start beside the pair and drop towards the weights on the second attempt.
    first['camera'] = [
        mark(
            0, 25.2, 12, -0.18, [0, -0.87, 0], 'face:first', (0.5, 0.41), partner='face:spotter', weight=0.39
        ),
        mark(
            END, 23.4, 7, -0.03, [0, -0.84, 0], 'face:first', (0.5, 0.42), partner='face:spotter', weight=0.36
        ),
    ]
    repeat['camera'][0].update(azim=-0.22, pitch=5)
    repeat['camera'][1].update(azim=-0.06, pitch=0)
    repeat['camera'][2].update(azim=0.14, pitch=-2)
    for m, roll in zip(shots['sting']['camera'], [-4, 0]):
        m.update(roll=roll)
    # A short reverse shot from behind Mai as Minh tries to hide his embarrassment.
    date['acts'].append(act('boy', 3.54, turn=0.78, dur=0.9))
    date['acts'].append(act('girl', 3.72, turn=-0.94, dur=0.85))
    for key in date['camera'][-2:]:
        key.update(shoulder='girl', dist=11.7, azim=-0.53, frame=[0.39, 0.4], target=[0, -0.32, 0])
    for label in ('grip', 'fingers'):
        shots[label]['match']['carryPose'] = 0.3
    return film


def noel():
    film = edition('noel')
    props, shots = tracks(film)
    # Show the colleague who will announce the budget preparing the party.
    invite = shots['invite']
    props['fir'].update(dx=-1.65)
    film['props'].append(
        dict(
            props['huong'],
            id='decorator',
            dx=0.45,
            dz=-0.65,
            yaw=-0.32,
            scale=0.91,
            pose='idle',
            talk=False,
            look=[-0.9, -0.41],
        )
    )
    invite['cast'].append('decorator')
    film['props'][-1].pop('lookAt', None)
    invite['tasks'] = [{'id': 'decorator', 'kind': 'lights', 'item': 'fir', 'on': 0.98, 'partner': 'an'}]
    invite['background'] = [dict(garland('fir', 0), persist=True)]
    invite['background'][0]['points'][0] = [0.61, 1.89, 0.22]
    invite['moves'].append({'id': 'decorator', 'style': 'walk', 't': 1.67, 'dur': 0.91, 'to': [1.7, -0.49]})
    invite['acts'].append(act('decorator', 2.04, posture='crouch', look=[0.84, -0.86], dur=0.55))
    invite['camera'][0].update(dist=33.4, azim=-0.22, target=[3.21, 2.41, -1.29])
    invite['camera'][1].update(dist=23.6, pitch=17, azim=-0.19, target=[1.6, 2.51, -0.57])
    invite['camera'][2].update(dist=25.8, azim=-0.22, target=[0.04, 2.7, 1.05])
    invite['camera'][3].update(azim=-0.07)
    # Keep the view on the two colleagues as the box changes hands.
    for key in shots['give']['camera'][:2]:
        key.update(follow='face:an', partner='face:khoa', target=[0, -0.93, 0], weight=0.5)
    shots['dilemma']['match']['carryPose'] = 0.31
    more = shots['more']
    film['props'].append(dict(props['seat'], id='sideSeat', dx=-4.02, dz=2.33))
    more['items'].append('sideSeat')
    more['match'].update(carryPose=0.34, keep={'exchange': 'gift', 'surface': 'sideSeat', 'put': 0.64})
    # Show the actual set-down, then open the calendar with the other hand.
    more['camera'][1].update(t=0.71, dist=21.9, pitch=8, azim=0.07, target=[0.55, -0.84, 0])
    more['camera'][2].update(t=0.75)
    more['acts'].append(act('again', 0.02, handL=[-0.72, 1.15, 0.55], dur=0.41))
    return film


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--noel', action='store_true')
    args = parser.parse_args()
    build('gym', gym(), TIMELINE, 'cinema611-')
    if args.noel:
        build('noel', noel(), HOLIDAY, 'cinema611-')
