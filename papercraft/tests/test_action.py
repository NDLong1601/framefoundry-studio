"""Test the compiled tracks and the solved limbs in the real renderer."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import unittest
from contextlib import contextmanager
from copy import deepcopy

from action_plan import suggest
from action_study import study
from blocking import check_blocking
from camera_audit import audit, browser_for
from capture import serve
from noel_demo import SOURCE, TIMELINE
from playwright.sync_api import sync_playwright
from story import compile_story
from world_demos import ROOT


@contextmanager
def preview(film):
    port, _ = serve(str(ROOT), {})
    with sync_playwright() as pw:
        browser = browser_for(pw)
        try:
            page = browser.new_page(viewport={'width': 180, 'height': 320})
            page.route('**/film.json', lambda route: route.fulfill(json=film))
            page.goto(f'http://127.0.0.1:{port}/films/xsport-bao-tay-gym/index.html?capture&size=180x320')
            page.wait_for_function('!!window.__papercraft?.ready', timeout=45000)
            yield page
        finally:
            browser.close()


class ActionTests(unittest.TestCase):
    def test_recommendations(self):
        words = ['Đừng', 'mở', 'hộp', 'không', 'cần', 'đứng', 'lên', 'nhưng', 'giờ', 'mở', 'hộp', 'rồi']
        timeline = {'duration': 6, 'words': [{'w': w, 's': 0.25 * i} for i, w in enumerate(words)]}
        self.assertEqual([p['cue'] for p in suggest(timeline)], ['nhưng', 'mở hộp'])
        self.assertEqual([p['cue'] for p in suggest(timeline, start=0.25)], ['nhưng', 'mở hộp'])
        source = {
            'props': [{'id': 'an', 'type': 'girl', 'at': 'office', 'temperament': 'lively'}],
            'scenes': [
                {'id': 'a', 'at': 'office', 'start': 0, 'direction': {'lead': 'an', 'intent': 'auto'}}
            ],
        }
        film = compile_story(source, timeline)
        self.assertEqual(film['shots'][0]['camera'][0]['follow'], 'face:an')
        self.assertEqual(film['acts'][1]['mood'], 'shock')
        self.assertAlmostEqual(film['acts'][1]['t'], 1.75)
        self.assertEqual(source['scenes'][0]['direction']['intent'], 'auto')
        with self.assertRaisesRegex(ValueError, 'no usable'):
            compile_story(source, {'duration': 6, 'words': []})

    def test_invalid_contact(self):
        for changes in [
            {'by': 'nobody'},
            {'hand': 'B'},
            {'hinge': 'sideways'},
            {'close': 3.6},
            {'carry': {'item': 'missing'}},
            {'t': 0.04},
        ]:
            film = study()
            film['props'][2]['openings'][0].update(changes)
            self.assertTrue(check_blocking(film), changes)
        film = study()
        film['props'][0]['holdR'] = 'dumbbell'
        self.assertTrue(check_blocking(film))
        film = study()
        film['acts'].append({'id': 'reader', 't': 1.3, 'turn': 1})
        self.assertTrue(any('busy' in msg for msg in check_blocking(film)))
        film = study()
        film['shots'][0]['cast'] = []
        self.assertTrue(check_blocking(film))

    def test_carry_continuity(self):
        film = study()
        first = film['shots'][0]
        first['end'] = 5.2
        first['items'].append('key')
        film['shots'].append(
            {'start': 5.2, 'end': 7.4, 'at': 'office', 'cast': ['outside'], 'items': ['key']}
        )
        door = film['props'][2]['openings'][0]
        del door['close']
        film['props'].extend(
            [
                {'id': 'outside', 'at': 'office', 'profile': 'an', 'type': 'girl', 'standing': True},
                {'id': 'key', 'type': 'treeCharm', 'at': 'office', 'standing': True},
            ]
        )
        door['carry'] = {'take': 4.5, 'cut': 5.2, 'place': 6.35, 'item': 'key', 'to': 'outside'}
        self.assertEqual(check_blocking(film), [])
        for changes in [{'cut': 5.18}, {'take': 4.2}, {'place': 7.19}, {'to': 'nobody'}]:
            broken = deepcopy(film)
            broken['props'][2]['openings'][0]['carry'].update(changes)
            self.assertTrue(check_blocking(broken))
        broken = deepcopy(film)
        broken['props'][4]['standing'] = False
        self.assertTrue(check_blocking(broken))
        film['props'][3]['profile'] = 'mai'
        self.assertTrue(check_blocking(film))

    def test_motion(self):
        film = study()
        with preview(film) as page:
            report = audit(page, film)
            self.assertEqual(report['issueCount'], 0, report)
            self.assertGreaterEqual(report['contacts']['reader:door7']['frames'], 32)
            data = page.evaluate("""async ()=>{
              const {Vector3}=await import('three');
              const p=window.__papercraft,rig=p.scene.getObjectByName('actor-reader');
              const hinge=p.scene.getObjectByName('hinge');
              let previous=[], slip=0, rise=0, low, open=0, closed,point;
              p.restart();p.step(0);
              for(let i=0;i<222;i++){
                if(i)p.step(i/30+1e-8-p.time,30);
                const head=rig.userData.actor.head.getWorldPosition(new Vector3());
                if(!i)low=head.y;
                rise=Math.max(rise,head.y-low);
                if(i===109)point=rig.userData.actor.limbs[1].hand.getWorldPosition(new Vector3());
                for(const [j,{foot}] of rig.userData.actor.limbs.entries()){
                  const grounded=foot.position.y<.18001;
                  const at=foot.getWorldPosition(new Vector3());
                  if(grounded && previous[j])slip=Math.max(slip,at.distanceTo(previous[j]));
                  previous[j]=grounded?at:null;
                }
                open=Math.max(open,hinge.rotation.x);
              }
              closed=hinge.rotation.x;
              p.restart();p.step(0);p.step(109/30+1e-8,60);
              return {rise,open,closed,slip,drift:point.distanceTo(rig.userData.actor.limbs[1].hand.getWorldPosition(new Vector3()))};
            }""")
            print('Seat, steps and hinge', data, flush=True)
            self.assertLess(data['slip'], 0.002)
            self.assertGreater(data['rise'], 0.35)
            self.assertGreater(data['open'], 2)
            self.assertEqual(data['closed'], 0)
            self.assertLess(data['drift'], 1e-5)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and TIMELINE.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional local Noel assets',
    )
    def test_complete_sequence(self):
        from action_demo import draft

        film = compile_story(draft(), json.loads(TIMELINE.read_text(encoding='utf-8-sig')))
        with preview(film) as page:
            report = audit(page, film)
            print('Noel choreography', report, flush=True)
            self.assertEqual(report['issueCount'], 0, report)
            self.assertEqual(report['frames'], 1090)
            self.assertEqual(report['contacts']['charm:carry']['frames'], 85)
            for key in ['charm', 'openAn:door7', 'again:door13']:
                area = report['bounds'][key]
                self.assertTrue(0 < area['top'] < area['bottom'] < 0.64, (key, area))
                self.assertTrue(0 < area['left'] < area['right'] < 1, (key, area))
            for name in ['openAn:door7', 'again:door13', 'charm:pick', 'charm:hang']:
                self.assertLess(report['contacts'][name]['miss'], 0.005)
