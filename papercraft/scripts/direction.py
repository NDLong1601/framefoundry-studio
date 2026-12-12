"""Generate local performance keys around a single voice cue. No audio changes."""

import math

# anticipation, response, settlement, partner response, physical accent
INTENTS = {
    'hesitate': ('curious', 'forcedSmile', 'sheepish', 'unsure', 'think'),
    'surprise': ('happy', 'shock', 'unsure', 'worried', 'recoil'),
    'discover': ('curious', 'delight', 'resolve', 'happy', 'think'),
    'celebrate': ('resolve', 'delight', 'relieved', 'delight', 'laugh'),
    'relief': ('resolve', 'relieved', 'delight', 'happy', 'release'),
}
LAG = {'reserved': 0.24, 'lively': 0.14, 'measured': 0.31}


def direct(scene, length, local, cast):
    plan = scene.pop('direction')
    label = scene['id']
    if not isinstance(plan, dict) or set(plan) - {'lead', 'partner', 'on', 'intent', 'focus'}:
        raise ValueError(f'{label}: invalid direction')
    lead, partner = plan.get('lead'), plan.get('partner')
    ids = [lead] if partner is None else [lead, partner]
    for pid in ids:
        if (
            not isinstance(pid, str)
            or pid not in cast
            or pid not in scene.get('cast', cast)
            or lead == partner
            or cast[pid]['at'] != scene['at']
        ):
            raise ValueError(f'{label}: direction needs distinct visible actors at this station')
        if cast[pid].get('temperament') not in LAG:
            raise ValueError(f'{label}: missing temperament for {pid}')
    intent = plan.get('intent')
    if not isinstance(intent, str) or intent not in INTENTS:
        raise ValueError(f'{label}: unknown intent')
    before, hit, after, reply, accent = INTENTS[intent]
    focus = plan.get('focus')
    if 'focus' in plan and (
        not isinstance(focus, list)
        or len(focus) != 2
        or not all(type(v) in (int, float) and -1 <= v <= 1 for v in focus)
    ):
        raise ValueError(f'{label}: invalid focus')
    on = local(plan.get('on'))
    if (
        type(on) not in (float, int)
        or not math.isfinite(on)
        or on < 0
        or length - on < (0.78 if partner else 0.55)
    ):
        raise ValueError(f'{label}: leave time for the reaction')
    remaining = length - on
    lag = LAG[cast[partner]['temperament']] if partner else 0
    settle = min(0.9, remaining * 0.62)
    actions = scene.setdefault('acts', [])

    def add(who, t, dur, **opts):
        actions.append(dict(id=who, t=round(t, 6), dur=round(dur, 6), **opts))

    if on >= 0.21:
        add(lead, max(0, on - 0.38), min(0.24, on * 0.8), mood=before, **({'look': focus} if focus else {}))
    add(
        lead,
        on,
        min(0.31, settle * 0.8),
        mood=hit,
        accent=accent,
        **({'look': focus} if focus and on < 0.21 else {}),
    )
    if partner:
        add(
            partner,
            on + lag,
            min(0.36, remaining - lag),
            lookAt=lead,
            mood=reply,
            accent='laugh' if intent == 'celebrate' else 'think',
        )
    add(
        lead,
        on + settle,
        min(0.42, remaining - settle),
        mood=after,
        **({'lookAt': partner} if partner else {}),
    )
    if scene.get('camera'):
        return
    actor = cast[lead]

    def face(pid, t, dist, side, **extra):
        return dict(
            t=round(t, 6),
            dist=dist,
            pitch=8,
            azim=side * 0.17,
            target=[0, -0.36, 0],
            follow='face:' + pid,
            frame=[0.5 - side * 0.045, 0.42],
            **extra,
        )

    if not partner:
        scene['camera'] = [face(lead, 0, 11.5, 0), face(lead, length, 9.4, 0)]
        return
    other = cast[partner]
    x, x2 = actor.get('dx', 0), other.get('dx', 0)
    side = 1 if x2 > x else -1
    centre = [
        (x + x2) / 2,
        2.94 + (actor.get('dy', 0) + other.get('dy', 0)) / 2,
        (actor.get('dz', 0) + other.get('dz', 0)) / 2,
    ]
    distance = max(21, (abs(x - x2) + 3.1) * 3.25)

    def wide(t, d):
        return {
            't': round(t, 6),
            'dist': d,
            'pitch': 11,
            'azim': -0.09 * side,
            'target': centre,
            'frame': [0.5, 0.43],
        }

    # Keep both faces in view for quick responses. Longer beats have room for a reverse.
    if on < 0.65 or remaining < 1.55:
        scene['camera'] = [wide(0, distance + 4), wide(length, distance)]
    else:
        reverse = on + min(1.05, remaining * 0.5)
        scene['camera'] = [
            wide(0, distance + 4),
            wide(on - 0.05, distance),
            face(lead, on, 10.7, side, cut=True),
            face(lead, reverse - 0.05, 9.6, side),
            face(partner, reverse, 10.9, -side, cut=True),
            face(partner, length, 9.85, -side),
        ]
