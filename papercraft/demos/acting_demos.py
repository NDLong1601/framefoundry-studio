"""Three reproducible character animation studies. No edits to production media."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import json

import camera_demos as camera
from camera_cues import resolve_cues
from world_demos import ROOT, write


def gym():
    film = camera.gym()
    film['acting'] = True
    tl = json.loads((ROOT/'examples/inputs/xsport-bao-tay-gym/timeline.json').read_text(encoding='utf-8-sig'))
    props = {p['id']: p for p in film['props']}
    props['coach'].update(pose='lower', look=[0, .1])
    props['boy'].update(dx=-1.867, holdR='callus', dz=5.71, pose='idle', look=[.94, 0])
    props['girl'].update(dx=1.867, dz=5.71, pose='idle', look=[-.92, .09])
    # The couple are already upright at the park cut. An opening spring
    # rotating their whole rig would move the support shoe while they walk.
    for who in ('girl', 'boy'):
        props[who]['standing'] = True
    film['events'] = [e for e in film['events'] if 'boy' not in e.get('up', [])]
    film['moves'] = [
        dict(id='brush', t=9.402, dur=.035, to=[2.6, 0]),
        dict(id='girl', t=4.8, dur=.85, style='walk', **{'from': [1.16, 0]}, to=[0, 0]),
        dict(id='girl', t=7.06, dur=.44, style='walk', to=[.53, 0]),
    ]

    def beat(who, phrase, offset=0, **kw):
        return dict(id=who, t=dict(cue=phrase, offset=offset), **kw)

    film['acts'] = [
        beat('coach', 'đi tập', pose='lift', dur=.52),
        beat('coach', 'đúng', pose='lower', mood='pain', dur=.49),
        beat('coach', 'xong', -.19, look=[.64, -.96], mood='curious', dur=.17),
        beat('coach', 'hai lòng', -.12, pose='inspectHand', mood='sad', holdL='none', holdR='callus', dur=.414),
        beat('coach', 'chai sần', look=[.99, -.34], mood='shock', dur=.22),
        beat('coach', 'cứng', blink=True, mood='sad', dur=.31),
        beat('boy', 'hẹn hò', -.13, pose='reachR', handR=[1.315, 1.649, .601], dur=.61),
        beat('girl', 'hẹn hò', .01, look=[-.68, -.95], pose='reachL', handL=[-1.26, 1.492, .528], dur=.489),
        beat('boy', 'nắm tay', look=[.75, -.86], dur=.16),
        beat('girl', 'người yêu', mood='curious', dur=.34),
        beat('boy', 'mà', look=[.95, .04]),
        beat('girl', 'đối phương', mood='pain', blink=True, dur=.27),
        beat('girl', 'giật nảy', -.035, pose='recoil', mood='shock', look=[-.924, .14], dur=.203),
        beat('boy', 'giật nảy', .128, pose='inspectHand', mood='curious', look=[.362, -.89], dur=.428),
        beat('girl', 'mình', .08, pose='clasp', look=[-.87, -.52], mood='curious', dur=.441),
        beat('girl', 'trúng', look=[-.72, -.91], mood='sad', dur=.25),
        beat('boy', 'trúng', -.16, pose='presentR', mood='shock', look=[.93, -.45], dur=.29),
        beat('boy', 'thì nhục', -.062, blink=True, pose='shy', mood='shy', look=[-.63, -.89], dur=.36),
        beat('boy', 'đâu cho', .015, look=[.94, -.12], dur=.182),
        beat('boy', 'nha', .06, look=[0, 0], mood='sad', dur=.36),
    ]
    gym_marks = film['shots'][0]['camera']
    gym_marks[2].update(t=1.607, cut=True, dist=14.75, pitch=7, azim=.14)
    park = film['shots'][1]['camera']
    park[1].update(dist=23.2)
    park[2].update(dist=20.9)
    park[3].update(target=[0, 3.64, 0])
    for key in park[5:8]:
        key.update(dist=23, target=[.19, 2.55, 6.8])
    park[-2].update(dist=9.93, target=[0, 3.68, 0])
    park[-1].update(dist=9.18, target=[0, 3.75, 0])
    park[2:2] = [
        camera.mark(1.01, 5.7, 23, -.15, [0, 2.22, 6.46], cut=True, band=.19),
        camera.mark(1.57, 5.37, 17, .075, [0, 2.22, 6.46], band=.19),
        camera.mark(1.64, 21.5, 10, .04, [0, 2.6, 6.38], cut=True),
    ]
    return resolve_cues(film, tl)


def reader():
    film = camera.reader()
    film['acting'] = True
    # Leave room to brake before opening the book.
    walk, final = film['shots'][1:]
    for key in walk['camera']:
        key['t'] = round(key['t']*1.5, 5)
    walk['end'] = final['start'] = 14.6
    final['end'] = film['duration'] = 16.0
    return film


def market():
    film = camera.market()
    film['acting'] = True
    film['shots'][-1]['camera'] = [
        camera.mark(0, 7.63, 40, -.3, [-1.8, 3.59, -3.64], band=.29),
        camera.mark(.87, 14.5, 26, -.57, [-1, 3.55, -3.29]),
        camera.mark(2.7, 14.7, 14, -.47, [-.89, 3.25, -2.74], focus=[-.48, 3.66, -2.1]),
    ]
    return film


STUDIES = dict(gym=gym, reader=reader, market=market)
if __name__ == '__main__':
    for key, build in STUDIES.items():
        film = build()
        write(film['world']['kind'], 'acting-'+key, film)
