"""Build reproducible, silent review films in papercraft/films, outside production history."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import argparse
import json
from world_plan import ROOT, CAT, MAPS, anchors


def scene(key, start, end, dist, pitch, angle, y, z=0):
    return dict(at=key, start=start, end=end, dist=dist, pitch=pitch, azim=angle,
                target=[0, y, z], blur=6, band=0.73)


# Each neighbourhood has a different approach and a distinct rhythm.
VIEWS = {
    'pho-nang': ([142, 119], [37, 32], [.24, .09], (3, 6, 9)),
    'pho-thi': ([128, 106], [56, 41], [-.31, -.09], (2.5, 5.1, 9.2)),
    'xom-nho': ([108, 89], [41, 31], [.04, -.12], (2.4, 5.5, 9.1)),
    'lang-xanh': ([148, 117], [33, 27], [-.47, -.28], (3.2, 6, 8.8)),
    'bien-he': ([142, 116], [39, 33], [.45, .23], (2.6, 5.9, 9.1)),
    'doi-thong': ([134, 116], [26, 22], [-.14, .08], (2.9, 5.2, 8.9)),
    'khu-cong-nghiep': ([141, 110], [46, 32], [.57, .37], (2.9, 5.5, 9.6)),
    'khu-dan-cu': ([131, 106], [51, 38], [-.53, -.29], (2.6, 5.7, 8.7)),
}


def demo(name, sites=None, number=0):
    sites = sites or MAPS[name]['defaults']
    linked = name == 'khu-dan-cu' and all(k in CAT['domestic'] for k in sites)
    world = dict(kind=name, seed=19+number, sites=sites, sceneryOnly=True, life='full', time='day',
                 layout='districts', linkRooms=linked, style=CAT['styles'][number % len(CAT['styles'])])
    if name in ('xom-nho', 'doi-thong'):
        world.update(time='sunset', style='timber' if name == 'doi-thong' else 'heritage')
    if name == 'pho-thi':
        world.update(time='night', weather='rain')
    dist, pitch, angle, cuts = VIEWS[name]
    shots = [scene('plaza', 0, cuts[0], dist, pitch, angle, 4, -3)]
    if name == 'pho-nang':
        shots += [scene('canal', 3, 6, [29, 24], [23, 14], [-.23, -.09], 2),
                  scene('street', 6, 9, [48, 39], 21, [-.15, .12], 2.6),
                  scene('park', 9, 12, [42, 25], [32, 17], [.26, .02], 2.2, 3.4)]
        shots[1]['target'] = [[35, 2.3, -2], [36, 2.3, -2]]
    else:
        for i, (key, start, end) in enumerate(zip(sites, cuts, (*cuts[1:], 12))):
            wide = key in ('construction', 'port', 'mountain', 'forest')
            high = key in ('track', 'pool', 'pond', 'pitch', 'field', 'balcony', 'park', 'promenade')
            inside = key in CAT['domestic'] or key in ('warehouse', 'office', 'pharmacy', 'supermarket',
                'school', 'clinic', 'hospital', 'store', 'factory', 'workshop', 'gym')
            direction = (-1)**(number+i)
            shot = scene(key, start, end, [57, 38] if wide else [47, 32],
                         [43, 35] if high else [27, 17], [-.22*direction, .08*direction], 4.6 if wide else 2.6)
            if inside:
                reveal = i == 1
                shot.update(dist=[51 if reveal else 34, 22], pitch=[24 if reveal else 18, 12],
                            target=[0, 3.35, -.7], azim=[.22*direction, -.04*direction], blur=3)
                if reveal:
                    shot['reveal'] = .88
            if key == 'pharmacy':
                shot.update(azim=[-.14, -.32], target=[-.7, 3, 0])
            if key == 'kitchen':
                shot.update(target=[-1.5, 3.32, -2.12])
            if key == 'warehouse':
                shot.update(dist=[37, 29], target=[[-1, 3, 1], [1.88, 2.65, 1.73]])
            if key == 'workshop':
                shot.update(dist=[42, 32], target=[0, 3, 0])
            if key == 'bedroom':
                shot['target'] = [-1.7, 3.33, -1.18]
            if key == 'market':
                shot.update(dist=[32, 21], target=[0, 2.66, 1.36])
            if key == 'cafe':
                shot.update(target=[0, 3, 2], dist=[49, 32])
            if key == 'construction':
                shot.update(dist=[61, 26], target=[[0, 5.1, 0], [0, 2.44, 2]])
            shots.append(shot)
    return dict(duration=12, world=world, stations=anchors(name, sites, 'districts', linked), props=[], events=[],
                shots=shots, atmosphere=dict(motes=False))


def house_demo():
    film = demo('khu-dan-cu', ['home', 'kitchen', 'bedroom'])
    film['world'].update(style='heritage', time='sunset')
    shots = [
        scene('kitchen', 0, 2.6, [154, 99], [39, 31], [.12, .02], 3.3),
        scene('kitchen', 2.6, 10.6, [35, 32], [19, 16], [0, 0], 3),
        scene('bedroom', 10.6, 12, [32, 25], [16, 14], [0, .06], 3.32),
    ]
    shots[0]['reveal'] = 1.58
    shots[1]['target'] = [[-17.5, 3, 0], [16.1, 3.2, -.65]]
    shots[1]['crossRooms'] = True
    shots[2]['target'] = [[-1.4, 3.2, -.65], [-1.65, 3.3, -1.3]]
    film['shots'] = shots
    return film


def write(name, key, film):
    dest = ROOT / 'films' / ('world-review-' + key)
    dest.mkdir(exist_ok=True)
    template = (ROOT / 'examples/pho-nang/index.html').read_text(encoding='utf-8')
    (dest / 'index.html').write_text(template.replace('Phố Nắng', MAPS[name]['name']), encoding='utf-8')
    (dest / 'film.json').write_text(json.dumps(film, ensure_ascii=False, indent=2), encoding='utf-8')
    print(dest.name, ', '.join(film['world']['sites']))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--all-places', action='store_true')
    args = p.parse_args()
    used = set()
    for i, (name, entry) in enumerate(MAPS.items()):
        write(name, name, demo(name, number=i))
        used.update(entry['defaults'])
    write('khu-dan-cu', 'house', house_demo())
    if args.all_places:
        extra = [key for key in CAT['places'] if key not in used]
        for i in range(0, len(extra), 3):
            group = extra[i:i+3]
            group += [key for key in ('home', 'cafe', 'park') if key not in group][:3-len(group)]
            write('khu-dan-cu', str(i//3), demo('khu-dan-cu', group, i))
