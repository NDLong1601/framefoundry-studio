"""Validate the shared map and exercise the actual capture hook in Chrome."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from world_plan import CAT, MAPS, reserve, choose, spoken_places, URBAN
from world_demos import demo, house_demo

ROOT = Path(__file__).resolve().parents[1]
DEMO = ROOT / 'examples/pho-nang'
LEGACY = ROOT / 'films/xsport-bao-tay-gym'


def validate(path):
    return subprocess.run(
        [sys.executable, '-X', 'utf8', str(ROOT / 'scripts/validate_film.py'), str(path), '--strict'],
        capture_output=True, encoding='utf-8',
    )


class WorldTests(unittest.TestCase):
    def test_rotation_and_replay(self):
        with tempfile.TemporaryDirectory() as directory:
            db = Path(directory) / 'history.sqlite'
            history = []
            for i in range(24):
                plan = reserve(str(i), db=db)
                self.assertEqual(plan, reserve(str(i), db=db))
                self.assertNotIn(plan['world']['kind'], [p['world']['kind'] for p in history[-5:]])
                self.assertNotIn(plan['opening'], [p['opening'] for p in history[-5:]])
                history.append(plan)
            self.assertEqual({p['world']['kind'] for p in history}, set(MAPS))
            self.assertGreater(len({p['opening'] for p in history}), 6)
            self.assertEqual(history[0], reserve('0', db=db))
            before = reserve('new', db=db, dry_run=True)
            reserve('preview', db=db, dry_run=True)
            self.assertEqual(before, reserve('new', db=db))

    def test_locations_follow_voice(self):
        with tempfile.TemporaryDirectory() as directory:
            db = Path(directory) / 'history.sqlite'
            for i in range(7):
                plan = reserve(str(i), 'Từ công trường về nhà rồi đi ngủ trong phòng ngủ.', db=db)
                self.assertEqual(plan['route'], ['construction', 'home', 'bedroom'])
                self.assertTrue(set(plan['route']) <= plan['stations'].keys())
                self.assertIn(plan['world']['kind'], {'pho-thi', 'khu-cong-nghiep', 'khu-dan-cu'})
                self.assertEqual(plan['reusedWithinFive'], i >= 3)
            night = reserve('sea', 'Buổi tối ở bãi biển trời mưa', db=db)
            self.assertEqual(night['world']['kind'], 'bien-he')
            self.assertEqual(night['world']['weather'], 'rain')
            self.assertEqual(night['world']['time'], 'night')
            self.assertTrue(reserve('sea2', 'Bãi biển', db=db)['reusedWithinFive'])
            with self.assertRaises(ValueError):
                reserve('typo', places=['missing'], db=db)
            with self.assertRaises(ValueError):
                reserve('too-many', places=['bedroom', 'kitchen', 'clinic', 'school'], db=db)

    def test_vietnamese_context(self):
        cases = {
            'Bạn không cần ra hiệu thuốc, chỉ cần ở nhà.': ['home'],
            'Không cần đến bệnh viện hay nhà thuốc hãy ở nhà': ['home'],
            'Không cần ra biển, vẫn làm việc ở văn phòng.': ['office'],
            'Không ngủ được trong phòng ngủ': ['bedroom'],
            'Không chỉ ở nhà mà còn đi chợ': ['home', 'market'],
            'Ở nhà thuốc rồi về nhà': ['pharmacy', 'home'],
            'Giường bệnh': ['hospital'],
            'Làm ở công xưởng': ['factory'],
            'Ngồi chờ uống cà phê tại nhà': ['home'],
            'Uống cà phê trong quán cà phê': ['cafe'],
            'Chờ xe ngoài đường': ['street'],
            'Nhìn biển số xe': [],
            'Dùng mút bọt biển rửa mặt': ['bathroom'],
            'Đừng để rừng mọc tiếp, tự dọn ở nhà': ['home'],
            'Bạn không cần phải đi ra hiệu thuốc chỉ cần ở nhà': ['home'],
        }
        for text, expected in cases.items():
            with self.subTest(text=text):
                self.assertEqual(spoken_places(text), expected)
        history = []
        for i in range(15):
            plan = choose(str(i), 'Ở văn phòng', [], history)
            self.assertIn(plan['world']['kind'], URBAN)
            self.assertEqual(plan['reusedWithinFive'], i >= 3)
            history.append(plan)
        self.assertEqual(len({p['world']['style'] for p in history}), 5)
        self.assertEqual(choose('job', 'Văn phòng', [], [], 'bien-he')['world']['kind'], 'bien-he')

    def test_inferred_setting(self):
        activity = choose('mirror', 'Sáng nay soi gương rồi đi học', [], [])
        self.assertEqual((activity['routeSource'], activity['route']), ('activity', ['bathroom']))
        self.assertEqual(choose('negated', 'Không cần đi khám', [], [])['route'], [])
        self.assertEqual(choose('hint', 'Đánh răng ở nhà', [], [])['route'], ['home'])
        self.assertEqual(choose('product', 'Mút bọt biển', [], [])['routeSource'], 'open')
        explicit = choose('forced', 'Đánh răng ở nhà', ['kitchen'], [])
        self.assertEqual((explicit['routeSource'], explicit['route']), ('manual', ['kitchen']))

    def test_linked_rooms_and_elevation(self):
        plan = choose('house', 'Ở nhà, vào phòng ngủ rồi đi nấu ăn', [], [])
        self.assertEqual(plan['world']['kind'], 'khu-dan-cu')
        self.assertTrue(plan['world']['linkRooms'])
        self.assertEqual([plan['stations'][k]['x'] for k in plan['route']], [-17.5, 0, 17.5])
        hills = demo('doi-thong')
        self.assertEqual(hills['stations']['cabin']['y'], 6.3)
        self.assertLess(hills['stations']['bedroom']['yaw'], 0)
        self.assertEqual(len({tuple(demo(n)['shots'][0]['azim']) for n in MAPS}), 8)

    def test_examples(self):
        for film in (DEMO, LEGACY):
            result = validate(film / 'film.json')
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_invalid_inputs(self):
        cases = [
            (('duration',), None, 'duration invalid'),
            (('world', 'kind'), 'other', 'world.kind'),
            (('world', 'seed'), '19', 'world.seed'),
            (('world', 'sites'), ['park'], 'world.sites'),
            (('world', 'sites'), ['unknown'], 'world.sites'),
            (('world', 'life'), 'fast', 'world.life'),
            (('world', 'weather'), 'storm', 'world.weather'),
            (('world', 'layout'), 'unknown', 'world.layout'),
            (('world', 'style'), 'unknown', 'world.style'),
            (('world', 'linkRooms'), True, 'world.linkRooms'),
            (('stations', 'park', 'yaw'), '5', 'finite y and yaw'),
            (('world', 'time'), 'late', 'world.time'),
            (('shots', 0, 'crossRooms'), True, 'shot.crossRooms'),
            (('shots', 0, 'quiet'), 'false', 'shot.quiet'),
            (('shots', 0, 'openSite'), 'forest', 'shot.openSite'),
            (('shots', 0, 'reveal'), 8, 'shot.reveal'),
            (('world', 'sceneryOnly'), False, 'missing product.image'),
            (('product',), {}, 'remove world.sceneryOnly'),
            (('props',), [{'id': 'p', 'type': 'product', 'at': 'gym'}], 'remove world.sceneryOnly'),
            (('props',), None, 'array of objects for props'),
            (('events',), [None], 'array of objects for events'),
            (('stations', 'park', 'x'), None, 'finite x and z'),
            (('world', 'gym'), [], 'world.gym must be an object'),
            (('world', 'gym', 'other'), [], 'invalid gym track'),
        ]
        for keys in ([[0, 1], [0, 0]], [[19, 1]], [[-1, 1]], [[2, 1.2]], [[1, True]], [[0]]):
            cases.append((('world', 'gym', 'roof'), keys, 'world.gym.roof'))
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'film.json'
            for fields, value, message in cases:
                with self.subTest(fields=fields, value=value):
                    film = json.loads((DEMO / 'film.json').read_text(encoding='utf-8'))
                    parent = film
                    for field in fields[:-1]:
                        parent = parent[field]
                    parent[fields[-1]] = value
                    path.write_text(json.dumps(film), encoding='utf-8')
                    result = validate(path)
                    self.assertEqual(result.returncode, 1)
                    self.assertTrue(any('ERROR:' in line and message in line for line in result.stdout.splitlines()),
                                    result.stdout + result.stderr)

    def test_capture(self):
        from capture import serve
        from playwright.sync_api import sync_playwright, Error

        port, _ = serve(str(ROOT), {})
        args = ['--enable-gpu', '--ignore-gpu-blocklist']
        if os.name == 'nt':
            args.append('--use-angle=d3d11')
            if os.getenv('PAPERCRAFT_ADAPTER_LUID'):
                args.append('--use-adapter-luid=' + os.environ['PAPERCRAFT_ADAPTER_LUID'])
        with sync_playwright() as pw:
            try:
                browser = pw.chromium.launch(channel='chrome', args=args)
            except Error:
                browser = pw.chromium.launch(args=args)
            errors = []
            for film in (DEMO, LEGACY):
                page = browser.new_page(viewport={'width': 360, 'height': 640})
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
                base = film.relative_to(ROOT).as_posix()
                page.goto(f'http://127.0.0.1:{port}/{base}/index.html?capture&size=360x640')
                page.wait_for_function('!!window.__papercraft?.ready', timeout=60000)
                self.assertEqual(errors, [])
                if film == LEGACY:
                    self.assertTrue(page.evaluate("""() => {
                        const p = window.__papercraft;
                        p.restart(); p.step(0); p.step(1, 30);
                        return !p.scene.getObjectByName('pho-nang') && p.pieces > 0;
                    }"""))
                else:
                    self.check_map(page)
                self.assertEqual(errors, [])
                page.close()
            self.check_library(browser, port)
            browser.close()

    def check_library(self, browser, port):
        # Intercept the local example JSON to exercise every model without
        # generating production files, triggering deliveries or writing history.
        films = [demo(name) for name in MAPS]
        missing = sorted(CAT['places'].keys() - {k for f in films for k in f['world']['sites']})
        for i in range(0, len(missing), 3):
            group = missing[i:i+3]
            group += [k for k in ['home', 'office', 'park'] if k not in group][:3-len(group)]
            films.append(demo('khu-dan-cu', group))
        films.insert(0, house_demo())
        films[-1]['world']['life'] = 'off'
        films[-2]['world'].update(life='quiet', weather='rain')
        for film in films:
            world = film['world']
            with self.subTest(world=world):
                issues = []
                page = browser.new_page(viewport={'width': 180, 'height': 320})
                try:
                    page.on('pageerror', lambda e: issues.append(str(e)))
                    page.route('**/film.json', lambda route: route.fulfill(json=film))
                    url = f'http://127.0.0.1:{port}/examples/pho-nang/index.html?capture&size=180x320'
                    page.goto(url)
                    page.wait_for_function('!!window.__papercraft?.ready', timeout=30000)
                    page.evaluate("""cfg => {
                        const p = window.__papercraft;
                        p.restart(); p.step(0);
                        const root = p.scene.getObjectByName(cfg.kind);
                        const find = key => root.getObjectByName(key);
                        for (const key of cfg.sites) if (!find('site-'+key)) throw Error(key);
                        if (cfg.life === 'off' && find('traffic')) throw Error('Traffic enabled');
                        if (cfg.weather === 'rain' && !find('rain')) throw Error('Rain missing');
                        root.traverse(n => {
                            if (n.isMesh && !n.geometry.attributes.position.array.every(Number.isFinite))
                                throw Error('Nonfinite mesh: '+n.parent.name);
                        });
                        const mobile = ['sailboat','car','bus','truck','person-walk','person-farmer',
                                        'rotor','load','swing','bird','cloud','curtain','wheel'];
                        const nodes = mobile.map(k=>k==='bus'?find('traffic')?.getObjectByName(k):find(k)).filter(Boolean);
                        const state = () => nodes.map(n => [...n.position.toArray(), ...n.quaternion.toArray()]);
                        const start = state();
                        p.step(1.25, 24);
                        const once = state();
                        if (cfg.life !== 'off' && (!nodes.length || !find('traffic')))
                            throw Error('No movement on '+cfg.kind);
                        if (cfg.life !== 'off') once.forEach((row,i) => {
                            if (!row.some((v,j)=>Math.abs(v-start[i][j])>1e-6))
                                throw Error('Frozen: '+nodes[i].name);
                        });
                        p.step(6.75 - 1.25, 24);
                        for (const kind of cfg.sites) {
                            const node = find('lot-'+kind);
                            if (!node || !Number.isFinite(node.rotation.y)) throw Error('Bad plot: '+kind);
                        }
                        if (cfg.linkRooms) {
                            const fronts = [];
                            root.traverse(n => { if(n.name === 'folding-front') fronts.push(n) });
                            if(fronts.length !== 3 || fronts.some(n=>n.visible)) throw Error('Closed rooms');
                        }
                        const reader=find('person-reader');
                        if(cfg.hasReader && (!reader || Math.abs(reader.position.x)>2))
                            throw Error('Reader is not in the kitchen');
                        p.step(10.75 - 6.75, 24);
                        if(cfg.hasReader && reader.position.x<15) throw Error('Reader never reached bedroom');
                        p.step(11.97 - 10.75, 24);
                        if(cfg.hasReader && find('book-cover').rotation.y<2) throw Error('Book did not open');
                        p.restart(); p.step(0); p.step(1.25, 60);
                        state().forEach((row,i) => row.forEach((v,j)=>{
                            if (!Number.isFinite(v) || Math.abs(v-once[i][j])>1e-6)
                                throw Error('Replay drift: '+nodes[i].name);
                        }));
                    }""", dict(world, hasReader=any(s.get("crossRooms") for s in film["shots"])))
                    self.assertEqual(issues, [])
                finally:
                    page.close()

    def check_map(self, page):
        states = page.evaluate("""() => {
            const p = window.__papercraft;
            const world = p.scene.getObjectByName('pho-nang');
            const find = name => world.getObjectByName(name);
            for (const key of ['bridge-and-quays', 'park', 'cafe', 'gym', 'clock-tower',
                               'boulevard', 'skyline', 'mountains']) {
                if (!find(key)) throw Error('Missing ' + key);
            }
            world.traverse(node => {
                if (!node.isMesh) return;
                for (const attr of Object.values(node.geometry.attributes)) {
                    if (!attr.array.every(Number.isFinite)) throw Error(node.parent.name);
                }
            });
            function angles() {
                return [find('door--1').rotation.y, find('door-1').rotation.y,
                        find('roof').rotation.x, find('wall--1').rotation.y, find('wall-1').rotation.y];
            }
            p.restart(); p.step(0);
            const result = [angles()];
            for (const dt of [10.5, 0.5, 1.6, 1.9]) {
                p.step(dt, 30);
                result.push(angles());
            }
            p.restart(); p.step(0);
            result.push(angles());
            p.step(14.5, 60);
            result.push(angles());
            return result;
        }""")
        closed, opening, doors, roof, unfolded, reset, replay = states
        self.assertEqual(closed, [0] * 5)
        self.assertAlmostEqual(opening[0], 0.71)
        self.assertAlmostEqual(opening[1], -0.71)
        self.assertEqual(doors, [1.42, -1.42, 0, 0, 0])
        self.assertEqual(roof[:2], [0, 0])
        self.assertAlmostEqual(roof[2], -0.765)
        self.assertEqual(unfolded, [0, 0, -1.53, -1.58, 1.58])
        self.assertEqual(reset, closed)
        self.assertEqual(replay, unfolded)


if __name__ == '__main__':
    unittest.main()
