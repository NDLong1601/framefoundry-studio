"""Stage the city and mountain stories with timed vistas, using the same words and sound cues."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import argparse

import ensemble_demo
from advanced_demo import tracks
from cinema_demo import build
from noel_demo import TIMELINE as HOLIDAY
from story_demo import TIMELINE, cue


def gym():
    film = ensemble_demo.gym()
    _, shots = tracks(film)
    for name, t in [('callus', 0.12), ('repeat', cue('lúc cầm'))]:
        shots[name]['background'] = [{'kind': 'rail', 't': t}]
    shots['callus']['camera'][0].update(dist=24, pitch=11, azim=-0.28, target=[0.35, 2.96, 0])
    shots['date']['background'].append({'kind': 'crossing', 't': 0.1})
    shots['date']['camera'][0].update(dist=43, pitch=22, azim=-0.17, target=[-1.2, 2.46, 6.9])
    # Keep the low-angle payoff, trim the empty road below the first attempt.
    for key in shots['first-rep']['camera']:
        key.update(frame=[0.5, 0.48])
    for key in shots['repeat']['camera'][:3]:
        key.update(frame=[0.5, 0.5])
    shots['high-five']['camera'][-1].update(dist=43, azim=0.42, pitch=26, target=[0, 2.85, 0])
    return film


def noel():
    film = ensemble_demo.noel()
    _, shots = tracks(film)
    for name in ('invite', 'dilemma'):
        shots[name].setdefault('background', []).append({'kind': 'cable', 't': 0.28})
    invite = shots['invite']['camera']
    # Start square to the shopfront so the right edge of the sign stays
    # in frame while it folds down. Pick up An's movement after the reveal.
    shots['invite']['reveal'] = 0.46
    invite[0].pop('follow')
    invite[0].update(pitch=10, azim=-0.04, dist=41, target=[0.55, 3.65, 0])
    invite[1].update(pitch=10, target=[1.62, 2.96, -0.57])
    hang = shots['hang']
    hang['background'].append({'kind': 'market', 't': cue('treo', 0.34)})
    hang['camera'][2].update(dist=36, pitch=15, azim=0.2, target=[0.29, 3.42, 0.74])
    hang['camera'][3].update(dist=39.5, pitch=16, azim=0.24, target=[0.29, 3.38, 0.64])
    return film


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--noel', action='store_true')
    args = parser.parse_args()
    build('gym', gym(), TIMELINE, 'cinema7-')
    if args.noel:
        build('noel', noel(), HOLIDAY, 'cinema7-')
