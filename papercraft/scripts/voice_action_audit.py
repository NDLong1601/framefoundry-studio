"""Compare Vietnamese word timestamps with visible props and scheduled action beats."""
import argparse
import json
from pathlib import Path

from action_plan import MODIFIERS, NEGATIVE, suggest
from camera_cues import tokens

# Only flag explicit cues. A generic product card is valid for detail inserts.
OBJECTS = {
    'quần kaki': {'trousers', 'pants', 'quan'},
    'nhận về cái quần': {'trousers', 'pants', 'quan'},
    'áo phao': {'product', 'jacket', 'coat', 'ao'},
    'đường chỉ': {'product', 'jacket', 'fabric', 'ao'},
    'khóa kéo': {'product', 'jacket', 'zipper', 'ao'},
    'điện thoại': {'phone', 'mobile'},
    'bấm đại': {'phone', 'mobile', 'cart'},
    'bấm bừa': {'phone', 'mobile', 'cart'},
    'mở nắp': {'product', 'bottle', 'cup', 'lid', 'coffeeBrew'},
    'mở hộp': {'product', 'box', 'giftBox', 'adventBox'},
}
ACTIONS = {
    'bấm giỏ': {'pointDown', 'pointCart', 'tapDown'},
    'nhấn giỏ': {'pointDown', 'pointCart', 'tapDown'},
    'bất ngờ': {'recoil', 'coverMouth', 'flinch', 'doubleTake', 'shock'},
    'giật mình': {'recoil', 'coverMouth', 'flinch', 'doubleTake', 'shock'},
    'vỗ tay': {'clapTwice', 'clasp'},
    'bấm đại': {'tapDown', 'point', 'reachR', 'reachL'},
}


def object_cues(words, phrases):
    seq = [(name, word['s']) for word in words for name in tokens(word['w'])]
    names = [name for name, _ in seq]
    for i, (_, t) in enumerate(seq):
        j = i-1
        while j >= 0 and names[j] in MODIFIERS:
            j -= 1
        if j >= 0 and names[j] in NEGATIVE and t-seq[j][1] < 1:
            continue
        for cue in phrases:
            parts = cue.split()
            if names[i:i+len(parts)] == parts and seq[i+len(parts)-1][1]-t < len(parts)*.65:
                yield t, cue


def matches(act, cue):
    if cue in ACTIONS:
        return any(act.get(k) in ACTIONS[cue] for k in
                   ('pose', 'gesture', 'reaction', 'mood', 'gripL', 'gripR') if isinstance(act.get(k), str))
    if act.get('pose') == 'idle' and not any(k in act for k in ('posture', 'handL', 'handR', 'reaction')):
        return False
    return any(k in act for k in ('pose', 'gesture', 'reaction', 'posture', 'handL', 'handR', 'gripL', 'gripR'))


def audit(film, timeline):
    if not timeline.get('words'):
        return ['voice: thiếu mốc lời thoại trong timeline']
    props = {p['id']: p for p in film['props']}
    actors = {k for k, p in props.items() if p['type'] in ('boy', 'girl')}
    rules = {(r['t'], r['cue']) for r in suggest(timeline, end=film['duration'])
              if r['cue'] != 'nhưng'}
    tags = {}
    for key, prop in props.items():
        values = prop.get('voiceTags', [])
        if not isinstance(values, list) or not all(isinstance(v, str) and tokens(v) for v in values):
            return [f'voice: {key} voiceTags phải là danh sách cụm từ']
        tags[key] = {' '.join(tokens(v)) for v in values}
    phrases = set(OBJECTS).union(*tags.values())
    cues = rules | set(object_cues(timeline['words'], phrases))
    issues = []
    # Also catch speech without any performance, even outside the vocabulary.
    for shot in film['shots']:
        lo, hi = shot['start'], shot['end']
        cast = set(shot.get('cast', actors))
        words = [w for w in timeline['words'] if lo <= w['s'] < hi]
        if not cast or len(words) < 3 or hi-lo < 1.5:
            continue
        beats = [*film.get('acts', []), *film.get('moves', [])]
        if any(a['id'] in cast and a['t'] < hi and a['t']+a.get('dur', 1 if 'gesture' in a else .28) > lo
               and ('to' in a or matches(a, '') or 'look' in a or 'mood' in a) for a in beats):
            continue
        if any(lo <= e['t'] < hi for e in film.get('exchanges', [])):
            continue
        if any(g and g['by'] in cast and g['take'] < hi and g['put'] > lo
               for g in (p.get('grasp') for p in props.values())):
            continue
        text = ' '.join(w['w'] for w in words[:6])
        gap = f'voice {words[0]["s"]:.2f}s {shot["id"]} “{text}”: có lời nhưng thiếu hành động'
        issues.append(gap)
    for t, cue in sorted(cues):
        shot = next((s for s in film['shots'] if s['start'] <= t < s['end']), None)
        if not shot:
            issues.append(f'voice {t:.2f}s “{cue}” nằm ngoài cảnh')
            continue
        # The first syllable may precede the cut. Count either side, not just the incoming shot.
        window = [shot]
        if shot['end']-t <= .2:
            window.extend(s for s in film['shots'] if s['start'] == shot['end'])
        cast = {actor for s in window for actor in s.get('cast', actors)}
        items = [p for s in window for key, p in props.items() if key not in actors
                 and (key in s['items'] if 'items' in s else p.get('at') == s.get('at'))]
        types = {p['type'] for p in items}
        label = f'voice {t:.2f}s {shot["id"]} “{cue}”'
        aliases = OBJECTS.get(cue, set())
        if cue in phrases and not any(
            p['type'] in aliases or set(tokens(p['id'].replace('_', '-'))) & aliases
            or cue in tags[p['id']] for p in items
        ):
            issues.append(f'{label}: thiếu đạo cụ tương ứng trong cảnh')
        if (t, cue) not in rules and cue not in ACTIONS:
            continue
        if cue in ('bấm giỏ', 'nhấn giỏ') and 'cart' in types:
            continue
        if not cast and items and cue not in ACTIONS:
            continue
        def near(a, default=.28):
            return shot['start'] <= a['t'] < window[-1]['end'] and a['t']-.45 <= t <= a['t']+a.get('dur', default)+.55
        acted = any(a['id'] in cast and near(a, 1 if 'gesture' in a else .28) and matches(a, cue)
                    for a in film.get('acts', []))
        if cue not in ACTIONS:
            acted |= any(near(m) for m in film.get('moves', []) if m['id'] in cast or any(m['id'] == p['id'] for p in items))
            acted |= any(near(e) for e in film.get('exchanges', []))
            acted |= any(g and g['by'] in cast and g['take']-.45 <= t <= g['put']+.45
                         for g in (p.get('grasp') for p in items))
        if not acted:
            issues.append(f'{label}: thiếu động tác phù hợp gần từ nhấn')
    return issues


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('film', type=Path)
    parser.add_argument('--timeline', type=Path)
    args = parser.parse_args()
    film = json.loads(args.film.read_text(encoding='utf-8-sig'))
    path = args.timeline or args.film.parent / film.get('timeline', 'timeline.json')
    if not path.is_file():
        parser.error(f'missing timeline: {path}')
    issues = audit(film, json.loads(path.read_text(encoding='utf-8-sig')))
    for issue in issues:
        print('  ' + issue)
    print(f'{args.film.parent.name}: {len(issues)} issues')
    return int(bool(issues))


if __name__ == '__main__':
    raise SystemExit(main())
