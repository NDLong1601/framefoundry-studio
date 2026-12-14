"""Phase 3.5 studies. Use stored timelines and leave all source media alone."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import json

from acting_demos import gym as base_gym, market, reader
from camera_demos import mark, shot
from world_demos import ROOT, demo, write


def gym():
    film = base_gym()
    props = {p['id']: p for p in film['props']}
    props['boy'].update(profile='minh', lookAt='girl')
    props['coach'].update(profile='minh', wristL=0, wristR=0)
    props['girl'].update(profile='mai', lookAt='boy')
    for p in [props['boy'], props['girl']]:
        p.pop('look')
    for a in film['acts']:
        pose = a.get('pose')
        if pose == 'reachR':
            a.update(wristR=-1.52, gripR='open')
        if pose == 'reachL':
            a.update(wristL=1.38, gripL='open')
        if pose == 'inspectHand':
            a.update(wristR=-.41, gripR='open', gripL='relax', wristL=2.48)
        if pose == 'recoil':
            a.update(wristR=-.12, wristL=.53, gripL='open', gripR='open')
        if pose == 'clasp':
            a.update(wristR=-.78, wristL=.78, gripL='relax', gripR='relax')
        if pose == 'presentR':
            a.update(wristR=-1.15)
        if pose == 'shy':
            a.update(wristR=-.4, wristL=1.34, gripR='relax')
    film['acts'].extend([
        dict(id='girl', t=5.805, gripL='wrap', dur=.32),
        dict(id='boy', t=5.87, gripR='pinch', dur=.31),
        dict(id='boy', t=6.48, lookAt='girl', dur=.23),
        dict(id='boy', t=10.1, handR=[.818,2.56,.448], dur=.26),
        dict(id='boy', t=10.56, handR=[.847,2.39,.481], dur=.29),
    ])
    return film


def wallet():
    film = demo('khu-dan-cu', ['school','promenade','clinic'], 2)
    place = 'promenade'
    film.update(acting=True, duration=12)
    film['props'] = [
        dict(at=place, id='lan', type='girl', profile='ba-lan', color='#773861', pants='#303759',
             standing=True, talk=False, posture='sit', mood='calm', dx=1.86, dz=-1.09, dy=.154),
        dict(at=place, id='an', type='girl', profile='an', color='#167873', pants='#243950',
             standing=True, talk=False, dx=-1.86, dz=-.89, dy=.154, yaw=.36, mood='worried',
             lookAt='lan', pose='talk'),
    ]
    film['moves'] = [
        {'id':'an', 't':1.41, 'dur':1.95, 'style':'run', 'from':[-4.13, .26], 'to':[0,0]},
    ]
    film['acts'] = [
        dict(id='lan',t=.105,gesture='search',dur=1.7),
        dict(id='an',t=0,handR=[.47,1.547,.581],dur=.12),
        dict(id='lan',t=1.83,lookAt='an',mood='curious',dur=.4),
        dict(id='an',t=3.11,handR=[.611,1.626,.663],mood='happy',dur=.48),
        dict(id='lan',t=3.51,posture='stand',pose='idle',dur=.72),
        dict(id='lan',t=4.27,look=[-.83,-.87],mood='worried',dur=.211),
        dict(id='an',t=4.37,pose='reachR',handR=[.703,1.708,.798],dur=.72),
        dict(id='lan',t=4.7,pose='reachL',handL=[-.996,1.708,.692],dur=.61),
        dict(id='an',t=5.06,look=[.85,-.69]),
        dict(id='lan',t=5.92,handL=[-.564,1.673,.654],gripL='wrap',mood='happy',dur=.61),
        dict(id='an',t=6,pose='idle',lookAt='lan',dur=.63),
        dict(id='lan',t=6.65,lookAt='an'),
        dict(id='lan',t=6.86,gesture='thanks',dur=1.72),
        dict(id='an',t=7.5,gesture='listen',dur=1.41),
        dict(id='an',t=8.82,gesture='greet',dur=1.94),
        dict(id='lan',t=9.43,gesture='greet',dur=2.23),
        dict(id='lan',t=11.34,mood='glow',dur=.37),
        dict(id='an',t=10.68,mood='glow',dur=.52),
    ]
    film['exchanges'] = [{'id':'purse', 'item':'wallet', 'from':'an','to':'lan','t':5.62}]
    film['shots'] = [shot(place, 0, 12,
        mark(0,18.5,15,.31,[0,2,0],'prop:lan',(.58,.42)),
        mark(1.72,11.2,8,.19,[0,2.72,0],'prop:lan',(.58,.44)),
        mark(1.78,18,9,.57,[0,2.36,0],'prop:an',(.34,.43),cut=True),
        mark(3.07,21,10,.29,[0,2.31,0],'prop:an',(.32,.43)),
        mark(3.59,22.7,10,-.07,[0,2.41,-1.05]),
        mark(4.97,21.3,9,-.17,[0,2.59,-1.05]),
        mark(5.035,7.25,24,-.14,[0,0,0],'exchange:purse',cut=True,band=.2),
        mark(6.35,8,16,.14,[0,.16,0],'exchange:purse',band=.18),
        mark(6.4,13.91,9,-.12,[0,3.07,0],'prop:lan',(.59,.44),cut=True),
        mark(7.69,14.9,10,-.18,[0,2.69,0],'prop:lan',(.57,.45)),
        mark(8.63,16,11,-.245,[0,3.15,0],'prop:lan',(.65,.44)),
        mark(8.69,22.49,8,.08,[0,2.73,-1.06],cut=True),
        mark(10.33,22.8,13,.155,[0,2.49,-1.06]),
        mark(12,38,26,.285,[0,2.66,-.67]),quiet=True)]
    return film


def neighbours():
    film = demo('bien-he', ['pharmacy','beach','track'], 4)
    film.update(acting=True, duration=16)
    film['shots'] = [
        shot('pharmacy', 0, 8,
             mark(0, 44, 25, -.08, [0,3.6,0]),
             mark(1.76, 20, 17, -.32, [-.57,2.73,-.84]),
             mark(3.28, 19.2, 16, -.42, [-.62,2.86,-.77]),
             mark(3.33, 8.2, 38, -.69, [0,.26,0], 'pharmacy:item', cut=True),
             mark(5.7, 9.2, 33, -.8, [0,.31,0], 'pharmacy:item'),
             mark(5.78, 19.55, 13, -.48, [-.84,2.68,-.64], cut=True),
             mark(8, 21, 13, -.54, [-.42,2.89,-.34]), reveal=.98),
        shot('beach', 8, 13,
             mark(0, 22, 16, -.19, [-.42,1.89,0]),
             mark(2, 16.8, 11, .05, [-.49,2.01,0]),
             mark(5, 17.4, 10, .231, [-.49,2.09,0])),
        shot('track', 13, 16,
             mark(0, 25, 23, .613, [0,2,0], 'track:jog'),
             mark(1.6, 16, 11, .415, [0,2,0], 'track:jog'),
             mark(3, 24, 15, .932, [0,2,0], 'track:jog')),
    ]
    return film


def cast_sheet():
    """Shoot each character and gesture against the same street and daylight."""
    film = demo('bien-he', number=4)
    film['world']['life'] = 'off'
    film.update(acting=True, duration=20, acts=[], shots=[])
    cast = json.loads((ROOT/'kit/cast.json').read_text(encoding='utf-8'))
    colors = ['#396398','#c64253','#1b7368','#7d3962','#295754',
              '#da8036','#e15b41','#fffcf1','#33736e','#b5443b']
    for i, (name, gesture) in enumerate(zip(cast['profiles'], cast['gestures'])):
        kind = 'girl' if name in ('mai','an','ba-lan','vy','huong') else 'boy'
        film['props'].append(dict(id=name, type=kind, at='beach', standing=True, talk=False,
                                  dx=-.87, dz=.66, dy=.015, color=colors[i], profile=name))
        film['acts'].append(dict(id=name,t=i*2+.38,gesture=gesture,dur=1.52))
        film['shots'].append(shot('beach',i*2,i*2+2,
             mark(0,15.6,8,.04,[0,2.65,0],'prop:'+name,band=.22,blur=10),quiet=True,cast=[name]))
    return film


STUDIES = dict(gym=gym, wallet=wallet, market=market, reader=reader, neighbours=neighbours)

if __name__ == '__main__':
    for name, make in {**STUDIES,'profiles':cast_sheet}.items():
        film = make()
        write(film['world']['kind'], 'cast-'+name, film)
