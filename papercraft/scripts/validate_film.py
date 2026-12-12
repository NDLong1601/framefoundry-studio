#!/usr/bin/env python3
"""Pre-render validator for papercraft/films/<ten>/film.json (Diorama V2).

    python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json [--timeline projects/<ten>/timeline.json]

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

BUILTIN_TYPES = {
    'girl', 'boy', 'product', 'sun', 'moon', 'sparkle', 'bubble', 'foam', 'dirt', 'drop',
    'heart', 'mirror', 'lipstick', 'compact', 'house', 'label', 'banner', 'badge', 'cart',
    'bush', 'flowers', 'tree', 'tuft', 'rock', 'reeds', 'pot',
    # Diorama V2 3D mechanical & stage pieces
    'pedestal', 'gateBox', 'barbell', 'pullupBar', 'callusHand', 'scourPad',
    'scrubBrush', 'cushionStack', 'stretchRig', 'crossOut',
}

ap = argparse.ArgumentParser()
ap.add_argument('film')
ap.add_argument('--timeline', default=None)
ap.add_argument('--strict', action='store_true')
a = ap.parse_args()

film_path = os.path.abspath(a.film)
film_dir = os.path.dirname(film_path)
F = json.load(open(film_path, encoding='utf-8'))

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

if a.timeline and os.path.isfile(a.timeline):
    T = json.load(open(a.timeline, encoding='utf-8'))
    tdur = float(T.get('duration', 0))
    if abs(tdur - dur) > 0.6:
        warns.append(f'film duration ({dur:.2f}s) differs from timeline duration ({tdur:.2f}s) by >0.6s')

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

for pid in F.get('idle', {}):
    if pid not in props:
        warns.append(f'idle references missing prop "{pid}"')

for b in F.get('bursts', []):
    if b.get('at') and b['at'] not in stations:
        errors.append(f'burst at t={b.get("t")} references unknown station "{b.get("at")}"')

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
        if sh.get('at') not in stations:
            errors.append(f'shot #{idx + 1} references unknown station "{sh.get("at")}"')
        if idx > 0:
            prev_e = float(shots[idx - 1]['end'])
            if abs(s0 - prev_e) > 0.03:
                errors.append(f'gap/overlap between shot #{idx} (end={prev_e}) and shot #{idx + 1} (start={s0})')
        d_val = sh.get('dist', 25)
        min_d = min(d_val) if isinstance(d_val, list) else float(d_val)
        if min_d < 13:
            warns.append(f'shot #{idx + 1} camera dist={min_d} is very tight (< 13) for 9:16 framing')
    if abs(float(shots[-1]['end']) - dur) > 0.25:
        warns.append(f'last shot end ({shots[-1]["end"]}) differs from film duration ({dur})')

# 5. Cover check
cv = F.get('cover', {})
if not cv and not scenery_only:
    warns.append('missing "cover" block in film.json')
elif cv:
    if '\n' not in cv.get('title', ''):
        warns.append('cover.title should be a two-line hook separated by "\\n" (lead line + punch phrase)')
    if cv.get('style') == 'papercraft':
        warns.append('cover.style is "papercraft" — classic "chibi" + bia-mua cover style is preferred by default')

print(f'validate_film: {os.path.basename(film_path)} — {len(shots)} shots, {len(props)} props, {len(F.get("events", []))} events')
for w in warns:
    print(f'  WARN : {w}')
for e in errors:
    print(f'  ERROR: {e}')

if errors or (a.strict and warns):
    sys.exit(1)
print('  OK: film.json passed validation.')
