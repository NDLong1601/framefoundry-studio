"""Measure film continuity, background cues, weight and contacts in the browser."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import unittest
from copy import deepcopy

from blocking import check_blocking
from camera_audit import audit
from cinema_demo import gym, noel
from noel_demo import SOURCE
from noel_demo import TIMELINE as HOLIDAY
from story import compile_story
from story_demo import TIMELINE
from test_action import preview
from test_noel import CHECK
from test_story import MEASURE


def compile_demo(source, timeline=TIMELINE):
    return compile_story(source, json.loads(timeline.read_text(encoding='utf-8-sig')))


class CinemaTests(unittest.TestCase):
    def test_arc(self):
        source = gym()
        original = deepcopy(source)
        film = compile_demo(source)
        self.assertEqual(source, original)
        beats = [(a['arcStage'], a['id'], a['reaction']) for a in film['acts'] if 'arcStage' in a]
        self.assertEqual(
            beats,
            [('setup', 'girl', 'doubleTake'), ('turn', 'mai', 'wince'), ('payoff', 'friend', 'laugh')],
        )
        for delta in [{'id': 'minh'}, {'scene': 'date'}, {'reaction': 'broken'}, {'dur': 0.1}]:
            copy = deepcopy(source)
            copy['arc']['payoff'].update(delta)
            with self.assertRaises(ValueError):
                compile_demo(copy)
        del source['arc']['setup']
        with self.assertRaisesRegex(ValueError, 'payoff'):
            compile_demo(source)

    def test_invalid_match(self):
        for delta in [
            {'from': 'handL:test'},
            {'from': 'face:test'},
            {'to': 'handR:friend'},
            {'frame': [0, 0.4]},
            {'dist': 5},
        ]:
            movie = gym()
            shot = next(s for s in movie['scenes'] if s['id'] == 'fingers')
            shot['match'].update(delta)
            with self.assertRaisesRegex(ValueError, 'match'):
                compile_demo(movie)
        film = compile_demo(gym())
        del next(s for s in film['shots'] if s['id'] == 'grip')['camera'][0]['follow']
        self.assertTrue(check_blocking(film))

    def test_background_and_reaction(self):
        film = compile_demo(gym())
        shot = next(s for s in film['shots'] if s['id'] == 'date')
        for event in [
            {'kind': 'birds', 't': 0, 'position': [0, 1]},
            {'kind': 'fake', 't': 0},
            {'kind': 'birds', 't': 8, 'position': [0, 0, 0]},
            {'kind': 'lights', 'item': 'pair', 'points': [[0, 1, 0]], 't': 0},
        ]:
            shot['background'] = [event]
            self.assertTrue(check_blocking(film))
        del shot['background']
        self.assertEqual(check_blocking(film), [])
        film['cinematic'] = False
        self.assertTrue(check_blocking(film))

    def check_camera(self, page, film):
        stats = audit(page, film)
        self.assertEqual(stats['issueCount'], 0, stats['issues'])
        self.assertEqual(len(stats['matches']), 2)
        for m in stats['matches']:
            self.assertLess(m['error'], 0.002, m)
        return stats

    def test_sport(self):
        film = compile_demo(gym())
        with preview(film) as page:
            report = page.evaluate(MEASURE, film)
            self.assertLess(report['miss'], 0.005, report)
            self.assertLess(report['barMiss'], 0.005, report)
            self.assertLess(report['padMiss'], 0.002, report)
            self.assertGreaterEqual(report['contact'], 6)
            self.assertEqual(report['hidden'] + report['missingGear'], 0)
            stats = self.check_camera(page, film)
            self.assertLess(stats['contacts']['pair:grasp:rest']['miss'], 0.005)
            for area in [stats['bounds']['pair:grasp'], *report['bounds'].values()]:
                self.assertTrue(
                    0 < area['left'] < area['right'] < 1 and 0 < area['top'] < area['bottom'] < 0.64, area
                )
            pose = page.evaluate("""()=>{
              const p=window.__papercraft, find=name=>p.scene.getObjectByName(name);
              const a=find('actor-minh').userData.actor;
              const flock=find('birds-high-five'),bird=flock.getObjectByName('finch-0');
              function sample(t) {
                 p.restart(); p.step(0); p.step(t+1e-8,30);
                 return [a.pelvis.rotation.y,a.torso.rotation.y,a.head.rotation.y,
                         bird.position.y,bird.getObjectByName('wing').rotation.x,flock.visible];
              }
              return [sample(30.72),sample(31.36),sample(33.12),sample(30.72)];
            }""")
            before, after, off, replay = pose
            self.assertTrue(before[-1] and after[-1] and not off[-1])
            self.assertGreater(after[3] - before[3], 0.5)
            self.assertGreater(abs(after[4] - before[4]), 0.15)
            self.assertGreater(abs(before[0] - before[1]), 0.025)
            for x, y in zip(before, replay):
                self.assertAlmostEqual(x, y, places=5)
            # Measure the whole perched flock against the top of the subtitle
            # pill. The camera focus alone stays clear even when the feet do not.
            bottom = page.evaluate("""async ()=>{
              const {Box3,Vector3}=await import('three');
              const p=window.__papercraft, flock=p.scene.getObjectByName('birds-date');
              p.restart();p.step(0);p.step(4.8+1e-8,30);
              let bottom=0;
              for(let i=0;i<30;i++){
                if(i)p.step(1/30,30);
                const box=new Box3().setFromObject(flock);
                for(let j=0;j<8;j++){
                  const pt=new Vector3(...['x','y','z'].map((axis,k)=>
                    ((j>>k)&1?box.min:box.max)[axis])).project(p.camera);
                  bottom=Math.max(bottom,(1-pt.y)/2);
                }
              }
              return bottom;
            }""")
            self.assertTrue(0.3 < bottom < 0.64, bottom)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and HOLIDAY.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional local Noel assets',
    )
    def test_noel(self):
        film = compile_demo(noel(), HOLIDAY)
        with preview(film) as page:
            report = page.evaluate(CHECK, film)
            self.assertEqual(report['wrong'], 0)
            self.assertGreaterEqual(report['both'], 6)
            self.assertLess(report['miss'], 0.005, report)
            stats = self.check_camera(page, film)
            self.assertEqual(stats['contacts']['charm:carry']['frames'], 85)
            self.assertLess(stats['contacts']['charm:hang']['miss'], 0.005)
            data = page.evaluate("""()=>{
                const p=window.__papercraft,s=p.scene.getObjectByName('lights-hang');
                return [26.55,26.82,27.3,27.6,26.82].map(t=>{
                   p.restart();p.step(0);p.step(t+1e-8,30);
                   return s.visible?s.children.filter(b=>b.scale.x>.1).length:0;
                });
            }""")
            self.assertEqual(data[0], 0)
            self.assertTrue(0 < data[1] < data[2] == 8, data)
            self.assertEqual(data[3], 0)
            self.assertEqual(data[4], data[1])
