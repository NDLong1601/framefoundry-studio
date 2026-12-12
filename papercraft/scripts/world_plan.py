"""Select reusable paper locations before storyboarding. History is local to the checkout."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import random
import re
import sqlite3
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
CAT = json.loads((ROOT / 'kit/world/catalog.json').read_text(encoding='utf-8'))
MAPS = CAT['maps']
DEFAULT_DB = ROOT / 'films/.world-history.sqlite3'
OPENINGS = {
    'left': ([.36, .18], [34, 28]), 'right': ([-.35, -.19], [31, 26]),
    'high': ([-.09, .13], [47, 37]), 'street': ([.11, -.08], [19, 14]),
    'drift': ([-.2, .09], [28, 22]), 'overhead': ([.17, 0], [54, 42]),
    'glide': ([.52, .32], [32, 21]), 'reverse': ([-.47, -.26], [26, 31]),
    'rise': ([-.12, .02], [23, 41]), 'arc': ([.29, -.06], [37, 32]),
    'low': ([-.06, .08], [16, 20]), 'crane': ([-.32, -.13], [51, 29]),
    'pullback': ([.04, .23], [27, 36]), 'pan': ([-.38, .04], [32, 32]),
}


def anchors(name, sites, layout='classic', linked=False):
    points = CAT['anchors'].copy()
    if name == 'pho-nang':
        points.update(CAT['canalAnchors'])
    result = {key: dict(x=x, z=z) for key, (x, z) in points.items()}
    coords = CAT['links'] if linked else CAT['layouts'][name] if layout == 'districts' else MAPS[name]['plots']
    if layout == 'districts' and not linked:
        result['street']['z'] = {'pho-thi':18, 'xom-nho':15, 'khu-dan-cu':18, 'doi-thong':12, 'lang-xanh':12,
                                 'khu-cong-nghiep':9}.get(name,6)
    for key, point in zip(sites, coords):
        x, z, yaw, h = (point + [0, 0])[:4]
        if key in MAPS[name].get('waterfront', {}):
            z, yaw = MAPS[name]['waterfront'][key], 0
        offset = 6 if key == 'cafe' else 0
        result[key] = dict(x=x+offset*math.sin(yaw), z=z+offset*math.cos(yaw))
        if layout == 'districts':
            result[key].update(y=h, yaw=yaw)
    return result


def normalize(text):
    # Preserve Vietnamese accents to distinguish e.g. "chợ" from "chờ".
    return ' ' + re.sub(r'[^\w]+', ' ', unicodedata.normalize('NFC', text.lower())).strip() + ' '


# Match an immediate, negated destination, not the whole clause. A symptom
# ("không ngủ được trong phòng ngủ") must not suppress the room itself.
NEGATION = re.compile(
    r'\b(?:không|chẳng|chưa|khỏi|đừng)(?: (?:cần|phải|hề|còn|nên|muốn|thể|là)){0,3}'
    r'(?: (?:đi tới|đi đến|ghé qua|đi ra|đi|ra|ghé|tới|đến|vào|qua|về|ở|tại|trong))? $')
SETTING = {
    'bien-he': ['biển', 'cảng cá', 'bờ biển', 'bãi tắm'], 'doi-thong': ['rừng', 'vùng núi', 'đồi thông'],
    'lang-xanh': ['ruộng lúa', 'đồng quê', 'nông thôn'], 'khu-cong-nghiep': ['khu công nghiệp'],
    'xom-nho': ['phố cổ', 'trong hẻm'], 'pho-thi': ['cao ốc', 'đô thị'],
    'khu-dan-cu': ['khu dân cư'], 'pho-nang': ['ven kênh'],
}
URBAN = {'pho-thi', 'khu-dan-cu', 'pho-nang'}
COMPATIBLE = {
    'office': URBAN, 'apartment': URBAN, 'supermarket': URBAN, 'promenade': URBAN | {'bien-he', 'xom-nho'},
    'construction': URBAN | {'khu-cong-nghiep'}, 'warehouse': {'khu-cong-nghiep', 'pho-thi'},
    'factory': {'khu-cong-nghiep'}, 'workshop': URBAN | {'khu-cong-nghiep', 'xom-nho'},
    'pharmacy': URBAN | {'xom-nho'}, 'clinic': URBAN | {'xom-nho'}, 'hospital': URBAN,
    'gym': URBAN | {'xom-nho'}, 'field': {'lang-xanh'}, 'pond': {'lang-xanh', 'doi-thong'},
    'beach': {'bien-he'}, 'port': {'bien-he'}, 'mountain': {'doi-thong'}, 'forest': {'doi-thong'},
    'cabin': {'doi-thong', 'lang-xanh'}, 'park': URBAN | {'xom-nho'},
}
EXTRA = {'street': 'ngoài đường|trên đường phố|ra đường|đường phố', 'canal': 'ven kênh|bờ kênh'}


# These actions can suggest an opening if the narrator never names a place.
# Suggest just one setting. A list of product uses is not a travel itinerary.
ACTIONS = {
    'bathroom': ('soi gương', 'đánh răng', 'chải răng', 'súc miệng', 'gội đầu', 'tắm xong',
                 'đắp mặt nạ', 'tẩy trang', 'dưỡng da', 'bôi kem', 'rửa tay'),
    'bedroom': ('đêm ngủ', 'đang ngủ', 'nằm ngủ', 'trước khi ngủ', 'trằn trọc', 'mất ngủ', 'thức khuya ôn thi'),
    'clinic': ('đi khám', 'gặp bác sĩ', 'khám da liễu'),
    'gym': ('nhảy dây', 'nâng tạ', 'tập luyện', 'chống đẩy'),
    'balcony': ('phơi quần áo', 'phơi khăn', 'phơi áo'),
    'home': ('giặt đồ', 'giặt quần áo', 'mở tủ quần áo', 'mở tủ đồ', 'khui hộp', 'mở hộp'),
    'school': ('đi học', 'đến lớp', 'lên lớp'),
    'office': ('tan ca', 'ngồi máy tính', 'chạy deadline'),
}


def suggested_place(text):
    candidates = [(text.index(normalize(phrase)), key) for key, phrases in ACTIONS.items()
                  for phrase in phrases if normalize(phrase) in text
                  and not NEGATION.search(text[:text.index(normalize(phrase))+1])]
    return [min(candidates)[1]] if candidates else []


def reading(text):
    text = normalize(text)
    # Drop non-location uses before scoring both geography and place names.
    text = re.sub(r'\b(?:bọt biển|muối biển|rong biển|biển (?:số|báo|hiệu|quảng cáo)|rừng mọc tiếp|'
                  r'rừng lông|chợ mạng|chợ điện tử)\b', ' ', text)
    text = re.sub(r' +', ' ', text)
    spans = []
    for key, aliases in {**CAT['places'], **EXTRA}.items():
        for alias in aliases.split('|'):
            phrase = normalize(alias).strip()
            for hit in re.finditer(r'(?<!\w)' + re.escape(phrase) + r'(?!\w)', text):
                a, b = hit.span()
                if phrase == 'cà phê' and not re.search(r'\b(?:quán|tiệm|đi|tại|ở) $', text[:a]):
                    continue
                if phrase in ('ở nhà', 'tại nhà', 'về nhà', 'trong nhà') and re.match(
                        r' (?:thuốc|bếp|máy|tắm|kho|gỗ|trên đồi)\b', text[b:]):
                    continue
                spans.append((a, b, key))
    # Keep the longest overlapping name ("giường bệnh", "công xưởng").
    found, covered, matches = [], set(), []
    clean = list(text)
    for a, b, key in sorted(spans, key=lambda item: (item[0]-item[1], item[0])):
        if covered.intersection(range(a, b)):
            continue
        covered.update(range(a, b))
        matches.append((a, b, key))
    excluded = None
    for a, b, key in sorted(matches):
        before = text[:a]
        joined = excluded is not None and re.fullmatch(
            r' (?:hoặc|hay|và|lẫn)(?: (?:đi|đến|qua|tới|vào|ra|ghé))? ', text[excluded:a])
        double = re.search(r'\bkhông (?:thể )?không (?:\w+ )?$', before)
        if joined or (NEGATION.search(before) and not double):
            clean[a:b] = ' '*(b-a)
            excluded = b
        else:
            excluded = None
            found.append((a, key))
    facts = re.sub(r' +', ' ', ''.join(clean))
    facts = re.sub(r'\b(?:không|chẳng|chưa) (?:có )?(?:trời )?(?:mưa rào|mưa|ban đêm|buổi tối)\b', '', facts)
    return facts, list(dict.fromkeys(k for _, k in sorted(found)))


def spoken_places(text):
    return reading(text)[1]


def direct_opening(shot, opening):
    """Plan a camera move in the local plot. Keep one action on a single clock."""
    site = shot['at']
    duration = shot['end'] - shot['start']
    start, end = shot['dist']
    a, b = shot['azim']
    high, low = shot['pitch']

    def mark(fraction, dist, pitch, yaw, point, follow=None, frame=(.5, .48)):
        key = dict(t=round(fraction*duration, 6), dist=round(dist, 4), pitch=pitch,
                   azim=round(yaw, 5), target=point, frame=list(frame))
        if follow:
            key['follow'] = site + ':' + follow
        return key

    # Match the motion to the action, including a moment on the item at
    # handover. The original actors keep their own start and end times.
    if site in ('market', 'pharmacy', 'store'):
        market = site == 'market'
        marks = [
            mark(0, 27, 18, a*.48, [1.35 if market else .35, 2.63, 1.5 if market else 0]),
            mark(.32, 18.6, 12, -.11 if market else -.3, [0 if market else -1, 2.5, 1.5 if market else 0]),
            mark(.52, 14.4, 16, -.13 if market else -.36, [0, .41, 0], 'item'),
            mark(.67, 14.7, 16, -.14 if market else -.35, [0, .42, 0], 'item'),
            mark(1, 16, 11, b, [0, 2.12, 0], 'buyer', (.46, .43)),
        ]
    elif site in ('construction', 'warehouse'):
        marks = [
            mark(0, 39, 24, a, [-1.5, 3.55, 1.3]),
            mark(.35, 30, 15, (a+b)/2, [0, .67, 0], 'beam'),
            mark(1, 25, 11, b, [0, .99, 0], 'beam'),
        ]
    elif site in ('office', 'kitchen', 'track'):
        actor = {'office': 'chat', 'kitchen': 'cook', 'track': 'jog'}[site]
        marks = [
            mark(0, 33, 22, a, [0, 2.5, 0], actor),
            mark(.63, 22, 15, (a+b)/2, [0, 2.21, 0], actor, (.46, .45)),
            mark(1, 17, 11, b, [0, 2.3, 0], actor, (.46, .43)),
        ]
    else:
        # The timing of the middle mark sets the rate of approach.
        beat = .36 if opening in ('crane', 'street', 'low') else .65 if opening in ('pullback', 'rise') else .5
        point = shot['target']
        x = .46 if a < b else .54
        marks = [
            mark(0, start, high, a, point),
            mark(beat, math.sqrt(start*end), (high+low)/2, a*.44+b*.56, point, frame=(x, .46)),
            mark(1, end, low, b, point),
        ]
    return dict(at=site, start=shot['start'], end=shot['end'], camera=marks)


def choose(project, text, places, history, forced=None):
    text, mentioned = reading(text)
    requested = list(dict.fromkeys(places or mentioned or suggested_place(text)))
    source = 'manual' if places else 'spoken' if mentioned else 'activity' if requested else 'open'
    unknown = set(requested) - CAT['places'].keys() - CAT['anchors'].keys() - CAT['canalAnchors'].keys()
    if unknown:
        raise ValueError('Unknown places: ' + ', '.join(sorted(unknown)))
    seed = int.from_bytes(hashlib.sha256(f'{project}/{len(history)}'.encode()).digest()[:4], 'big')
    rng = random.Random(seed)
    recent = history[-5:]
    desired = [COMPATIBLE[key] for key in requested if key in COMPATIBLE]
    indoor = [key for key in requested if key not in CAT['anchors']]
    if indoor and not desired and set(indoor) <= set(CAT['domestic']):
        desired.append(set(MAPS) - {'khu-cong-nghiep'})
    connect = len(indoor) >= 2 and all(k in CAT['domestic'] for k in indoor)
    used = [entry['world']['kind'] for entry in recent]
    options = []
    for name, m in MAPS.items():
        if forced and forced != name:
            continue
        fixed = set(CAT['anchors'])
        if name == 'pho-nang':
            fixed.update(CAT['canalAnchors'])
        needed = [key for key in requested if key not in fixed]
        if not all(key in CAT['places'] for key in needed):
            continue
        if len(needed) > len(m['plots']):
            continue
        # A direct setting in the narration wins over rotation. Ordinary
        # activities can move to a fresh town with the same required venues.
        hits = sum(normalize(word) in text for word in m['keywords'])
        preferred = len(set(requested).intersection([*m['defaults'], *fixed]))
        last = used[::-1].index(name) if name in used else 6
        specific = any(normalize(phrase) in text for phrase in SETTING.get(name, []))
        # Rotate through interchangeable settings before reusing a map.
        # Prefer the least-used compatible map on otherwise equal scores.
        count = sum(item['world']['kind'] == name for item in history)
        affinity = sum(name in allowed for allowed in desired)
        score = (specific, affinity, connect and name == 'khu-dan-cu', last, hits, preferred, -count, rng.random())
        options.append((score, name, needed))
    if not options:
        raise ValueError('No single layout fits these locations. Split the sequence or specify fewer --places.')
    _, name, needed = max(options)
    m = MAPS[name]
    linked = connect and name == 'khu-dan-cu'
    filler = ['home', 'kitchen', 'bedroom'] if linked else m['defaults']
    pool = list(dict.fromkeys(needed + filler))
    sites = pool[:len(m['plots'])]
    seen = [entry['world']['sites'] for entry in recent]
    if not linked:
        for _ in range(12):
            rng.shuffle(sites)
            if sites not in seen:
                break
    taken = {entry['opening'] for entry in recent}
    opening = rng.choice([key for key in OPENINGS if key not in taken])
    angle, pitch = OPENINGS[opening]
    first = requested[0] if requested else 'plaza'
    wide = first == 'plaza'
    shot = dict(at=first, start=0, end=2.5, pitch=pitch, azim=angle,
                dist=[146, 129] if wide else [52, 41], target=[0, 3, -4 if wide else 0])
    if first == 'gym' and name != 'pho-nang':
        shot.update(dist=[39, 29], pitch=[22, 17])
    if first == 'gym' and name == 'pho-nang':
        shot.update(dist=[69, 59], pitch=[32, 37])
    if first in CAT['domestic'] or first in ('office', 'pharmacy', 'workshop', 'school', 'clinic', 'store'):
        shot.update(dist=[34, 23], pitch=[min(26, pitch[0]), min(18, pitch[1])], target=[0, 3.19, -.64])
    if opening == 'pullback':
        shot['dist'].reverse()
    time = 'night' if any(normalize(k) in text for k in ('ban đêm', 'buổi tối', 'đêm khuya')) else (
        'sunset' if any(normalize(k) in text for k in ('hoàng hôn', 'chiều tối')) else 'day')
    weather = 'rain' if any(normalize(k) in text for k in ('trời mưa', 'cơn mưa', 'mưa rào', 'dưới mưa')) else 'clear'
    prior = [h['world'].get('style') for h in history if h['world']['kind'] == name]
    candidates = [s for s in CAT['styles'] if s not in prior[-3:]]
    preferred = {'doi-thong': 'timber', 'bien-he': 'coastal', 'xom-nho': 'heritage', 'pho-thi': 'loft'}.get(name)
    style = preferred if preferred in candidates else rng.choice(candidates)
    world = dict(kind=name, sites=sites, seed=seed, time=time, weather=weather,
                 life='quiet' if first in CAT['domestic'] else 'full',
                 layout='districts', style=style, linkRooms=linked)
    if 'gym' in requested and name == 'pho-nang':
        world['gym'] = dict(roof=[[0, 1]], walls=[[0, 1]])
    return dict(acting=True, world=world, stations=anchors(name, sites, 'districts', linked), route=requested, routeSource=source, opening=opening,
                openingShot=direct_opening(shot, opening), reusedWithinFive=name in used)


def reserve(project, text='', places=(), forced=None, db=DEFAULT_DB, dry_run=False):
    if not project.strip():
        raise ValueError('Missing project name')
    signature = hashlib.sha256(json.dumps([text, places, forced], ensure_ascii=False).encode()).hexdigest()
    if dry_run and not db.exists():
        return choose(project, text, places, [], forced)
    db.parent.mkdir(parents=True, exist_ok=True)
    cx = sqlite3.connect(db, timeout=20)
    try:
        with cx:
            cx.execute('BEGIN IMMEDIATE')
            cx.execute('CREATE TABLE IF NOT EXISTS plans (project TEXT PRIMARY KEY, signature TEXT, plan TEXT)')
            match = cx.execute('SELECT signature, plan FROM plans WHERE project=?', (project,)).fetchone()
            if match and match[0] == signature:
                return json.loads(match[1])
            history = [json.loads(r[0]) for r in cx.execute(
                'SELECT plan FROM plans WHERE project != ? ORDER BY rowid', (project,))]
            plan = choose(project, text, places, history, forced)
            if not dry_run:
                cx.execute('INSERT OR REPLACE INTO plans VALUES (?, ?, ?)',
                           (project, signature, json.dumps(plan, ensure_ascii=False)))
            return plan
    finally:
        cx.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', help='Unique video ID. The same inputs replay the same selection.')
    parser.add_argument('--timeline', type=Path)
    parser.add_argument('--places', nargs='+', default=[])
    parser.add_argument('--map', choices=MAPS)
    parser.add_argument('--history', type=Path, default=DEFAULT_DB)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    text = ''
    if args.timeline:
        timeline = json.loads(args.timeline.read_text(encoding='utf-8-sig'))
        text = ' '.join(w['w'] for w in timeline['words'])
    try:
        plan = reserve(args.project, text, args.places, args.map, args.history, args.dry_run)
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps(plan, ensure_ascii=False, indent=2))
