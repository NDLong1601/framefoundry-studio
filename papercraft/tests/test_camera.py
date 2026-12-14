"""Phase 2 camera planning, cue timing and on-screen tracking regression tests."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import json
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from camera_audit import audit, browser_for
from camera_cues import resolve_cues
from camera_demos import STUDIES, gym, reader
from capture import serve
from test_world import validate
from world_plan import ROOT, CAT, choose


class CameraTests(unittest.TestCase):
    def test_voice(self):
        plan = dict(shots=[dict(start=3, end=7, camera=[
            {'t': 0}, {'t': {'cue': 'bàn tay', 'nth': 2, 'offset': -.2}},
        ])])
        timeline = dict(words=[dict(w='bàn tay', s=1), dict(w='bàn', s=4), dict(w='tay!', s=4.6),
                               dict(w='Bàn tay.', s=6)])
        before = deepcopy(plan)
        self.assertEqual(resolve_cues(plan, timeline)['shots'][0]['camera'][1]['t'], 2.8)
        self.assertEqual(plan, before)
        for bad in ({'cue': 'không có'}, {'cue': 'bàn tay', 'nth': 3}, {'cue': 'bàn tay', 'offset': -2}):
            plan['shots'][0]['camera'][1]['t'] = bad
            with self.assertRaises(ValueError):
                resolve_cues(plan, timeline)
        film = gym()
        self.assertIn(7.04, [round(s['start']+key['t'], 3) for s in film['shots']
                             for key in s['camera'] if key.get('cut')])

    def test_planner_and_studies(self):
        with TemporaryDirectory() as temp:
            dest = Path(temp)/'film.json'
            samples = [fn() for fn in STUDIES.values()]
            for site in list(CAT['places']) + ['plaza', 'street']:
                plan = choose(site, '', [site], [])
                opening = plan['openingShot']
                self.assertGreaterEqual(len(opening['camera']), 3)
                samples.append(dict(duration=opening['end'], stations=plan['stations'], shots=[opening],
                                    world=dict(plan['world'], sceneryOnly=True), props=[], events=[]))
            for film in samples:
                dest.write_text(json.dumps(film), encoding='utf-8')
                check = validate(dest)
                self.assertEqual(check.returncode, 0, str(film['world']) + check.stdout+check.stderr)

    def test_invalid_marks(self):
        with TemporaryDirectory() as temp:
            dest = Path(temp)/'film.json'
            for bad in [{'t': -1}, {'t': 0}, {'t': 7}, {'cut': 'yes'}, {'target': [1, 1]},
                        {'dist': 0}, {'pitch': 90}, {'frame': [.5, 1.1]}, {'at': 'unknown'},
                        {'follow': 'prop:missing'}, {'focus': 'market:item'}, {'blur': None},
                        {'band': 'wide'}, {'azim': True}, {'t': {'cue': 'book'}}]:
                with self.subTest(bad=bad):
                    film = reader()
                    film['shots'][0]['camera'][1].update(bad)
                    dest.write_text(json.dumps(film), encoding='utf-8')
                    check = validate(dest)
                    self.assertNotEqual(check.returncode, 0)
                    self.assertIn('ERROR: shot #1 camera', check.stdout)

    def test_tracking_and_restart(self):
        from playwright.sync_api import sync_playwright
        port, _ = serve(str(ROOT), {})
        with sync_playwright() as pw:
            browser = browser_for(pw)
            for name, make in STUDIES.items():
                with self.subTest(name=name):
                    film = make()
                    page = browser.new_page(viewport={'width': 180, 'height': 320})
                    try:
                        page.route('**/film.json', lambda route: route.fulfill(json=film))
                        page.goto(f'http://127.0.0.1:{port}/examples/pho-nang/index.html?capture&size=180x320')
                        page.wait_for_function('!!window.__papercraft?.ready', timeout=30000)
                        report = audit(page, film)
                        self.assertEqual(report['issueCount'], 0, report)
                        if name == 'reader':
                            self.assertEqual(report['cuts'], [])
                            # A moving subject at a deliberately off-centre mark.
                            projected = page.evaluate("""() => {
                                const p=window.__papercraft;
                                p.restart(); p.step(4.14,30);
                                const actor=p.scene.getObjectByName('person-reader');
                                const v=actor.getWorldPosition(p.target.clone());
                                v.y+=2.22;
                                v.project(p.camera);
                                return [(1+v.x)/2,(1-v.y)/2];
                            }""")
                            self.assertAlmostEqual(projected[0], .39, places=5)
                            self.assertAlmostEqual(projected[1], .43, places=5)
                    finally:
                        page.close()
            browser.close()


if __name__ == '__main__':
    unittest.main()
