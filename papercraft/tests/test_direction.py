"""Test direction independently of local film assets."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import unittest
from copy import deepcopy

from story import compile_story


class DirectionTests(unittest.TestCase):
    def setUp(self):
        self.plan = {
            'lead': 'a',
            'partner': 'b',
            'on': {'cue': 'luật'},
            'intent': 'surprise',
            'focus': [0.4, -0.8],
        }
        self.scene = {'id': 'catch', 'at': 'office', 'cast': ['a', 'b'], 'start': 1, 'direction': self.plan}
        self.story = {
            'props': [
                {'id': 'a', 'at': 'office', 'type': 'girl', 'temperament': 'lively', 'dx': -1.86},
                {'id': 'b', 'at': 'office', 'type': 'boy', 'temperament': 'measured', 'dx': 1.86},
            ],
            'scenes': [{'id': 'intro', 'start': 0}, self.scene],
        }
        self.timeline = {'duration': 5, 'words': [{'w': 'Luật!', 's': 2.3}]}

    def test_retime(self):
        source = deepcopy(self.story)
        for t in [1.92, 2.3]:
            self.timeline['words'][0]['s'] = t
            film = compile_story(self.story, self.timeline)
            scene = film['shots'][1]
            self.assertNotIn('direction', scene)
            self.assertAlmostEqual(scene['camera'][2]['t'], t - 1)
            self.assertEqual(
                [k.get('follow') for k in scene['camera'] if k.get('cut')], ['face:a', 'face:b']
            )
            before, hit, reply, settle = film['acts']
            self.assertLess(before['t'], t)
            self.assertEqual(hit['t'], t)
            self.assertEqual(hit['accent'], 'recoil')
            self.assertAlmostEqual(reply['t'], t + 0.31)
            self.assertEqual(reply['lookAt'], 'a')
            self.assertEqual(settle['lookAt'], 'b')
        self.assertEqual(source, self.story)

    def test_short_beat_and_manual_camera(self):
        self.plan['on'] = {'fraction': 0.75}
        result = compile_story(self.story, self.timeline)
        self.assertFalse(any(k.get('cut') for k in result['shots'][1]['camera']))
        self.scene.update(camera=[{'t': 0, 'dist': 32}], acts=[{'t': 0.47, 'id': 'a', 'handL': [0, 1, 0]}])
        result = compile_story(self.story, self.timeline)
        self.assertEqual(result['shots'][1]['camera'], self.scene['camera'])
        self.assertEqual(result['acts'][0]['handL'], [0, 1, 0])
        del self.plan['partner']
        del self.scene['camera']
        result = compile_story(self.story, self.timeline)
        self.assertTrue(all(k['follow'] == 'face:a' for k in result['shots'][1]['camera']))

    def test_invalid_plans(self):
        for update in [
            {'partner': 'a'},
            {'intent': 'oops'},
            {'on': 3.85},
            {'on': -1},
            {'focus': [1.2, 0]},
            {'on': {'cue': 'absent'}},
            {'wrong': True},
        ]:
            self.scene['direction'] = dict(self.plan, **update)
            with self.assertRaises(ValueError):
                compile_story(self.story, self.timeline)
        self.scene['direction'] = self.plan
        self.scene['cast'] = ['b']
        with self.assertRaises(ValueError):
            compile_story(self.story, self.timeline)

    def test_calendar_and_handover(self):
        self.story['props'].append(
            {'id': 'box', 'type': 'adventBox', 'openings': [{'day': 9, 't': self.plan['on']}]}
        )
        self.scene['exchanges'] = [{'id': 'x', 'from': 'a', 'to': 'b', 'item': 'parcel', 't': 1.45}]
        film = compile_story(self.story, self.timeline)
        self.assertEqual(film['props'][-1]['openings'][0]['t'], 2.3)
        self.assertEqual([film['exchanges'][0][k] for k in ['start', 't', 'end']], [1, 2.45, 5])
