"""Small, silent, reproducible study without any local product assets."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

from camera_demos import mark
from story import compile_story
from story_demo import END, act
from world_demos import demo, write


def study():
    film = demo('doi-thong', ['office', 'cabin', 'forest'], 3)
    film['duration'] = 7.4
    del film['shots']
    film['world'].update(time='day')
    film['props'] = [
        {
            'id': 'reader',
            'type': 'girl',
            'at': 'cabin',
            'profile': 'an',
            'standing': True,
            'temperament': 'reserved',
            'talk': False,
            'color': '#3e6f82',
            'dy': 0.21,
            'dx': -2.59,
            'dz': 2.02,
            'posture': 'sit',
            'look': [0.79, -0.55],
        },
        {
            'id': 'seat',
            'type': 'stool',
            'standing': True,
            'at': 'cabin',
            'dx': -4.62,
            'dy': 0.21,
            'dz': 1.81,
            'sway': 0,
        },
        {
            'id': 'calendar',
            'at': 'cabin',
            'type': 'adventBox',
            'legs': True,
            'standing': True,
            'dx': 1.12,
            'dy': 0.72,
            'dz': 1.4,
            'sway': 0,
            'openings': [
                {'day': 7, 't': 3.35, 'close': 5.41, 'by': 'reader', 'hand': 'R', 'hinge': 'bottom'}
            ],
        },
    ]
    film['scenes'] = [
        {
            'id': 'check',
            'at': 'cabin',
            'start': 0,
            'quiet': True,
            'cast': ['reader'],
            'items': ['seat', 'calendar'],
            'moves': [
                {
                    'id': 'reader',
                    'style': 'walk',
                    'steps': 3,
                    't': 1.15,
                    'from': [-2.03, 0.54],
                    'to': [0, 0],
                    'dur': 0.94,
                }
            ],
            'acts': [
                act('reader', 0.29, posture='stand', mood='curious', dur=0.68),
                act('reader', 2.21, turn=0.19, dur=0.48),
                act('reader', 2.55, pose='talk', wristR=-1.45, dur=0.44),
                act(
                    'reader',
                    4.1,
                    pose='clasp',
                    wristL=0.8,
                    wristR=-0.8,
                    mood='delight',
                    accent='laugh',
                    dur=0.36,
                ),
                act(
                    'reader', 6.14, pose='idle', wristR=-2.8, wristL=2.8, mood='relieved', turn=0, dur=0.55
                ),
            ],
            'camera': [
                mark(0, 18.3, 11, 0.37, [-3.83, 2.42, 2.19], frame=(0.5, 0.44)),
                mark(1.14, 21, 12, 0.24, [-3.53, 2.76, 2.19], frame=(0.5, 0.43)),
                mark(2.66, 28, 11, 0.07, [0.2, 2.85, 1.49], frame=(0.5, 0.43)),
                mark(2.71, 9.24, 10, 0.12, [-1.24, 3.03, 2.1], cut=True, frame=(0.5, 0.42)),
                mark(4.01, 8.7, 7, 0.03, [-1.24, 3.06, 2.1], frame=(0.5, 0.42)),
                mark(4.06, 14.6, 10, -0.08, [-1.87, 3.26, 2.1], cut=True, frame=(0.5, 0.43)),
                mark(6.14, 13.48, 9, 0.19, [-1.84, 3.19, 2.08], frame=(0.5, 0.43)),
                mark(END, 27.8, 14, 0.19, [0.15, 2.73, 1.93], frame=(0.5, 0.43)),
            ],
        }
    ]
    return compile_story(film, {'words': []})


if __name__ == '__main__':
    write('doi-thong', 'action-study', study())
