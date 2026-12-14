"""Advanced direction tests using the renderer and the two original timelines."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import unittest
from copy import deepcopy

from action_plan import infer, suggest
from advanced_demo import gym, noel
from blocking import check_blocking
from camera_audit import audit
from noel_demo import SOURCE
from noel_demo import TIMELINE as HOLIDAY
from story import compile_story
from story_demo import TIMELINE
from test_action import preview


def speech(text):
    return {'duration': 8, 'words': [{'w': w, 's': i * 0.25} for i, w in enumerate(text.split())]}


def compile_demo(fn, timeline):
    return compile_story(fn(), json.loads(timeline.read_text(encoding='utf-8-sig')))


class AdvancedTests(unittest.TestCase):
    def test_context_scopes(self):
        cases = [
            ('Không phải mở hộp mà là đóng cửa.', ['đóng cửa']),
            ('Đừng vội mở hộp, không nên đứng lên.', []),
            ('Không! Mở hộp rồi đứng lên.', ['mở hộp', 'đứng lên']),
            ('Không bị hầm bí, cũng không còn đau.', ['không bị hầm bí', 'không còn đau']),
            ('Mở. Hộp quà', []),
        ]
        for text, expected in cases:
            self.assertEqual([p['cue'] for p in suggest(speech(text))], expected)
        self.assertFalse(suggest(speech('đừng mở hộp'), start=0.25))
        self.assertFalse(suggest(speech('mở hộp'), end=0.25))
        self.assertIsNone(suggest(speech('mở hộp. Đứng lên'))[-1]['previous'])
        paused = speech('Không mở hộp')
        for w in paused['words'][1:]:
            w['s'] += 1.2
        self.assertEqual(suggest(paused)[0]['cue'], 'mở hộp')

    def test_linked_reactions(self):
        for link, relation in [('nên', 'result'), ('nhưng', 'contrast')]:
            track = speech(f'mở hộp {link} giật mình')
            hit = suggest(track)[-1]
            self.assertEqual((hit['relation'], hit['previous']), (relation, 0))
            shot = {
                'direction': {'lead': 'a', 'partner': 'b', 'intent': 'context'},
                'start': 0,
                'end': 4,
                'id': 's',
            }
            infer(shot, track)
            self.assertEqual(shot['direction']['on'], 0.75)
            self.assertEqual(shot['acts'][0]['lookAt'], 'a')
            self.assertEqual(shot['acts'][0]['id'], 'b')
        # Skip a winning cue when there is no room left to act.
        shot = {'direction': {'lead': 'a', 'intent': 'context'}, 'start': 0, 'end': 1.15, 'id': 's'}
        infer(shot, track)
        self.assertEqual(shot['direction']['on'], 0)

    def test_bad_grasp(self):
        film = compile_demo(gym, TIMELINE)
        pair = next(p for p in film['props'] if p['id'] == 'pair')
        old = deepcopy(pair['grasp'])
        self.assertEqual(old['take'], 16.2)
        for change in [
            {'anchor': [0, 0]},
            {'load': -1},
            {'put': 16.3},
            {'hand': 'F'},
            {'by': 'minh'},
            {'grip': 'missing'},
            {'carried': True},
            {'from': [0, None, 2]},
        ]:
            pair['grasp'] = {**old, **change}
            self.assertTrue(check_blocking(film), change)
        pair['grasp'] = old
        film['moves'].append({'id': 'pair', 't': 11, 'to': [1, 2]})
        self.assertTrue(check_blocking(film))
        film['moves'].pop()
        film['acts'].append({'id': 'guide', 'holdL': 'dumbbell', 't': 16.6})
        self.assertTrue(any('free hand' in msg for msg in check_blocking(film)))

    def test_shoulder(self):
        film = compile_demo(gym, TIMELINE)
        shot = next(s for s in film['shots'] if s['id'] == 'high-five')
        key = shot['camera'][0]
        key.update(shoulder='friend', follow='face:minh')
        self.assertEqual(check_blocking(film), [])
        for target in ['face:friend', 'feet:minh', 'face:guide', 'face:unknown']:
            key['follow'] = target
            self.assertTrue(check_blocking(film))

    def check_take(self, report, keys):
        self.assertEqual(report['issueCount'], 0, report['issues'])
        for k in keys:
            name = k + ':grasp'
            self.assertGreater(report['contacts'][name]['frames'], 30)
            self.assertLess(report['contacts'][name + ':rest']['miss'], 0.005)
            area = report['bounds'][name]
            self.assertTrue(
                0 < area['left'] < area['right'] < 1 and 0 < area['top'] < area['bottom'] < 0.64, area
            )

    def test_gym(self):
        film = compile_demo(gym, TIMELINE)
        with preview(film) as page:
            self.check_take(audit(page, film), ['pair'])
            result = page.evaluate("""async ()=>{
                const {Vector3}=await import('three');
                const p=window.__papercraft, actor=p.scene.getObjectByName('actor-minh').userData.actor;
                p.restart();p.step(0);p.step(30.48+1e-8,30);
                let slip=0,previous=[],stance=0,peak=0;
                for(let i=0;i<23;i++){
                    if(i)p.step(1/30,30);
                    for(const [j,{foot}] of actor.limbs.entries()){
                        const at=foot.getWorldPosition(new Vector3());
                        const grounded=foot.position.y<.180001;
                        if(grounded && previous[j]){
                            slip=Math.max(slip,at.distanceTo(previous[j]));
                            stance++;
                        }
                        peak=Math.max(peak,foot.position.y-.18);
                        previous[j]=grounded?at:null;
                    }
                }
                return {slip,stance,peak};
            }""")
            self.assertGreaterEqual(result['stance'], 16)
            self.assertLess(result['slip'], 0.002)
            self.assertGreater(result['peak'], 0.14)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and HOLIDAY.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional local Noel assets',
    )
    def test_noel(self):
        film = compile_demo(noel, HOLIDAY)
        shock = [a for a in film['acts'] if a.get('mood') == 'shock' and a['id'] == 'khoa']
        self.assertAlmostEqual(shock[0]['t'], 5.8)
        with preview(film) as page:
            report = audit(page, film)
            self.check_take(report, ['offering', 'limit'])
            self.assertEqual(report['contacts']['charm:carry']['frames'], 85)
