"""Compile voice-timed scenes, actions and reactions to an ordinary film.json."""

import argparse
import json
import math
from copy import deepcopy
from pathlib import Path

from action_plan import infer
from blocking import check_blocking
from camera_cues import cue_resolver, resolve_cues
from cinema import arc, connect
from direction import direct
from ensemble import stage_tasks
from story_paths import PATHS, direct_path


def number(n):
    return type(n) in (float, int) and math.isfinite(n)


def compile_story(draft, timeline):
    film = deepcopy(draft)
    scenes = film.pop('scenes', None)
    if not isinstance(scenes, list) or not scenes or film.get('shots'):
        raise ValueError('provide scenes in place of shots')
    duration = film.get('duration', timeline.get('duration'))
    if not number(duration) or duration <= 0:
        raise ValueError('invalid duration')
    film.update(duration=duration, acting=True, shots=[])
    resolve = cue_resolver(timeline)
    cast = {p['id']: p for p in film['props'] if p['type'] in ('girl', 'boy')}
    for prop in film['props']:
        if isinstance(prop.get('grasp'), dict):
            for key in ('take', 'put'):
                if isinstance(prop['grasp'].get(key), dict):
                    prop['grasp'][key] = resolve(prop['grasp'][key], 0, duration, prop['id'])
        if prop['type'] == 'adventBox':
            for door in prop['openings']:
                if isinstance(door['t'], dict):
                    door['t'] = resolve(door['t'], 0, duration, prop['id'])
                if isinstance(door.get('close'), dict):
                    door['close'] = resolve(door['close'], 0, duration, prop['id'])
                if 'carry' in door:
                    for key in ('take', 'cut', 'place'):
                        if isinstance(door['carry'][key], dict):
                            door['carry'][key] = resolve(door['carry'][key], 0, duration, prop['id'])
    if 'storyPath' in film and 'arc' in film:
        raise ValueError('choose either storyPath or manual arc')
    arc(film, scenes, cast)
    identities, names, starts = {}, set(), []
    for pid, prop in cast.items():
        # A role may have different costumes and placements across a film.
        if 'character' in prop:
            role = prop.pop('character')
            look = (prop['type'], prop.get('profile'), prop.get('temperament'))
            if not role or not look[1] or identities.setdefault(role, look) != look:
                raise ValueError(f'{pid}: inconsistent profile for {role}')
    for scene in scenes:
        label = scene.get('id')
        if not isinstance(label, str) or not label or label in names:
            raise ValueError(f'missing or duplicate scene id {label}')
        names.add(label)
        t = scene.get('start')
        if isinstance(t, dict):
            t = resolve(t, 0, duration, label)
        if not number(t) or not 0 <= t < duration or (not starts and t != 0):
            raise ValueError(f'{label}: invalid start, first scene must start at zero')
        starts.append(t)
    film.setdefault('events', [])
    beats = {}
    fields = ('acts', 'moves', 'events', 'bursts', 'exchanges')
    for scene, start, end in zip(scenes, starts, starts[1:] + [duration]):
        label = scene['id']
        length = round(end - start, 6)
        if length <= 0.2:
            raise ValueError(f'{label}: scenes out of order or too short')
        if 'end' in scene:
            raise ValueError(f'{label}: end is determined by the next scene')
        scene.update(start=start, end=end)
        visible = scene.get('cast', list(cast))
        if not isinstance(visible, list) or any(pid not in cast for pid in visible):
            raise ValueError(f'{label}: unknown cast member')

        def local(value, label=label, start=start, end=end, length=length):
            if isinstance(value, dict) and 'fraction' in value:
                f = value['fraction']
                if len(value) != 1 or not number(f) or not 0 <= f <= 1:
                    raise ValueError(f'{label}: invalid fraction')
                return round(f * length, 6)
            if isinstance(value, dict):
                return resolve(value, start, end, label)
            return value

        if 'direction' in scene:
            infer(scene, timeline)
            direct(scene, length, local, cast)
        stage_tasks(scene, local, cast)
        for key in scene.get('camera', []):
            key['t'] = local(key.get('t'))
        if isinstance(scene.get('background'), list):
            for event in scene['background']:
                if isinstance(event, dict):
                    event['t'] = local(event.get('t'))
        connect(scene, film['shots'][-1] if film['shots'] else None)
        for field in fields:
            for action in scene.pop(field, []):
                pid = action.get('id')
                if (field == 'acts' or field == 'moves' and pid in cast) and pid not in visible:
                    raise ValueError(f'{label}: {pid} is off screen')
                if field == 'exchanges' and any(action.get(k) not in visible for k in ('from', 'to')):
                    raise ValueError(f'{label}: missing exchange partner')
                if 'delay' in action and 'after' not in action:
                    raise ValueError(f'{label}: delay needs an earlier beat')
                if 'after' in action:
                    cause = action.pop('after')
                    delay = action.pop('delay', None)
                    if (
                        field != 'acts'
                        or 't' in action
                        or cause not in beats
                        or not number(delay)
                        or delay <= 0
                    ):
                        raise ValueError(f'{label}: invalid reaction to {cause}')
                    t = round(beats[cause] + delay - start, 6)
                else:
                    t = local(action.get('t'))
                if not number(t) or not 0 <= t < length:
                    raise ValueError(f'{label}: {field} at {t} outside scene')
                if field == 'exchanges':
                    action.setdefault('start', start)
                    action.setdefault('end', end)
                action['t'] = round(start + t, 6)
                if 'beat' in action:
                    beat = action.pop('beat')
                    if field != 'acts' or not isinstance(beat, str) or not beat or beat in beats:
                        raise ValueError(f'{label}: invalid or duplicate beat {beat}')
                    beats[beat] = action['t']
                film.setdefault(field, []).append(action)
        film['shots'].append(scene)
    film = resolve_cues(film, timeline)
    if 'storyPath' in film:
        direct_path(film, timeline, cast, film['storyPath'], film.get('storyProfile'))
    for field in fields:
        if field in film:
            film[field].sort(key=lambda a: a['t'])
    errors = check_blocking(film)
    if errors:
        raise ValueError(errors[0])
    return film


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ['story', 'timeline', 'output']:
        parser.add_argument(key, type=Path)
    parser.add_argument('--path', choices=PATHS, help='replace the draft arc for this export only')
    args = parser.parse_args()
    if args.output.resolve() in (args.story.resolve(), args.timeline.resolve()):
        parser.error('output must differ from inputs')
    try:
        source, timeline = (
            json.loads(p.read_text(encoding='utf-8-sig')) for p in (args.story, args.timeline)
        )
        if args.path:
            source.pop('arc', None)
            source['storyPath'] = args.path
        film = compile_story(source, timeline)
    except (TypeError, ValueError, KeyError) as exc:
        parser.error(str(exc))
    args.output.write_text(json.dumps(film, ensure_ascii=False, indent=2), encoding='utf-8')
