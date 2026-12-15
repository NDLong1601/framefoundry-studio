"""Cross-check turn, reach, transfer and visibility on the compiled film clock."""

import math

from cinema import check_cinema


def finite(n):
    return type(n) in (float, int) and math.isfinite(n)


def check_blocking(film):
    errors = []
    props = {p['id']: p for p in film.get('props', []) if p.get('id')}
    shots = film.get('shots', [])
    try:
        check_cinema(film, props, shots)
    except (TypeError, ValueError) as e:
        errors.append(str(e))
    used = set()
    spans = {}

    def reserve(pid, hand, start, stop, reason):
        reserved = spans.setdefault((pid, hand), [])
        for a, b, other in reserved:
            if max(start, a) < min(stop, b) - 1e-6:
                errors.append(f'{pid}.{hand} busy during {reason} and {other}')
        reserved.append((start, stop, reason))

    def shown(pid, item, start, end):
        actor = props.get(pid, {})
        if (
            actor.get('type') not in ('girl', 'boy')
            or actor.get('pose') == 'padCheck'
            or actor.get('at') != props[item].get('at')
        ):
            errors.append(f'{pid} cannot reach {item} at this station')
            return
        for s in shots:
            if not finite(s.get('start')) or not finite(s.get('end')):
                continue
            if s['end'] <= start or s['start'] >= end:
                continue
            if (
                s.get('at') != actor.get('at')
                or pid not in s.get('cast', props)
                or item not in s.get('items', props)
            ):
                errors.append(f'{pid} or {item} off screen during contact')

    for shot in shots:
        for key in shot.get('camera', []):
            if 'shoulder' not in key:
                continue
            observer = key['shoulder']
            target = key.get('follow')
            subject = target[5:] if isinstance(target, str) and target.startswith('face:') else None
            if (
                not film.get('acting')
                or observer == subject
                or any(
                    not isinstance(pid, str)
                    or pid not in shot.get('cast', props)
                    or props.get(pid, {}).get('type') not in ('girl', 'boy')
                    or props[pid].get('at') != shot.get('at')
                    for pid in (observer, subject)
                )
            ):
                errors.append('shoulder requires two visible actors at the same station')

    for ex in film.get('exchanges', []):
        if not isinstance(ex, dict) or not finite(ex.get('t')):
            continue
        for scene in shots:
            match = scene.get('match')
            if not errors and match and 'keep' in match and match['keep']['exchange'] == ex.get('id'):
                reserve(
                    match['to'].split(':')[1],
                    'R' if ex.get('reverse') else 'L',
                    scene['start'],
                    scene['start'] + match['keep']['put'] + 0.32,
                    'continued parcel',
                )
        for key, hand, a, b in [
            ('from', 'L' if ex.get('reverse') else 'R', ex.get('start', 0), ex['t'] + 0.51),
            ('to', 'R' if ex.get('reverse') else 'L', ex['t'] - 0.51, ex.get('end', film.get('duration'))),
        ]:
            if isinstance(ex.get(key), str) and finite(a) and finite(b):
                reserve(ex[key], hand, a, b, 'exchange')
    for act in film.get('acts', []):
        if 'turn' not in act:
            continue
        pid = act['id']
        angle, t, d = act['turn'], act.get('t'), act.get('dur', 0.48)
        if (
            not film.get('acting')
            or not finite(angle)
            or abs(angle) > math.pi
            or not finite(t)
            or not finite(d)
            or d < 0.18
            or t < 0
            or t + d > film['duration'] + 1e-6
        ):
            errors.append(f'{pid} invalid turn')
            continue
        reserve(pid, 'feet', t, t + d, 'turn')
    for mv in film.get('moves', []):
        if (mv.get('id'), 'feet') in spans and finite(mv.get('t')) and finite(mv.get('dur', 1)):
            reserve(mv['id'], 'feet', mv['t'], mv['t'] + mv.get('dur', 1), 'move')
    if 'advancedMotion' in film and (type(film['advancedMotion']) is not bool or not film.get('acting')):
        errors.append('advancedMotion needs acting and a boolean')
    for item, p in props.items():
        if 'grasp' not in p:
            continue
        g = p['grasp']
        if not isinstance(g, dict):
            errors.append(f'{item} invalid grasp')
            continue
        pid, hand, take, put = (g.get(k) for k in ('by', 'hand', 'take', 'put'))
        load = g.get('load', 0.35)
        if (
            not film.get('acting')
            or p.get('standing') is not True
            or p.get('type') in ('boy', 'girl', 'treeCharm', 'adventBox')
            or p.get('sway') != 0
            or (('from' in g) and (g.get('carried') or take == 0))
            or any(item in ev.get(side, []) for ev in film.get('events', []) for side in ('up', 'down'))
            or item in film.get('idle', {})
            or any(m.get('id') == item for m in film.get('moves', []))
            or not isinstance(pid, str)
            or pid not in props
            or hand not in ('L', 'R')
            or type(g.get('carried', False)) is not bool
            or not finite(take)
            or not finite(put)
            or (take != 0 and take < 0.43 and not g.get('carried'))
            or (g.get('carried') and not any(s.get('start') == take for s in shots))
            or (g.get('carried') and any(s['end'] == take and item in s.get('items', props) for s in shots))
            or put < take + 0.93
            or put + 0.43 > film['duration'] + 1e-6
            or (('handAngles' in g or 'offset' in g) and not film.get('handMotion'))
            or not finite(load)
            or not 0 <= load <= 1
            or g.get('grip', 'pinch') not in ('wrap', 'pinch', 'open')
            or any(
                not isinstance(v, list) or len(v) != 3 or not all(map(finite, v))
                for v in (g.get('anchor'), g.get('from', [0, 0, 0]), g.get('handAngles', [0, 0, 0]),
                          g.get('offset', [0, 0, 0]))
            )
            or ('offset' in g and not any(g['offset']))
        ):
            errors.append(f'{item} invalid grasp, timing or conflicting movement')
            continue
        a, b = take if g.get('carried') else max(0, take - 0.43), put + 0.43
        shown(pid, item, a, b)
        reserve(pid, hand, a, b, item)
    for box, p in props.items():
        if p.get('type') != 'adventBox' or not isinstance(p.get('openings'), list):
            continue
        for door in p['openings']:
            if not isinstance(door, dict) or not set(door).intersection(
                {'by', 'hand', 'carry', 'close', 'hinge'}
            ):
                continue
            pid, hand, t = door.get('by'), door.get('hand'), door.get('t')
            if (
                not film.get('acting')
                or door.get('hinge', 'left') not in ('left', 'bottom')
                or not isinstance(pid, str)
                or pid not in props
                or hand not in ('L', 'R')
                or not finite(t)
                or t < 0.53
                or t + 0.81 > film['duration']
            ):
                errors.append(f'{box} invalid handle or contact interval')
                continue
            if p.get('standing') is not True:
                errors.append(f'{box} needs standing for contact')
            shown(pid, box, t - 0.53, t + 0.81)
            reserve(pid, hand, t - 0.53, t + 0.81, box)
            if 'close' in door:
                end = door['close']
                if not finite(end) or end < t + 1.34 or end + 0.81 > film['duration']:
                    errors.append(f'{box} invalid closing time')
                else:
                    shown(pid, box, end - 0.53, end + 0.81)
                    reserve(pid, hand, end - 0.53, end + 0.81, 'close')
            if 'carry' not in door:
                continue
            k = door['carry']
            if not isinstance(k, dict):
                errors.append(f'{box} invalid carry')
                continue
            take, cut, place, item, to = [k.get(key) for key in ('take', 'cut', 'place', 'item', 'to')]
            if (
                not all(finite(v) for v in (take, cut, place))
                or take < t + 1.14 - 1e-6
                or ('close' in door and finite(door['close']) and door['close'] < take)
                or cut < take + 0.67
                or place < cut + 0.47
                or place + 0.43 > film['duration']
                or not any(s.get('start') == cut for s in shots)
            ):
                errors.append(f'{box} invalid carry timing or missing cut')
                continue
            if (
                not isinstance(to, str)
                or to not in props
                or not isinstance(item, str)
                or props.get(item, {}).get('type') != 'treeCharm'
                or props[item].get('standing') is not True
                or item in used
                or not props[pid].get('profile')
                or props[pid]['profile'] != props[to].get('profile')
                or props[pid].get('type') != props[to].get('type')
            ):
                errors.append(f'{box} carry needs one unique charm and matching profiles')
                continue
            used.add(item)
            shown(pid, box, take - 0.33, cut)
            shown(to, item, cut, place + 0.43)
            if any(s['start'] < cut and s['end'] > take and item not in s.get('items', props) for s in shots):
                errors.append(f'{item} missing before cut')
            reserve(pid, hand, take - 0.33, cut, 'pickup')
            reserve(to, hand, cut, place + 0.43, 'hang')
    for (pid, hand), windows in spans.items():
        if hand == 'feet' or pid not in props:
            continue
        for a, b, reason in windows:
            if reason == 'exchange':
                continue
            key = 'hold' + hand
            held = props[pid].get(key)
            for act in sorted(
                (v for v in film.get('acts', []) if v.get('id') == pid and key in v), key=lambda v: v['t']
            ):
                if act['t'] >= b:
                    break
                if act['t'] > a and held not in (None, 'none'):
                    break
                held = act[key]
            if held not in (None, 'none'):
                errors.append(f'{pid} needs a free hand for {reason}')
    return errors
