"""A complete film using the existing X-Sport timeline and unchanged artwork."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json

from camera_demos import mark
from performance_demos import gym
from story import compile_story
from world_demos import ROOT, write

SOURCE = ROOT / 'films/xsport-bao-tay-gym'
TIMELINE = ROOT / 'examples/inputs/xsport-bao-tay-gym/timeline.json'
END = {'fraction': 1}


def cue(text, offset=0):
    return {'cue': text, 'offset': offset}


def act(pid, t, **options):
    return dict(id=pid, t=cue(t) if isinstance(t, str) else t, **options)


def draft():
    old = json.loads((SOURCE / 'film.json').read_text(encoding='utf-8-sig'))
    film = gym()
    for key in ('duration', 'env'):
        film.pop(key)
    del film['world']['sceneryOnly']
    film.update(product=old['product'], cover=old['cover'], timeline='../' + SOURCE.name + '/timeline.json')

    def image(name):
        return '../' + SOURCE.name + '/' + name

    film['product']['image'] = image('product-cut.png')
    film['stations'].update(quay={'x': -11, 'z': 41}, bridge={'x': 0, 'z': 33, 'y': 1.69})
    props = {p['id']: p for p in film['props']}
    for pid in ('coach', 'boy', 'girl'):
        props[pid].update(talk=False, character=props[pid]['profile'])

    # Keep the original date and the later celebration in matching screen order.
    def player(pid, name, x, **options):
        film['props'].append(
            dict(
                id=pid,
                profile=name,
                character=name,
                standing=True,
                at='gym',
                dx=x,
                dy=0.225,
                talk=False,
                role='gymer',
                type='girl' if name == 'mai' else 'boy',
                color='#d63e56' if name == 'mai' else '#243750',
                **options,
            )
        )

    weight = {'holdL': 'dumbbell', 'holdR': 'dumbbell', 'wristL': 0, 'wristR': 0}
    player('pull', 'mai', 0, pose='hang', mood='worried', wristL=0, wristR=0, gripL='wrap', gripR='wrap')
    player('first', 'mai', -0.3, pose='lower', mood='curious', **weight)
    player(
        'mai',
        'mai',
        -0.65,
        pose='inspectHand',
        mood='worried',
        look=[0.45, -0.9],
        wristR=-0.3,
        gripR='open',
    )
    player('test', 'mai', -0.3, gloves=True, pose='lower', look=[0.75, -0.85], mood='curious', **weight)
    player('minh', 'minh', -1.84, gloves=True, pose='flex', lookAt='friend', wristL=0.35, wristR=-0.35)
    player('friend', 'mai', 1.84, gloves=True, pose='wave', lookAt='minh', wristR=-0.4)
    player(
        'guide',
        'mai',
        2.48,
        gloves=True,
        look=[-0.85, -0.46],
        pose='clasp',
        wristL=0.79,
        wristR=-0.79,
        mood='curious',
    )

    def item(pid, kind, **fields):
        film['props'].append(dict(id=pid, type=kind, at='gym', standing=True, sway=0, **fields))

    # Match the centre of the rail to the hang pose, just behind the palm.
    item('bar', 'pullupBar', w=4.75, h=2.97 * 1.36 + 0.25, dy=0.225, dz=(-0.26 - 0.0444) * 1.36)
    item('sore', 'callusHand', mode='blister', dx=1.75, dy=0.23, scale=0.76)
    item('stand', 'pedestal', dx=-0.85, dy=0, scale=0.67, halo=True)
    item('pair', 'product', height=3.32, dx=-0.85, dy=1.15, dz=0.26)
    item('palmView', 'product', image=image('glove-palm.png'), height=4.04, dx=-1.37, dy=0.94, dz=0.33)
    item('layers', 'cushionStack', dx=1.49, dy=1.15, scale=0.68, yaw=-0.32)
    item('back', 'product', image=image('glove-back.png'), height=3.84, dy=1.05, dz=0.08)
    item('stretch', 'stretchRig', dy=3.06, dz=-0.45, radius=2.72, scale=0.9)
    item(
        'cart',
        'cart',
        text='Bấm giỏ hàng',
        stick=False,
        pointer='downLeft',
        dx=-0.56,
        dy=0.64,
        dz=2.01,
        scale=0.47,
    )
    # Preserve the 3.5 opening and tie the second reaction to the first.
    opening, date = film.pop('shots')
    for sh in (opening, date):
        sh.pop('end')
        sh['items'] = []
    opening.update(id='callus', cast=['coach'])
    date.update(id='date', start=cue('tới lúc'), cast=['boy', 'girl'])
    for a in film['acts']:
        if a['id'] == 'girl' and a.get('pose') == 'recoil':
            a['beat'] = 'withdraw'
        if a['id'] == 'boy' and a.get('pose') == 'inspectHand':
            a.pop('t')
            a.update(after='withdraw', delay=0.163)
    date['acts'] = [a for a in film['acts'] if a['id'] != 'coach']
    opening['acts'] = [a for a in film.pop('acts') if a['id'] == 'coach']
    for a in date['acts']:
        if 't' in a:
            a['t'] = round(a['t'] - 4.8, 6)
    date['camera'][-1].update(t=END, follow='face:boy', target=[0, -0.02, 0])
    date['camera'][-2].update(follow='face:boy', target=[0, -0.11, 0])
    for key in date['camera'][8:11]:
        key['frame'] = [0.5, 0.42]
    date['camera'][0].update(dist=37, pitch=25)
    date['camera'][2]['frame'] = date['camera'][3]['frame'] = [0.5, 0.44]
    # The oversized palm and scrubber must leave the floor before Mai returns.
    film['events'].append({'t': 5, 'down': ['palm', 'pad']})
    film['scenes'] = [opening, date]

    def scene(name, phrase, cast, items, camera, acts=(), **extra):
        film['scenes'].append(
            dict(
                id=name,
                start=cue(phrase),
                at='gym',
                quiet=True,
                cast=cast,
                items=items,
                camera=camera,
                acts=list(acts),
                **extra,
            )
        )

    scene(
        'first-rep',
        'nhất là',
        ['first'],
        [],
        [
            mark(0, 29, 19, 0.32, [0, 2.6, 0], 'prop:first', (0.49, 0.43)),
            mark(1.1, 18.8, 11, 0.21, [0, 2.8, 0], 'prop:first', (0.49, 0.43)),
            mark(END, 16, 8, -0.08, [0, 2.99, 0], 'prop:first', (0.49, 0.44)),
        ],
        [
            act('first', 0.23, pose='lift', mood='happy', dur=0.74),
            act('first', 1.02, pose='lower', dur=0.45),
            act('first', 'đẩy tạ', pose='lift', mood='pain', dur=0.4),
        ],
    )
    scene(
        'pull-up',
        'kéo xà',
        ['pull'],
        ['bar'],
        [
            mark(0, 12.35, 6, -0.22, [0, 4.08, -0.09], frame=(0.5, 0.41)),
            mark(END, 11.82, 5, -0.08, [0, 4.21, -0.08], frame=(0.5, 0.41)),
        ],
        [act('pull', 0, rise=0.39, mood='pain', dur=0.43), act('pull', 0.36, blink=True)],
    )
    scene(
        'sting',
        'tay rát',
        ['mai'],
        ['sore'],
        [
            mark(0, 15.1, 9, 0.25, [0.15, 3.12, 0.3], frame=(0.45, 0.42)),
            mark(END, 14.9, 12, -0.12, [0.32, 2.98, 0.37], frame=(0.47, 0.42)),
        ],
        [
            act('mai', 0.12, blink=True, mood='pain', posture='nod', dur=0.29),
            act('mai', 'phồng rộp', look=[0.92, -0.5], posture='stand', mood='shock', dur=0.26),
        ],
    )
    hero = ['stand', 'pair']
    scene(
        'discovery',
        'thì sắm',
        ['guide'],
        hero,
        [
            mark(0, 30.5, 20, -0.33, [0.43, 2.87, 0], frame=(0.5, 0.42)),
            mark(1.46, 24.2, 10, -0.1, [0.2, 2.94, 0], frame=(0.5, 0.42)),
            mark(END, 24.6, 9, 0.05, [0.2, 3.07, 0], frame=(0.5, 0.41)),
        ],
        [
            act('guide', 0.15, look=[-0.87, 0], mood='curious', posture='nod'),
            act('guide', 'đôi bao tay', pose='presentL', wristL=1.29, wristR=-2.81, gripL='open', dur=0.56),
            act('guide', 'X-Sport', mood='happy', posture='stand', look=[0, 0], gripL='point', dur=0.4),
            act('guide', 'này vào', look=[-0.76, -0.23], mood='glow', blink=True, dur=0.33),
        ],
        bursts=[{'t': cue('X-Sport'), 'at': 'gym', 'dx': -0.77, 'dy': 3.92, 'count': 18}],
    )
    scene(
        'padding',
        'lòng bàn tay của',
        [],
        ['palmView', 'layers'],
        [
            mark(0, 21.5, 9, 0.09, [-0.04, 3.04, 0.36], frame=(0.47, 0.42)),
            mark(0.98, 20, 15, -0.04, [-0.16, 3.08, 0.34], frame=(0.5, 0.41)),
            mark(END, 21.5, 18, -0.52, [0.14, 2.9, 0.31], frame=(0.51, 0.42)),
        ],
    )
    scene(
        'grip',
        'hỗ trợ',
        ['test'],
        [],
        [
            mark(0, 7.2, 18, -0.22, [0, 0.07, 0], 'handR:test', (0.49, 0.43), band=0.24),
            mark(END, 6.3, 11, 0.15, [0, 0.08, 0], 'handR:test', (0.5, 0.42), band=0.21),
        ],
        [
            act('test', 0, gripR=[0.74, 0.64, 0.72, 0.72, 0.8], dur=0.33),
            act('test', 'chống trơn', gripR='wrap', dur=0.28),
            act('test', 1.19, handR=[0.81, 1.87, 0.68], dur=0.68),
        ],
    )
    scene(
        'repeat',
        'và giảm',
        ['test'],
        [],
        [
            mark(0, 18.6, 12, 0.32, [0, 2.82, 0], 'prop:test', (0.48, 0.43)),
            mark(1.61, 16.9, 9, 0.09, [0, 3, 0], 'prop:test', (0.48, 0.43)),
            mark(END, 14.7, 8, -0.2, [0, 3.22, 0.1], 'prop:test', (0.5, 0.42)),
        ],
        [
            act('test', 0, look=[0, 0.08], pose='lift', dur=0.68),
            act('test', 'tình trạng', pose='lower', mood='calm', blink=True, dur=0.55),
            act('test', 'lúc cầm', pose='lift', mood='happy', dur=0.72),
            act('test', 'lạnh ngắt', mood='glow', dur=0.32),
        ],
    )
    scene(
        'fingers',
        'đã vậy',
        ['friend'],
        [],
        [
            mark(0, 11.7, 9, -0.31, [0, 0.25, 0], 'handR:friend', (0.5, 0.42)),
            mark(END, 5.25, 11, 0.38, [0, 0.09, 0], 'handR:friend', (0.5, 0.42), band=0.17),
        ],
        [
            act(
                'friend',
                0,
                handR=[1.11, 2.37, 0.8],
                look=[0.8, -0.58],
                wristR=-0.42,
                gripR='wrap',
                dur=0.42,
            ),
            act('friend', 'hở ngón', gripR='open', wristR=0.12, dur=0.4),
        ],
    )
    scene(
        'stretch',
        'cùng phần',
        [],
        ['back', 'stretch'],
        [
            mark(0, 21.7, 8, -0.17, [0, 3.32, 0], frame=(0.5, 0.38)),
            mark(1.24, 21.7, 12, 0.05, [0, 3.07, 0], frame=(0.5, 0.38)),
            mark(END, 22.6, 14, 0.21, [0, 3.07, 0], frame=(0.5, 0.38)),
        ],
    )
    # Answer the earlier flinch with a voluntary high five between the same two hands.
    scene(
        'high-five',
        'nên đeo',
        ['minh', 'friend'],
        [],
        [
            mark(0, 32.7, 23, -0.21, [0, 2.86, 0], frame=(0.5, 0.43)),
            mark(0.86, 21.9, 10, -0.06, [0, 3.21, 0], frame=(0.5, 0.44)),
            mark(1.01, 7.1, 13, 0.31, [0, 3.24, 0.63], cut=True, frame=(0.5, 0.42)),
            mark(1.35, 7.4, 10, 0.24, [0, 3.24, 0.63], frame=(0.5, 0.42)),
            mark(1.39, 20.3, 10, 0.12, [0, 3.13, 0], cut=True, frame=(0.5, 0.43)),
            mark(END, 29, 18, 0.21, [0, 2.83, 0], frame=(0.5, 0.43)),
        ],
        [
            act('friend', 0, pose='idle', lookAt='minh', wristR=-2.83, dur=0.45),
            act(
                'minh', 0.14, beat='invite', handR=[1.08, 2.27, 0.46], wristR=-0.53, gripR='open', dur=0.39
            ),
            {
                'id': 'friend',
                'after': 'invite',
                'delay': 0.23,
                'handL': [-0.98, 2.21, 0.46],
                'wristL': 0.53,
                'gripL': 'open',
                'dur': 0.34,
            },
            act('minh', 0.78, handR=[1.181, 2.39, 0.48], wristR=0, palmR=1.5708, dur=0.31),
            act('friend', 0.8, handL=[-1.181, 2.39, 0.48], wristL=0, palmL=-1.5708, dur=0.29),
            act('minh', 1.32, pose='cheer', palmR=0, wristR=-0.37, mood='glow', dur=0.49),
            act('friend', 1.36, pose='clasp', palmL=0, wristL=0.94, wristR=-0.94, mood='glow', dur=0.43),
        ],
        bursts=[{'t': 1.29, 'at': 'gym', 'dy': 3.52, 'count': 16}],
    )
    scene(
        'cart',
        'bấm giỏ',
        ['guide'],
        hero + ['cart'],
        [
            mark(0, 25.5, 12, 0.08, [0.24, 2.45, 0], frame=(0.5, 0.44)),
            mark(END, 24.5, 10, -0.05, [0.21, 2.5, 0], frame=(0.49, 0.44)),
        ],
        [
            act(
                'guide',
                0.02,
                pose='pointDown',
                gripL='point',
                wristL=2.5,
                mood='happy',
                look=[-0.9, -0.92],
                dur=0.4,
            ),
            act('guide', 'xem thử', look=[0, 0], mood='glow', dur=0.32),
        ],
    )
    # Keep the riverside product display clear of the bridge and its lamps.
    for sh in film['scenes']:
        if sh['id'] in ('discovery', 'padding', 'cart'):
            sh['at'] = 'quay'
        if sh['id'] in ('fingers', 'stretch', 'high-five'):
            sh.update(at='bridge', quiet=False)
        for b in sh.get('bursts', []):
            b['at'] = sh['at']
        for pid in sh['items'] + sh['cast']:
            part = next(p for p in film['props'] if p['id'] == pid)
            part['at'] = sh['at']
            if sh['at'] in ('quay', 'bridge') and pid in sh['cast']:
                part['dy'] = 0
    return film


def build():
    return compile_story(draft(), json.loads(TIMELINE.read_text(encoding='utf-8-sig')))


if __name__ == '__main__':
    source = draft()
    film = compile_story(source, json.loads(TIMELINE.read_text(encoding='utf-8-sig')))
    write('pho-nang', 'story-gym', film)
    (ROOT / 'films/world-review-story-gym/story.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2), encoding='utf-8'
    )
    for shot in film['shots']:
        print(shot['id'], shot['start'], shot['end'])
