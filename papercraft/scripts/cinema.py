"""Compile expressive beats and cuts locked to the same point on screen."""

import math

REACTIONS = ('notice', 'doubleTake', 'holdSmile', 'wince', 'relax', 'laugh')
VISTAS = {
    'rail': ('pho-nang', ('gym',)),
    'crossing': ('pho-nang', ('park',)),
    'cable': ('doi-thong', ('office', 'cabin')),
    'market': ('doi-thong', ('square',)),
}


def finite(n):
    return type(n) in (int, float) and math.isfinite(n)


def vector(v, size):
    return isinstance(v, list) and len(v) == size and all(map(finite, v))


def arc(film, scenes, cast):
    """Resolve the three beats against their own scenes, before local cue resolution."""
    if 'arc' not in film:
        return
    plan = film.pop('arc')
    stages = ('setup', 'turn', 'payoff')
    if not isinstance(plan, dict) or set(plan) != set(stages):
        raise ValueError('arc needs setup, turn and payoff')
    previous = -1
    identity = None
    for stage in stages:
        key = plan[stage]
        if not isinstance(key, dict) or not isinstance(key.get('id'), str):
            raise TypeError('arc needs a performer')
        scene = key.pop('scene', None)
        index = next((i for i, s in enumerate(scenes) if s.get('id') == scene), -1)
        actor = cast.get(key['id'], {})
        profile = (actor.get('profile'), actor.get('type'))
        if index <= previous or not profile[0] or (identity and identity != profile):
            raise ValueError('arc needs ordered scenes and a consistent profile')
        if (
            set(key) - {'id', 't', 'reaction', 'dur'}
            or 't' not in key
            or key.get('reaction') not in REACTIONS
        ):
            raise ValueError('arc needs a reaction at each stage')
        previous = index
        identity = profile
        scenes[index].setdefault('acts', []).append(dict(key, arcStage=stage))


def connect(scene, previous):
    if 'match' not in scene:
        return
    match = scene['match']
    if (
        not previous
        or not isinstance(match, dict)
        or not previous.get('camera')
        or not scene.get('camera')
        or not finite(previous['camera'][-1]['t'])
        or abs(previous['camera'][-1]['t'] - (previous['end'] - previous['start'])) > 1e-6
    ):
        raise ValueError('match requires camera marks up to the preceding cut')
    frame = match.get('frame', [0.5, 0.4])
    dist = match.get('dist')
    if not vector(frame, 2) or any(v < 0.1 or v > 0.9 for v in frame) or not finite(dist) or dist <= 5:
        raise ValueError('match needs frame and distance')
    for mark, side in [(previous['camera'][-1], 'from'), (scene['camera'][0], 'to')]:
        if mark.get('shoulder') or mark.get('cut'):
            raise ValueError('match cannot replace a reverse angle or a cut')
        mark.update(follow=match.get(side), target=[0, 0, 0], frame=frame, dist=dist)
        mark.pop('focus', None)


def check_cinema(film, props, shots):
    if film.get('soundDesign', 'natural') not in ('natural', 'legacy'):
        raise ValueError('invalid soundDesign')
    for shot in shots:
        if type(shot.get('muteFoley', False)) is not bool:
            raise ValueError('muteFoley needs a boolean')
    if 'inertia' in film and (
        type(film['inertia']) is not bool or (film['inertia'] and not film.get('cinematic'))
    ):
        raise ValueError('inertia needs cinematic and a boolean')
    if 'cinematic' in film and (type(film['cinematic']) is not bool or not film.get('acting')):
        raise ValueError('cinematic needs acting and a boolean')
    for act in film.get('acts', []):
        if 'foley' in act and act['foley'] is not False:
            from foley import PALETTE

            if not isinstance(act['foley'], str) or act['foley'] not in PALETTE:
                raise ValueError('unknown foley')
        if 'glanceAt' in act and 'reaction' not in act:
            raise ValueError('glanceAt needs a reaction')
        if 'reaction' not in act:
            continue
        d = act.get('dur', 0.28)
        if (
            not film.get('cinematic')
            or act['reaction'] not in REACTIONS
            or not finite(d)
            or d < 0.23
            or 'gesture' in act
            or not finite(act.get('t'))
            or act['t'] < 0
            or act['t'] + d > film['duration'] + 1e-6
            or not isinstance(act.get('id'), str)
            or props.get(act.get('id'), {}).get('type') not in ('girl', 'boy')
        ):
            raise ValueError('invalid reaction or duration')
        active = next((s for s in shots if s['start'] <= act['t'] < s['end']), None)
        if (
            not active
            or act['id'] not in active.get('cast', props)
            or props[act['id']].get('at') != active.get('at')
        ):
            raise ValueError('reaction needs a visible performer')
        if 'glanceAt' in act:
            partner = act['glanceAt']
            if (
                not isinstance(partner, str)
                or partner == act['id']
                or props.get(partner, {}).get('type') not in ('girl', 'boy')
                or partner not in active.get('cast', props)
                or props[partner].get('at') != active.get('at')
                or act['t'] + d > active['end'] + 1e-6
            ):
                raise ValueError('glanceAt needs a visible partner')
    for i, s in enumerate(shots):
        for mark in s.get('camera', []):
            if not finite(mark.get('roll', 0)) or abs(mark.get('roll', 0)) > 8:
                raise ValueError('roll must be within eight degrees')
            if 'partner' in mark or 'weight' in mark:
                w = mark.get('weight', 0.5)
                if (
                    not finite(w)
                    or not 0 < w < 1
                    or 'shoulder' in mark
                    or not mark.get('follow')
                    or not isinstance(mark.get('partner'), str)
                    or mark['partner'] == mark['follow']
                ):
                    raise ValueError('invalid paired tracking')
                for ref in (mark['follow'], mark['partner']):
                    if not isinstance(ref, str):
                        raise TypeError('paired tracking needs named subjects')
                    joint, _, pid = ref.partition(':')
                    if joint in ('face', 'feet', 'handL', 'handR') and (
                        props.get(pid, {}).get('type') not in ('girl', 'boy')
                        or pid not in s.get('cast', props)
                        or props[pid].get('at') != s.get('at')
                    ):
                        raise ValueError('paired tracking needs visible actors')
        if 'match' in s:
            match = s['match']
            if (
                not i
                or not isinstance(match, dict)
                or s.get('continuous')
                or not film.get('acting')
                or set(match) - {'from', 'to', 'frame', 'dist', 'carryPose', 'keep'}
            ):
                raise ValueError('invalid match cut')
            role = None
            for shot, side, k in [(shots[i - 1], 'from', -1), (s, 'to', 0)]:
                ref = match.get(side)
                if not isinstance(ref, str) or not shot.get('camera'):
                    raise ValueError('match needs camera subjects')
                part, _, pid = ref.partition(':')
                prop = props.get(pid, {})
                identity = (part, prop.get('profile'), prop.get('type'))
                mark = shot['camera'][k]
                if (
                    not identity[1]
                    or identity[2] not in ('girl', 'boy')
                    or part not in ('face', 'handL', 'handR')
                    or pid not in shot.get('cast', props)
                    or prop.get('at') != shot.get('at')
                    or (k == -1 and abs(mark['t'] - (shot['end'] - shot['start'])) > 1e-5)
                    or 'shoulder' in mark
                    or 'partner' in mark
                    or mark.get('follow') != ref
                    or mark.get('target') != [0, 0, 0]
                    or mark.get('dist') != match.get('dist')
                    or mark.get('frame') != match.get('frame', [0.5, 0.4])
                    or (role and role != identity)
                ):
                    raise ValueError('match needs the same visible profile and joint across the cut')
                role = identity
            if 'carryPose' in match or 'keep' in match:
                span = match.get('carryPose')
                if (
                    not film.get('cinematic')
                    or not finite(span)
                    or not 0.15 <= span <= min(1, s['end'] - s['start'])
                ):
                    raise ValueError('carryPose needs a short cinematic transition')
            if 'keep' in match:
                keep = match['keep']
                if not isinstance(keep, dict) or role[0] != 'face':
                    raise ValueError('keep needs a matched face')
                surface = keep.get('surface')
                e = next((e for e in film.get('exchanges', []) if e.get('id') == keep.get('exchange')), None)
                put = keep.get('put')
                if (
                    not isinstance(keep.get('exchange'), str)
                    or not e
                    or e.get('item') != 'parcel'
                    or e.get('end') != s['start']
                    or e.get('to') != match['from'].split(':')[1]
                    or shots[i - 1].get('at') != s.get('at')
                    or not finite(put)
                    or not 0.48 <= put <= s['end'] - s['start'] - 0.32
                    or not isinstance(surface, str)
                    or props.get(surface, {}).get('type') != 'stool'
                    or not props[surface].get('standing')
                    or props[surface].get('at') != s.get('at')
                    or surface not in s.get('items', props)
                ):
                    raise ValueError('keep needs the received parcel and a visible stool')
        events = s.get('background', [])
        if not isinstance(events, list):
            raise TypeError('background must be a list')
        vista = None
        for e in events:
            if not isinstance(e, dict) or not finite(e.get('t')) or not 0 <= e['t'] < s['end'] - s['start']:
                raise ValueError('background cue outside shot')
            kind = e.get('kind')
            if isinstance(kind, str) and kind in VISTAS:
                world = film.get('world') or {}
                location, stations = VISTAS[kind]
                if vista:
                    raise ValueError(f'shot {s.get("id")} already has a {vista} vista')
                if set(e) != {'kind', 't'}:
                    raise ValueError(f'{kind} takes only kind and t')
                if (
                    not isinstance(world, dict)
                    or world.get('layout') != 'districts'
                    or world.get('life') == 'off'
                ):
                    raise ValueError(f'{kind} needs districts with life enabled')
                if world.get('kind') != location or s.get('at') not in stations:
                    raise ValueError(f'{kind} requires {location} at {" or ".join(stations)}')
                if kind == 'market' and e['t'] + 0.5 > s['end'] - s['start'] + 1e-6:
                    raise ValueError('leave at least 0.5 seconds for market lights')
                vista = kind
            elif kind == 'birds':
                if (
                    not vector(e.get('position'), 3)
                    or not finite(e.get('side', 1))
                    or e.get('side', 1) not in (-1, 1)
                ):
                    raise ValueError('invalid bird position or direction')
            elif e.get('kind') == 'lights':
                item = e.get('item')
                if (
                    not isinstance(item, str)
                    or item not in props
                    or item not in s.get('items', props)
                    or props[item].get('at') != s.get('at')
                    or props[item].get('type') in ('girl', 'boy')
                    or props[item].get('standing') is not True
                    or type(e.get('persist', False)) is not bool
                    or not isinstance(e.get('points'), list)
                    or not 1 <= len(e['points']) <= 48
                    or not all(vector(v, 3) for v in e['points'])
                ):
                    raise ValueError('lights need a visible prop and local points')
            else:
                raise ValueError('unknown background event')
