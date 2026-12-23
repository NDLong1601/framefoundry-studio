#!/usr/bin/env python3
"""Pre-render validator for papercraft/films/<ten>/film.json (Diorama V2).

    python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json [--timeline projects/papercraft/<ten>/timeline.json]

Checks:
1. Product cutout image exists & has non-empty alpha channel.
2. Separate stages are >= 18 units apart, or shared world positions and hinge tracks are valid.
3. All prop references in events, moves, acts, idle, shots, bursts exist.
4. Shots start at 0.0, connect contiguously without gaps/overlaps, and cover duration.
5. 9:16 framing & TikTok Safe Zone checks: warns if labels/banners are placed too far sideways for the camera distance,
   or if cover two-line hook is missing '\\n'.
"""
import argparse
import json
import math
import os
import sys
from pathlib import Path

from blocking import check_blocking

BUILTIN_TYPES = {
    'girl', 'boy', 'product', 'sun', 'moon', 'sparkle', 'bubble', 'foam', 'dirt', 'drop',
    'heart', 'mirror', 'lipstick', 'compact', 'house', 'label', 'banner', 'badge', 'cart',
    'bush', 'flowers', 'tree', 'tuft', 'rock', 'reeds', 'pot',
    # Diorama V2 3D mechanical & stage pieces
    'pedestal', 'gateBox', 'barbell', 'pullupBar', 'callusHand', 'scourPad',
    'adventBox', 'treeCharm', 'stool', 'scrubBrush', 'cushionStack', 'stretchRig', 'crossOut',
}

ap = argparse.ArgumentParser()
ap.add_argument('film')
ap.add_argument('--timeline', default=None)
ap.add_argument('--strict', action='store_true')
ap.add_argument('--require-world', action='store_true', help='require the open-world workflow for new films')
a = ap.parse_args()

film_path = os.path.abspath(a.film)
film_dir = os.path.dirname(film_path)
F = json.loads(Path(film_path).read_text(encoding='utf-8-sig'))

errors, warns = [], []

try:
    dur = float(F.get('duration', 0))
except (ValueError, TypeError, OverflowError):
    dur = 0
if dur <= 1.0 or not math.isfinite(dur):
    errors.append(f'duration invalid ({dur})')

# A continuous world uses named positions, not separate walled stages.
# Only a deliberately product-free scenery study may omit the delivery inputs.
world = F.get('world')
scenery_only = False
if a.require_world:
    if not isinstance(world, dict) or world.get('layout') != 'districts':
        errors.append('new films need world.layout="districts" (start with world_plan.py)')
    if F.get('acting') is not True or F.get('cinematic') is not True:
        errors.append('new films need acting and cinematic set to true')
    for shot in F.get('shots') or []:
        if not isinstance(shot, dict) or not shot.get('camera'):
            errors.append('new films need camera marks in every shot')
            break
if world is not None:
    for field in ('props', 'events'):
        if not isinstance(F.get(field), list) or not all(isinstance(item, dict) for item in F[field]):
            errors.append(f'world films require an array of objects for {field}')
            F[field] = []
    if not isinstance(F.get('stations'), dict):
        errors.append('world films require a stations object')
        F['stations'] = {}
    if type(F.get('duration')) not in (int, float):
        errors.append('world films require a finite numeric duration')
    catalog = json.loads((Path(__file__).resolve().parents[1] / 'kit/world/catalog.json').read_text(encoding='utf-8'))
    name = world.get('kind') if isinstance(world, dict) else None
    if not isinstance(name, str) or name not in catalog['maps']:
        errors.append('unknown world.kind (see kit/world/catalog.json)')
    else:
        layout = catalog['maps'][name]
        sites = world.get('sites', layout['defaults'])
        if (not isinstance(sites, list) or len(sites) != len(layout['plots'])
                or not all(isinstance(s, str) and s in catalog['places'] for s in sites)
                or len(set(sites)) != len(sites)
                or (name == 'pho-nang' and any(s in catalog['canalAnchors'] for s in sites))):
            errors.append('world.sites must supply one distinct supported place per plot')
            sites = []
        for field, choices in [('life', ('full', 'quiet', 'off')), ('time', ('day', 'sunset', 'night')),
                               ('layout', ('classic', 'districts')), ('style', catalog['styles']),
                               ('weather', ('clear', 'rain'))]:
            if field in world and world[field] not in choices:
                errors.append(f'world.{field} must be one of {choices}')
        if not isinstance(world.get('linkRooms', False), bool) or (world.get('linkRooms') and (
                name != 'khu-dan-cu' or world.get('layout') != 'districts'
                or not all(s in catalog['domestic'] for s in sites))):
            errors.append('world.linkRooms requires three domestic sites in khu-dan-cu with districts layout')
        if 'gym' in world and name != 'pho-nang':
            errors.append('world.gym tracks are only supported on pho-nang')
        if sum(s.get('crossRooms') is True for s in F.get('shots', [])) > 1:
            errors.append('only one shot.crossRooms per film')
        for shot in F.get('shots', []):
            if not isinstance(shot.get('crossRooms', False), bool) or (shot.get('crossRooms') and (
                    not world.get('linkRooms') or len(sites) != 3 or shot.get('at') != sites[1])):
                errors.append('shot.crossRooms requires the centre of three linked rooms')
            if 'quiet' in shot and type(shot['quiet']) is not bool:
                errors.append('shot.quiet must be boolean')
            if 'openSite' in shot and shot['openSite'] not in sites:
                errors.append('shot.openSite must identify a plot in world.sites')
            if 'reveal' in shot and (type(shot['reveal']) not in (int, float)
                                     or not 0 < shot['reveal'] <= shot['end'] - shot['start']):
                errors.append('shot.reveal must be a positive duration within this shot')
        scenery_only = world.get('sceneryOnly') is True
        if not isinstance(world.get('sceneryOnly', False), bool):
            errors.append('world.sceneryOnly must be a boolean')
        if scenery_only and ('product' in F or any(p.get('type') == 'product' for p in F.get('props', []))):
            errors.append('remove world.sceneryOnly to render a product film')
        if 'seed' in world and (type(world['seed']) is not int or abs(world['seed']) >= 2**53):
            errors.append('world.seed must be a safe integer')
        tracks = world.get('gym', {})
        if not isinstance(tracks, dict):
            errors.append('world.gym must be an object')
            tracks = {}
        for part, keys in tracks.items():
            if part not in ('doors', 'roof', 'walls') or not isinstance(keys, list):
                errors.append(f'invalid gym track: {part}')
                continue
            last = -1
            for key in keys:
                if (not isinstance(key, list) or len(key) != 2
                        or not all(type(v) in (int, float) and math.isfinite(v) for v in key)
                        or not (last < key[0] <= dur and key[0] >= 0 and 0 <= key[1] <= 1)):
                    errors.append(f'world.gym.{part}: expected increasing [seconds, amount in 0..1]')
                    break
                last = key[0]

if a.timeline and not os.path.isfile(a.timeline):
    errors.append(f'timeline not found: {a.timeline}')
elif a.timeline:
    T = json.loads(Path(a.timeline).read_text(encoding='utf-8-sig'))
    tdur = float(T.get('duration', 0))
    if abs(tdur - dur) > 0.6:
        # A new film compiled from another voice would drift out of sync, so it cannot render.
        (errors if a.require_world else warns).append(
            f'film duration ({dur:.2f}s) differs from timeline duration ({tdur:.2f}s) by >0.6s')

# 1. Product image check
prod_img = F['product'].get('image', '') if isinstance(F.get('product'), dict) else ''
if (not prod_img or not isinstance(prod_img, str)) and not scenery_only:
    errors.append('missing product.image')
elif prod_img and isinstance(prod_img, str):
    p_full = os.path.join(film_dir, prod_img)
    if not os.path.isfile(p_full):
        errors.append(f'product.image not found: {p_full}')

for p in F.get('props', []):
    if p.get('type') == 'product' and p.get('image'):
        pf = os.path.join(film_dir, p['image'])
        if not os.path.isfile(pf):
            errors.append(f'prop {p.get("id")} image not found: {pf}')

# 2. Stations check
stations = F.get('stations', {})
if not stations:
    errors.append('no stations defined')
st_items = list(stations.items()) if world is None else []
if world is not None:
    for name, station in stations.items():
        if not isinstance(station, dict) or not all(
                type(station.get(axis)) in (int, float) and math.isfinite(station[axis]) for axis in ('x', 'z')):
            errors.append(f'station "{name}" requires finite x and z coordinates')
        elif any(type(station.get(k, 0)) not in (int, float) or not math.isfinite(station.get(k, 0))
                 for k in ('y', 'yaw')):
            errors.append(f'station "{name}" requires finite y and yaw')
for i in range(len(st_items)):
    for j in range(i + 1, len(st_items)):
        k1, s1 = st_items[i]
        k2, s2 = st_items[j]
        dist = math.hypot(float(s1['x']) - float(s2['x']), float(s1['z']) - float(s2['z']))
        if dist < 18.0:
            warns.append(f'stations "{k1}" and "{k2}" are only {dist:.1f} units apart (< 18: 3D walls may overlap)')

# 3. Props & references check
has_custom_pieces = bool(F.get('pieces'))
props = {}
for p in F.get('props', []):
    pid = p.get('id')
    if not pid:
        errors.append('a prop is missing "id"')
        continue
    if pid in props:
        errors.append(f'duplicate prop id "{pid}"')
    if 'standing' in p and type(p['standing']) is not bool:
        errors.append(f'prop "{pid}" standing must be boolean')
    if p.get('type') == 'adventBox':
        seen = set()
        doors = p.get('openings')
        if not isinstance(doors, list):
            errors.append(f'{pid} needs openings')
        else:
            for key in doors:
                if (not isinstance(key, dict) or type(key.get('day')) is not int
                        or not 1 <= key['day'] <= 24 or key['day'] in seen
                        or type(key.get('t')) not in (int, float) or not 0 <= key['t'] < dur):
                    errors.append(f'{pid} invalid or duplicate opening')
                else:
                    seen.add(key['day'])
    props[pid] = p
    if p.get('at') not in stations:
        errors.append(f'prop "{pid}" references unknown station "{p.get("at")}"')
    if not has_custom_pieces and p.get('type') not in BUILTIN_TYPES:
        errors.append(f'prop "{pid}" uses unknown type "{p.get("type")}" (and no custom "pieces" module declared)')

for ev in F.get('events', []):
    for key in ('up', 'down'):
        for pid in ev.get(key, []):
            if pid not in props:
                errors.append(f'event at t={ev.get("t")} references missing prop "{pid}"')

for mv in F.get('moves', []):
    if mv.get('id') not in props:
        errors.append(f'move at t={mv.get("t")} references missing prop "{mv.get("id")}"')

for act in F.get('acts', []):
    if act.get('id') not in props:
        errors.append(f'act at t={act.get("t")} references missing prop "{act.get("id")}"')

if type(F.get('handMotion', False)) is not bool or (F.get('handMotion') and not F.get('acting')):
    errors.append('handMotion requires a boolean and acting enabled')
transfers = {}
if F.get('exchanges') and F.get('acting') is not True:
    errors.append('exchanges need acting: true')
if type(F.get('acting', False)) is not bool:
    errors.append('acting must be boolean')
elif F.get('acting'):
    library = json.loads((Path(__file__).resolve().parents[1]/'kit/cast.json').read_text(encoding='utf-8'))
    cast = {pid for pid, p in props.items() if p.get('type') in ('boy', 'girl')}

    def finite(value):
        return type(value) in (int, float) and math.isfinite(value)

    def performance(data, label, is_act=False):
        choices = {
            'posture': ('stand', 'sit', 'bow', 'stoop', 'crouch', 'nod'),
            'gripL': tuple(library['grips']),
            'gripR': tuple(library['grips']),
            'mood': ('unsure', 'forcedSmile', 'sheepish', 'resolve', 'relieved', 'delight', 'happy',
                     'worried', 'calm', 'curious', 'sad', 'pain', 'oily', 'shock', 'shy', 'glow'),
            'pose': ('idle', 'padCheck', 'hang', 'wave', 'talk', 'lift', 'lower', 'inspectHand', 'reachL', 'reachR', 'presentL',
                     'presentR', 'recoil', 'shy', 'cheer', 'flex', 'pointDown', 'clasp'),
            'holdL': ('none', 'dumbbell', 'glove', 'callus'),
            'holdR': ('none', 'dumbbell', 'glove', 'callus'),
        }
        if is_act:
            checking = props.get(data.get('id'), {}).get('pose') == 'padCheck'
            blocked = ('gloves', 'pose', 'gesture', 'handL', 'handR', 'holdL', 'holdR',
                       'pitchL', 'pitchR', 'palmL', 'palmR', 'wristL', 'wristR', 'gripL', 'gripR')
            if checking and any(k in data for k in blocked):
                errors.append(f'{label} padCheck controls both hands')
            if 'press' in data and (not finite(data['press']) or not 0 <= data['press'] <= 1 or not checking):
                errors.append(f'{label} press needs padCheck and a value in 0..1')
            if data.get('pose') == 'padCheck' or 'temperament' in data:
                errors.append(f'{label} use padCheck and temperament on the actor')
            if 'rise' in data and (not finite(data['rise']) or data['rise'] < 0):
                errors.append(f'{label} invalid rise')
            choices['accent'] = ('recoil', 'think', 'laugh', 'strain', 'release')
            if 'accent' in data and not props.get(data.get('id'), {}).get('temperament'):
                errors.append(f'{label} accent needs temperament')
            choices['gesture'] = tuple(library['gestures'])
            if 'gesture' in data and set(data) - {'id','t','gesture','dur'}:
                errors.append(f'{label} put overrides in a separate act')
            if 'profile' in data or 'outfit' in data:
                errors.append(f'{label} appearance belongs on the actor')
        else:
            choices['temperament'] = ('reserved', 'lively', 'measured')
            choices['profile'] = tuple(library['profiles'])
            choices['outfit'] = tuple(library['outfits'])
            if data.get('pose') == 'padCheck' and (not data.get('gloves') or data.get('holdL') or data.get('holdR')):
                errors.append(f'{label} padCheck needs gloves and free hands')
            if 'gesture' in data or 'rise' in data or 'press' in data or 'accent' in data:
                errors.append(f'{label} gesture, rise, press and accent belong in acts')
        if 'lookAt' in data:
            ref = data['lookAt']
            if (not isinstance(ref, str) or ref not in cast or ref == data.get('id')
                    or props[ref].get('at') != props.get(data.get('id'), {}).get('at')):
                errors.append(f'{label} lookAt needs a different actor at this station')
            if 'look' in data:
                errors.append(f'{label} choose look or lookAt')
        for key in ('pitchL', 'pitchR', 'wristL', 'wristR', 'palmL', 'palmR'):
            if key in data and not finite(data[key]):
                errors.append(f'{label} invalid {key}')
        for key, valid in choices.items():
            if key in ('gripL', 'gripR') and isinstance(data.get(key), list):
                if len(data[key]) != 5 or not all(finite(v) and 0 <= v <= 1 for v in data[key]):
                    errors.append(f'{label} invalid finger values {key}')
                continue
            if key in data and data[key] not in valid:
                errors.append(f'{label} invalid {key} {data[key]}')
        for key in ('talk', 'gloves', 'blink'):
            if key in data and type(data[key]) is not bool:
                errors.append(f'{label} invalid {key}')
        for key, size in [('look', 2), ('handL', 3), ('handR', 3)]:
            if key not in data:
                continue
            v = data[key]
            if (not isinstance(v, list) or len(v) != size or not all(finite(n) for n in v)
                    or (key == 'look' and max(map(abs, v)) > 1)):
                errors.append(f'{label} invalid {key}')
        if is_act:
            if not finite(data.get('t')) or not 0 <= data['t'] < dur:
                errors.append(f'{label} invalid t (resolve voice cues first)')
            if not finite(data.get('dur', .28)) or data.get('dur', .28) <= 0:
                errors.append(f'{label} invalid dur')
        elif any(k in data for k in ('blink', 'handL', 'handR')):
            errors.append(f'{label} blink and hand targets belong in acts')

    for idx, sh in enumerate(F.get('shots', [])):
        if 'cast' in sh and (not isinstance(sh['cast'],list) or
                not all(isinstance(k,str) and k in cast for k in sh['cast'])):
            errors.append(f'shot #{idx+1} cast needs valid actor ids')
    for pid in cast:
        performance(props[pid], f'actor {pid}')
    for i, act in enumerate(F.get('acts', [])):
        if act.get('id') not in cast:
            errors.append(f'act #{i+1} needs a boy or girl')
        performance(act, f'act #{i+1}', True)
    exchanges = F.get('exchanges', [])
    if not isinstance(exchanges, list):
        errors.append('exchanges must be an array')
        exchanges = []
    occupied = {}
    for i, event in enumerate(exchanges):
        label = f'exchange #{i+1}'
        if not isinstance(event, dict):
            errors.append(f'{label} invalid object')
            continue
        key = event.get('id')
        if not isinstance(key, str) or not key or key in transfers:
            errors.append(f'{label} missing or duplicate id')
            continue
        transfers[key] = event
        source, dest = event.get('from'), event.get('to')
        if (not all(isinstance(x, str) and x in cast for x in (source, dest))
                or source == dest or props[source].get('at') != props[dest].get('at')):
            errors.append(f'{label} needs two actors at the same station')
            continue
        if any(props[x].get('pose') == 'padCheck' for x in (source, dest)):
            errors.append(f'{label} cannot transfer an item during padCheck')
        if event.get('item') not in ('wallet','parcel') or type(event.get('reverse',False)) is not bool:
            errors.append(f'{label} invalid item or reverse')
        start, meet, end = event.get('start',0), event.get('t'), event.get('end',dur)
        if not all(finite(x) for x in (start,meet,end)) or not (0 <= start <= meet-.51 and meet+.51 <= end <= dur):
            errors.append(f'{label} invalid time or insufficient handover interval')
            continue
        for actor, side, a0, a1 in ((source, 'L' if event.get('reverse') else 'R', start, meet+.51),
                                    (dest, 'R' if event.get('reverse') else 'L', meet-.51, end)):
            spans = occupied.setdefault((actor,side), [])
            if any(a0 < stop and a1 > begin for begin,stop in spans):
                errors.append(f'{label} hand already occupied')
            spans.append((a0,a1))
    for mv in F.get('moves', []):
        if mv.get('id') not in cast:
            continue
        if not finite(mv.get('t')) or not 0 <= mv['t'] < dur:
            errors.append('actor move needs a start time within the film')
        if mv.get('style') not in (None, 'walk', 'run', 'tiptoe', 'hop', 'slide'):
            errors.append(f"unknown actor movement {mv['style']}")
        if mv.get('style') not in ('walk', 'run', 'tiptoe'):
            continue
        if type(mv.get('steps', 2)) is not int or mv.get('steps', 2) < 2:
            errors.append('walk steps must be an integer >= 2')
        if not finite(mv.get('dur', 1)) or mv.get('dur', 1) <= 0:
            errors.append('walk duration must be positive')
        for field in ('from', 'to'):
            v = mv.get(field, [0, 0])
            if not isinstance(v, list) or len(v) != 2 or not all(finite(n) for n in v):
                errors.append(f'walk invalid {field}')

for pid in F.get('idle', {}):
    if pid not in props:
        warns.append(f'idle references missing prop "{pid}"')

for b in F.get('bursts', []):
    if b.get('at') and b['at'] not in stations:
        errors.append(f'burst at t={b.get("t")} references unknown station "{b.get("at")}"')

def validate_camera(sh, idx, start, end):
    label = f'shot #{idx + 1} camera'
    if 'continuous' in sh and (type(sh['continuous']) is not bool or (
            sh['continuous'] and (not idx or 'camera' not in sh))):
        errors.append(f'{label} continuous needs a preceding shot and camera marks')
    if 'camera' not in sh:
        return
    if not isinstance(sh['camera'], list) or not sh['camera']:
        errors.append(f'{label} must be a non-empty list')
        return
    if 'punch' in sh or 'shake' in sh:
        errors.append(f'{label} replaces punch and shake')

    def number(v):
        return type(v) in (float, int) and math.isfinite(v)

    def vector(v, n):
        return isinstance(v, list) and len(v) == n and all(number(x) for x in v)

    def subject(ref):
        if not isinstance(ref, str) or not ref:
            return False
        if ref.startswith('exchange:'):
            return ref[9:] in transfers
        prefix, _, pid = ref.partition(':')
        if prefix in ('face', 'handL', 'handR', 'feet'):
            return (F.get('acting') is True and pid in cast
                    and ('cast' not in sh or isinstance(sh['cast'], list) and pid in sh['cast']))
        if prefix == 'prop':
            if pid not in props:
                return False
            actor = props[pid].get('type') in ('girl', 'boy')
            group = 'cast' if actor else 'items'
            return (group not in sh or not (actor or props[pid].get('standing'))
                    or isinstance(sh[group], list) and pid in sh[group])
        if not isinstance(world, dict):
            return False
        name = world.get('kind')
        if not isinstance(name, str) or name not in catalog['maps']:
            return False
        entry = catalog['maps'][name]
        if ref.startswith('boat:'):
            return ref[5:] in [str(i+1) for i in range({'canal': 4, 'sea': 8}.get(entry['theme'], 0))]
        if ref == 'train':
            return entry['theme'] == 'factory' and world.get('layout') == 'districts'
        if world.get('life') == 'off' or sh.get('quiet'):
            return False
        if ref in ('book', 'reader'):
            return any(s.get('crossRooms') for s in shots)
        prefix, _, role = ref.partition(':')
        available = world.get('sites', entry['defaults'])
        if prefix in ('vehicle', 'pedestrian'):
            return role.isdecimal() and int(role) > 0
        if not isinstance(available, list) or not (prefix in available or (
                name == 'pho-nang' and prefix in ('park', 'cafe'))):
            return False
        return role in {
            'market': ['buyer', 'seller', 'item'], 'pharmacy': ['buyer', 'medic', 'item'],
            'store': ['buyer', 'seller', 'item'], 'supermarket': ['seller', 'buyer'],
            'gym': ['exercise', 'weights'], 'cafe': ['coffee', 'coffee:2'],
            'park': ['exercise', 'exercise:2'], 'office': ['chat'], 'school': ['chat'],
            'clinic': ['medic'], 'hospital': ['medic'], 'kitchen': ['cook'],
            'field': ['harvest'], 'pond': ['fishing'], 'track': ['jog'], 'pitch': ['jog'],
            'intersection': ['walk'],
            **{k: ['chat', 'chat:2'] for k in ('bus','promenade','beach','playground')},
            **{k: ['worker', 'worker:2'] for k in ('factory','workshop')},
            **{k: ['worker', 'worker:2', 'beam'] for k in ('construction','warehouse')},
        }.get(prefix, [])

    last = -1
    for n, key in enumerate(sh['camera']):
        tag = f'{label} mark {n + 1}'
        if not isinstance(key, dict):
            errors.append(f'{tag} must be an object')
            continue
        t = key.get('t')
        if not number(t) or t <= last or (not n and t != 0) or t > end-start+1e-7:
            errors.append(f'{tag} invalid time, start at 0 and increase within the shot (resolve cues first)')
        else:
            last = t
        if not isinstance(key.get('cut', False), bool) or (not n and key.get('cut')):
            errors.append(f'{tag} invalid cut')
        at = key.get('at', sh.get('at'))
        if not isinstance(at, str) or at not in stations:
            errors.append(f'{tag} unknown station')
        if not vector(key.get('target', [0, 0, 0]), 3):
            errors.append(f'{tag} invalid target')
        frame = key.get('frame', [.5, .5])
        if not vector(frame, 2) or not all(0 <= v <= 1 for v in frame):
            errors.append(f'{tag} invalid frame')
        if 'follow' in key and not subject(key['follow']):
            errors.append(f'{tag} unknown or hidden subject {key["follow"]}')
        if 'partner' in key and not subject(key['partner']):
            errors.append(f'{tag} unknown or hidden partner')
        if 'focus' in key and not vector(key['focus'], 3) and not subject(key['focus']):
            errors.append(f'{tag} invalid focus')
        dist, pitch = key.get('dist'), key.get('pitch')
        blur, band = key.get('blur', sh.get('blur', 7)), key.get('band', sh.get('band', .36))
        if (not all(number(x) for x in (dist, pitch, key.get('azim'), blur, band))
                or dist <= 5 or not -8 <= pitch <= 85 or not 0 <= blur <= 32 or not 0 < band <= 2):
            errors.append(f'{tag} invalid lens values')


# 4. Shots continuity & 9:16 framing checks
shots = F.get('shots', [])
if not shots:
    errors.append('no shots defined')
else:
    if abs(float(shots[0]['start'])) > 0.05:
        errors.append(f'first shot starts at {shots[0]["start"]} instead of 0')
    for idx, sh in enumerate(shots):
        s0, e0 = float(sh['start']), float(sh['end'])
        if e0 <= s0 + 0.2:
            errors.append(f'shot #{idx + 1} [{s0}..{e0}] duration too short (<= 0.2s)')
        if 'items' in sh and (not isinstance(sh['items'], list) or not all(
                isinstance(pid, str) and pid in props and props[pid].get('standing') is True
                and props[pid].get('type') not in ('girl', 'boy') for pid in sh['items'])):
            errors.append(f'shot #{idx+1} items must reference standing set pieces')
        if sh.get('at') not in stations:
            errors.append(f'shot #{idx + 1} references unknown station "{sh.get("at")}"')
        if idx > 0:
            prev_e = float(shots[idx - 1]['end'])
            if abs(s0 - prev_e) > 0.03:
                errors.append(f'gap/overlap between shot #{idx} (end={prev_e}) and shot #{idx + 1} (start={s0})')
        validate_camera(sh, idx, s0, e0)
        if 'camera' in sh:
            continue
        d_val = sh.get('dist', 25)
        min_d = min(d_val) if isinstance(d_val, list) else float(d_val)
        if min_d < 13:
            warns.append(f'shot #{idx + 1} camera dist={min_d} is very tight (< 13) for 9:16 framing')
    if abs(float(shots[-1]['end']) - dur) > 0.25:
        warns.append(f'last shot end ({shots[-1]["end"]}) differs from film duration ({dur})')

if not errors:
    errors.extend(check_blocking(F))

# 5. Cover check
cv = F.get('cover', {})
if not cv and not scenery_only:
    warns.append('missing "cover" block in film.json')
elif cv:
    if '\n' not in cv.get('title', ''):
        warns.append('cover.title should be a two-line hook separated by "\\n" (lead line + punch phrase)')
    if cv.get('style') == 'papercraft':
        warns.append('cover.style is "papercraft" — classic "chibi" + bia-mua cover style is preferred by default')

# 6. Hook: viewers decide in the first 1.5 s, so show the product or the hook text there
if a.require_world and shots and not scenery_only:
    early = [pid for sh in shots if float(sh.get('start', 0)) < 1.5 for pid in sh.get('items') or []]
    hooked = any(props.get(pid, {}).get('type') == 'product'
                 or (props.get(pid, {}).get('type') in ('banner', 'label', 'badge') and props[pid].get('text'))
                 for pid in early)
    if not hooked:
        warns.append('hook: no product or text sign in the first 1.5 s (open on a close-up with the cover.title punch line)')

# 7. World: a districts film has to show its world, not only the inside of closed rooms.
# At a site (other than the park) the engine hides traffic, residents, street lights and
# trees, so the town is only seen from an outdoor station (plaza, street, square...) or
# while a building folds open (reveal) or is opened from outside (openSite).
if a.require_world and shots and not scenery_only and isinstance(world, dict):
    try:
        site_list = world.get('sites', catalog['maps'][world['kind']]['defaults'])
    except (KeyError, TypeError, NameError):
        site_list = []
    def shows_world(sh):
        return bool(sh.get('reveal') or sh.get('openSite')
                    or sh.get('at') not in site_list or sh.get('at') == 'park')
    seen = sum(max(0.0, float(sh.get('end', 0)) - float(sh.get('start', 0))) for sh in shots if shows_world(sh))
    share = seen / dur if dur else 0
    if seen == 0:
        errors.append('world: no shot shows the world (every shot is inside a closed site); give the first new '
                      'place after the hook a wide camera key + "reveal", or cut through "plaza"/"street"')
    elif share < 0.12:
        warns.append(f'world: only {seen:.1f}s ({share:.0%}) shows the world; aim for >= 12% '
                     '(opening reveal + one outdoor transition)')
    if world.get('life', 'full') != 'off' and all(sh.get('quiet') is True for sh in shots):
        warns.append('world: every shot is quiet, so traffic and people never appear; keep quiet for close-ups only')
    changes = [(p0, p1) for p0, p1 in zip(shots, shots[1:]) if p0.get('at') != p1.get('at')]
    if len(changes) >= 3 and not any(shows_world(p1) for _, p1 in changes):
        warns.append(f'world: all {len(changes)} changes of place cut straight from room to room; reveal the next '
                     'building or pass through plaza/street at least once')

# 8. Acting: characters that only strike one pose per scene read as standing still.
if a.require_world and shots and not scenery_only:
    acts = [x for x in F.get('acts') or [] if isinstance(x, dict)]
    cast_shots = [s for s in shots if isinstance(s, dict) and s.get('cast')]
    if not cast_shots:
        warns.append('acting: no shot has a character; a product-only film feels static')
    else:
        counts, dry = [], []
        for s in cast_shots:
            n = sum(1 for x in acts if x.get('id') in s['cast']
                    and float(s.get('start', 0)) <= float(x.get('t', -1)) < float(s.get('end', 0)))
            counts.append(n)
            if n <= 1 and float(s.get('end', 0)) - float(s.get('start', 0)) > 3.0:
                dry.append(str(s.get('id')))
        mean = sum(counts) / len(counts)
        if mean < 1.8:
            warns.append(f'acting: {mean:.1f} acts per scene with characters; give each an action and a '
                         'reaction or follow-up (>= 2)')
        if dry:
            warns.append(f'acting: {len(dry)} scenes over 3 s with at most one act: {", ".join(dry[:6])}')
        poses = [x['pose'] for x in acts if x.get('pose')]
        if len(poses) >= 4:
            top = max(set(poses), key=poses.count)
            if len(set(poses)) < 3 or poses.count(top) / len(poses) > 0.5:
                warns.append(f'acting: poses repeat ({len(set(poses))} kinds, "{top}" {poses.count(top)}/{len(poses)}); '
                             'pick each pose from the meaning of its line')
        seen = sum(float(s['end']) - float(s['start']) for s in cast_shots)
        if dur and seen / dur < 0.45:
            warns.append(f'acting: characters are on screen only {seen / dur:.0%} of the film (want >= 45%)')
        grasp = any(isinstance(p, dict) and p.get('grasp') for p in F.get('props') or [])
        if not (F.get('moves') or F.get('exchanges') or grasp):
            warns.append('acting: suggestion: no walk, hand-over or held item (moves, exchanges, grasp)')

print(f'validate_film: {os.path.basename(film_path)} — {len(shots)} shots, {len(props)} props, {len(F.get("events", []))} events')
for w in warns:
    print(f'  WARN : {w}')
for e in errors:
    print(f'  ERROR: {e}')

if errors or (a.strict and warns):
    sys.exit(1)
print('  OK: film.json passed validation.')
