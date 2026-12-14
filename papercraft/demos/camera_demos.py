"""Reproducible, silent Phase 2 cinematography studies. Does not write selection history."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import json
from camera_cues import resolve_cues
from world_demos import ROOT, demo, house_demo, write


def mark(t, dist, pitch, azim, target, follow=None, frame=(.5, .5), **options):
    key = dict(t=t, dist=dist, pitch=pitch, azim=azim, target=target, frame=list(frame), **options)
    if follow:
        key['follow'] = follow
    return key


def shot(at, start, end, *keys, **options):
    return dict(at=at, start=start, end=end, camera=list(keys), **options)


def reader():
    film = house_demo()
    # Identical endpoints across the first edit. Keep the walk and the book
    # animation on their original clock, including the final second of reading.
    def near(t):
        return mark(t, 14.6, 10, -.18, [0, 2.25, 0], 'reader', (.43, .43))
    def arrive(t):
        return mark(t, 10.4, 8, .22, [0, 2.22, 0], 'reader', (.48, .44), band=.32)
    film['shots'] = [
        shot('kitchen', 0, 2.6,
             mark(0, 66, 32, -.36, [0, 4, 0], at='home'),
             mark(.87, 43, 25, -.29, [0, 3.6, 1.5], at='home'),
             near(2.6), reveal=1.03),
        shot('kitchen', 2.6, 10.6,
             near(0),
             mark(1.54, 17.8, 11, -.19, [0, 2.22, 0], 'reader', (.39, .43)),
             mark(3.35, 19, 15, .09, [0, 2.17, 0], 'reader', (.38, .43)),
             mark(4.22, 20, 18, .16, [0, 2.22, 0], 'reader', (.47, .44), focus=[-.48, 3.05, -2.13], band=.25),
             mark(4.98, 19, 14, .13, [0, 2.22, 0], 'reader', (.42, .43)),
             mark(6.45, 16, 10, .04, [0, 2.32, 0], 'reader', (.39, .44)),
             arrive(8), continuous=True, crossRooms=True),
        shot('bedroom', 10.6, 12,
             arrive(0),
             mark(.7, 9.65, 11, .3, [0, .47, 0], 'book', (.55, .46), focus='book', band=.23),
             mark(1.4, 9.4, 13, .36, [0, .45, 0], 'book', (.55, .46), focus='book', band=.29), continuous=True),
    ]
    return film


def market():
    film = demo('xom-nho', number=2)
    film['shots'] = [
        shot('plaza', 0, 2.7,
             mark(0, 87, 39, -.16, [0, 3, -2]),
             mark(1.34, 53, 29, -.045, [0, 3, -9]),
             mark(2.7, 24, 17, .05, [1.38, 2.65, 1.6], at='market')),
        shot('market', 2.7, 9.3,
             mark(0, 24, 17, .05, [1.38, 2.65, 1.6]),
             mark(1.49, 19, 10, -.18, [0, 2.34, 1.6]),
             mark(2.45, 15, 8, -.28, [0, 2.45, 1.6]),
             mark(2.52, 6.3, 36, -.19, [0, .25, 0], 'market:item', cut=True, band=.3),
             mark(3.77, 5.9, 31, .05, [0, .23, 0], 'market:item', band=.27),
             mark(4.36, 6.3, 28, .12, [0, .28, 0], 'market:item', band=.3),
             mark(4.4, 16.6, 12, .19, [0, 2.15, 0], 'market:buyer', (.67, .44), cut=True),
             mark(6.6, 12.9, 9, .36, [0, 2.1, 0], 'market:buyer', (.45, .44)), continuous=True),
        shot('kitchen', 9.3, 12,
             mark(0, 9.7, 21, -.27, [3.9, 3.1, -3.62]),
             mark(.87, 13, 17, -.21, [2, 3.22, -3.6]),
             mark(2.7, 15, 11, -.58, [-1.06, 3.11, -2.6], focus=[-.48, 3.1, -2.1])),
    ]
    return film


def harbour():
    film = demo('bien-he', number=4)
    film['shots'] = [
        shot('plaza', 0, 6.6,
             mark(0, 26, 11, -.54, [0, 2.05, 0], 'boat:6', (.4, .49)),
             mark(1.8, 23, 9, -.27, [0, 2, 0], 'boat:6', (.4, .5)),
             mark(3.7, 36, 24, .13, [0, 1.64, 0], 'boat:6', (.46, .52)),
             mark(5, 62, 35, .32, [0, 1.3, 0], 'boat:6', (.56, .65)),
             mark(6.6, 99, 39, .42, [5, 2, 12])),
        shot('beach', 6.6, 9.4,
             mark(0, 35, 23, -.21, [0, 2.55, 0]),
             mark(1.6, 18, 12, -.13, [-.52, 2.13, 0]),
             mark(2.8, 16, 9, .1, [-.52, 2.16, 0])),
        shot('cafe', 9.4, 12,
             mark(0, 18.8, 12, .16, [0, 2.4, 0], 'cafe:coffee', (.55, .43)),
             mark(2.6, 48, 19, .025, [0, 3.92, 1.6])),
    ]
    return film


def gym():
    # An excerpt from the repository's existing X-Sport script. Read only the
    # timing data. The product photos, soundtrack and original film stay intact.
    film = demo('pho-nang')
    tl = json.loads((ROOT / 'examples/inputs/xsport-bao-tay-gym/timeline.json').read_text(encoding='utf-8-sig'))
    film['duration'] = 11.5
    film['env'] = tl['env'][:345]
    film['world']['gym'] = dict(roof=[[0, 1]], walls=[[0, 1]])
    film['props'] = [
        dict(id='coach', type='boy', role='gymer', pose='lift', standing=True, at='gym', dx=-1.21, dy=.22,
             holdL='dumbbell', holdR='dumbbell'),
        dict(id='palm', type='callusHand', mode='callus', at='gym', dx=1.46, dy=.23, dz=.25, scale=.8),
        dict(id='pad', type='scourPad', at='gym', dx=3.39, dy=.23, dz=1.4, yaw=-.2, scale=.91),
        dict(id='boy', type='boy', role='date', pose='reachR', at='park', color='#45698c',
             dx=-1.55, dz=6.35, talk=False),
        dict(id='girl', type='girl', role='date', pose='reachL', at='park', color='#e26274',
             dx=1.55, dz=6.35, talk=False),
        dict(id='brush', type='scrubBrush', at='park', dz=7.85, scale=.78),
    ]
    film['events'] = [dict(t=1.48, up=['palm']), dict(t=3.37, up=['pad']),
                      dict(t=4.25, up=['boy', 'girl']), dict(t=8.25, up=['brush']), dict(t=9.19, down=['brush'])]
    film['acts'] = [
        dict(id='coach', t=1.52, pose='inspectHand', mood='sad', holdL='none', holdR='none', dur=.35),
        dict(id='girl', t=7.04, pose='recoil', mood='shock', dur=.22),
        dict(id='boy', t=7.08, pose='recoil', mood='shock', dur=.25),
        dict(id='boy', t=9.35, pose='shy', mood='shy', dur=.32),
    ]
    film['shots'] = [
        shot('gym', 0, 4.8,
             mark(0, 31, 19, -.26, [0, 2.74, 0], 'prop:coach'),
             mark({'cue': 'ba tháng'}, 20, 13, -.13, [0, 2.7, 0], 'prop:coach'),
             mark({'cue': 'hai lòng'}, 19, 12, -.08, [0, 2.81, 0], 'prop:coach', (.4, .46)),
             mark({'cue': 'chai sần'}, 18.4, 13, .1, [-.85, 2.42, 0], 'prop:palm', (.55, .46)),
             mark(3.46, 18.1, 12, .12, [-1.2, 2.48, 0], 'prop:palm'),
             mark({'cue': 'miếng cước'}, 16.5, 21, -.24, [2.53, 2.17, .9], cut=True),
             mark(4.8, 16.2, 17, -.32, [2.52, 2, 1]), quiet=True),
        shot('park', 4.8, 11.5,
             mark(0, 29, 18, -.26, [0, 2.7, 6.3]),
             mark({'cue': 'nắm tay'}, 22, 11, -.12, [0, 2.6, 6.38]),
             mark(2.13, 19.5, 10, .08, [0, 2.6, 6.38]),
             mark({'cue': 'giật nảy'}, 12.4, 8, -.19, [0, 3.35, 0], 'prop:girl', (.56, .46), cut=True),
             mark(3.03, 13.8, 9, -.1, [0, 3.2, 0], 'prop:girl', (.58, .46)),
             mark({'cue': 'trúng'}, 21, 17, .14, [0, 2.45, 6.8]),
             mark({'cue': 'bàn chải'}, 19, 19, .14, [0, 2.19, 7.6]),
             mark(4.59, 19.5, 19, .14, [0, 2.2, 7.6]),
             mark(4.64, 11.4, 9, -.22, [0, 3.21, 0], 'prop:boy', (.55, .45), cut=True),
             mark(6.7, 10.4, 10, -.13, [0, 3.1, 0], 'prop:boy', (.53, .46)), quiet=True),
    ]
    return resolve_cues(film, tl)


STUDIES = {'gym': gym, 'reader': reader, 'market': market, 'harbour': harbour}


if __name__ == '__main__':
    for name, build in STUDIES.items():
        film = build()
        write(film['world']['kind'], 'camera-' + name, film)
