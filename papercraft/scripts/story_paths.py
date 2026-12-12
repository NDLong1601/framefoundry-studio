"""Cast spoken cues into three connected beats without moving a cut or a contact."""

from action_plan import suggest

# Candidate intent, target position in the voice, preferred reaction.
PATHS = {
    'contrast': (
        ('surprise hesitate', 0.17, 'doubleTake'),
        ('discover', 0.59, 'notice'),
        ('relief celebrate', 0.87, 'relax'),
    ),
    'discovery': (
        ('discover celebrate', 0.13, 'notice'),
        ('hesitate surprise', 0.38, 'wince'),
        ('discover relief', 0.75, 'relax'),
    ),
    'connection': (
        ('discover celebrate', 0.16, 'notice'),
        ('surprise hesitate', 0.36, 'holdSmile'),
        ('relief celebrate', 0.86, 'laugh'),
    ),
}
STAGES = ('setup', 'turn', 'payoff')


def framing(shot, at, duration, earliest):
    """Keep a two-person glance clear of inserts, even when the voice lands on the cut."""
    cuts = [shot['start'] + m['t'] for m in shot.get('camera', []) if m.get('cut')]
    windows = []
    for start, end in zip([shot['start'], *cuts], [*cuts, shot['end']]):
        marks = [m for m in shot.get('camera', []) if start <= shot['start'] + m['t'] < end]
        if any(m.get('dist', 20) < 15 or m.get('shoulder') for m in marks):
            continue
        start = max(start, earliest - 0.03)
        span = min(duration, end - start - 0.06)
        if span < 0.64:
            continue
        # Anticipate the invitation. A response can only follow its cause.
        t = max(start + 0.03, min(at, end - span - 0.03))
        if abs(t - at) <= 0.85:
            windows.append((abs(t - at), round(t, 6), round(span, 6)))
    return min(windows)[1:] if windows else None


def candidates(shot, cue, path, index, cast, busy, profile, cheers):
    intents, _, reaction = PATHS[path][index]
    if cue['intent'] not in intents.split():
        return
    if cue['cue'] in ('rát đỏ', 'phồng rộp'):
        reaction = 'wince'
    elif index < 2 and cue['intent'] == 'hesitate':
        reaction = 'holdSmile'

    at = round(cue['t'] + (0.15 if index == 2 else 0.04), 6)
    length = (0.78, 0.91, 0.88)[index]
    shared = path == 'connection' and index != 1
    if shared:
        earliest = shot['start'] if index == 0 else at
        if index == 2 and cue['intent'] == 'celebrate':
            earliest = min([at] + [t for t in cheers if shot['start'] <= t < at])
        window = framing(shot, at, length, earliest)
        if not window:
            return
        at, length = window
    else:
        length = min(length, round(shot['end'] - at - 0.03, 6))
        if length < 0.43:
            return

    def available(p):
        if not p.get('profile') or p.get('at') != shot.get('at'):
            return False
        return not any(
            a['id'] == p['id'] and at < a['t'] + a.get('dur', 0.28) + 0.08 and at + length + 0.08 > a['t']
            for a in busy
        )

    people = [cast[p] for p in shot.get('cast', cast) if available(cast[p])]
    for actor in people:
        role = actor['profile'], actor['type']
        if profile and role[0] != profile:
            continue
        for partner in people if shared else [None]:
            if partner and partner['profile'] == role[0]:
                continue
            act = {'id': actor['id'], 't': at, 'dur': length, 'reaction': reaction, 'arcStage': STAGES[index]}
            if partner:
                act['glanceAt'] = partner['id']
            elif path == 'contrast' and actor.get('temperament') and actor.get('pose') != 'padCheck':
                act['accent'] = ('think' if reaction == 'holdSmile' else 'recoil', 'think', 'release')[index]
            other = (partner['profile'], partner['type']) if partner else None
            yield role, other, {'scene': shot['id'], 'cue': cue['cue'], 'act': act}


def direct_path(film, timeline, cast, path, profile=None):
    """Choose a minimum-cost sequence across distinct shots for a recurring character."""
    if path not in PATHS or not film.get('cinematic'):
        raise ValueError('storyPath needs cinematic and a known path')
    duration = film['duration']
    busy = [a for a in film.get('acts', []) if 'reaction' in a]
    cheers = [a['t'] for a in film.get('acts', []) if a.get('pose') == 'cheer']
    cues = [c for c in suggest(timeline, end=duration) if c['cue'] not in ('bấm giỏ', 'nhấn giỏ', 'xem thử')]
    best = [{}, {}, {}]
    for shot in film['shots']:
        # Work backwards so no stage can consume a predecessor from its own shot.
        words = [c for c in cues if shot['start'] <= c['t'] < shot['end']]
        for i in (2, 1, 0):
            for cue in words:
                cost = abs(cue['t'] / duration - PATHS[path][i][1]) + (0.05 if cue['cue'] == 'nhưng' else 0)
                for role, other, entry in candidates(shot, cue, path, i, cast, busy, profile, cheers):
                    if i == 0:
                        prior = {(role, other): (0, [])}
                    else:
                        prior = best[i - 1]
                    for pair, (score, beats) in prior.items():
                        if pair[0] != role or (other and pair[1] != other):
                            continue
                        if score + cost < best[i].get(pair, (float('inf'),))[0]:
                            best[i][pair] = score + cost, beats + [entry]
    if not best[2]:
        raise ValueError(f'{path}: no connected arc for these spoken cues and visible cast, use manual arc')
    _, plan = min(best[2].values(), key=lambda x: x[0])
    film['storyBeats'] = []
    for entry in plan:
        act = entry['act']
        film.setdefault('acts', []).append(act)
        film['storyBeats'].append(dict(scene=entry['scene'], cue=entry['cue'], **act))
        if 'glanceAt' in act:
            # The partner reads the invitation before responding.
            film['acts'].append(
                {
                    'id': act['glanceAt'],
                    'glanceAt': act['id'],
                    't': round(act['t'] + 0.2, 6),
                    'dur': round(act['dur'] - 0.2, 6),
                    'reaction': 'relax' if act['arcStage'] == 'payoff' else 'notice',
                }
            )
