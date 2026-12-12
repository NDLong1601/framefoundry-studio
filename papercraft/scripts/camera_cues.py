"""Resolve spoken phrases to camera marks and acting beats without changing a timeline or audio."""
import argparse
from copy import deepcopy
import json
import math
from pathlib import Path
import re
import unicodedata


def tokens(text):
    return re.findall(r'\w+', unicodedata.normalize('NFC', text.casefold()))


def cue_resolver(timeline):
    words = [(token, word['s']) for word in timeline['words'] for token in tokens(word['w'])]
    text = [word for word, _ in words]

    def resolve(cue, start, end, label):
        phrase = tokens(cue.get('cue', ''))
        nth, offset = cue.get('nth', 1), cue.get('offset', 0)
        if not phrase or type(nth) is not int or nth < 1 or type(offset) not in (int, float):
            raise ValueError(f'{label} invalid cue {cue}')
        hits = [sec for n, (_, sec) in enumerate(words)
                if start <= sec < end and text[n:n+len(phrase)] == phrase]
        if len(hits) < nth:
            raise ValueError(f'{label} cannot find cue {cue}')
        return round(hits[nth-1] - start + offset, 6)

    return resolve


def resolve_cues(film, timeline):
    resolve = cue_resolver(timeline)
    result = deepcopy(film)
    # Acting cues stay on the film clock, even when the camera cuts.
    for i, act in enumerate(result.get('acts', []), 1):
        cue = act.get('t')
        if isinstance(cue, dict):
            act['t'] = resolve(cue, 0, film['duration'], f'Act {i}')
            if not 0 <= act['t'] < film['duration']:
                raise ValueError(f'Act {i} outside the film')
    for i, shot in enumerate(result['shots'], 1):
        start, end = shot['start'], shot['end']
        last = -1
        for key in shot.get('camera', []):
            cue = key.get('t')
            if isinstance(cue, dict):
                key['t'] = resolve(cue, start, end, f'Shot {i}')
            t = key.get('t')
            if (type(t) not in (int, float) or not math.isfinite(t) or t <= last
                    or (last < 0 and t != 0) or t > end-start+1e-7):
                raise ValueError(f'Shot {i} camera time {t} out of order or outside the action')
            last = t
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('timeline', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.output.resolve() in (args.source.resolve(), args.timeline.resolve()):
        parser.error('Output must differ from the source and timeline')
    try:
        inputs = [json.loads(p.read_text(encoding='utf-8-sig')) for p in (args.source, args.timeline)]
        ready = resolve_cues(*inputs)
    except (KeyError, TypeError, ValueError) as exc:
        parser.error(str(exc))
    args.output.write_text(json.dumps(ready, indent=2, ensure_ascii=False), encoding='utf-8')
