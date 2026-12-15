"""Regression tests for the three direction audits and check.py integration."""
import io
import json
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import check
import composition_audit as layout
import motion_audit as motion
import voice_action_audit as voice
from scene_samples import targets


def frames(n=15, height=.45, visible=1):
    return [dict(t=i/5, k=0, subjects={'mai': dict(height=height, visible=visible,
                 hits=12, pose=[0.0]*35)}) for i in range(n)]


class DirectionTests(unittest.TestCase):
    def setUp(self):
        self.shot = dict(id='shop', start=0, end=3, cast=['mai'], items=[])
        self.film = dict(duration=3, props=[dict(id='mai', type='girl'), dict(id='box', type='box')],
                         shots=[self.shot], acts=[])

    def speech(self, text, t=1):
        return voice.audit(self.film, dict(words=[{'s': t+i*.2, 'w': w} for i,w in enumerate(text.split())]))

    def test_camera_does_not_count_as_acting(self):
        rows = frames()
        for i, row in enumerate(rows):
            row['subjects']['mai']['height'] += i*.02
        self.assertTrue(motion.audit(self.film, rows))
        for i, row in enumerate(rows):
            row['subjects']['mai']['pose'][15] += i*.06
        self.assertFalse(motion.audit(self.film, rows))

    def test_short_hold_and_reaction(self):
        self.assertFalse(motion.audit(self.film, frames(8)))
        self.film['acts'] = [dict(id='mai', t=1.3, reaction='notice', dur=.45)]
        self.assertFalse(motion.audit(self.film, frames()))

    def test_repeat(self):
        self.film['acts'] = [dict(id='mai', t=t, pose='talk') for t in [0,1,2]]
        self.assertTrue(motion.audit(self.film, []))
        self.film['acts'][1]['pose'] = 'clasp'
        self.assertFalse(motion.audit(self.film, []))

    def test_empty_tiny_and_occluded(self):
        for rows in [frames(visible=0), frames(height=.16), frames(visible=.22)]:
            self.assertTrue(layout.audit(self.film, rows))
        self.assertFalse(layout.audit(self.film, frames(4, visible=0)))
        self.assertFalse(layout.audit(self.film, frames()))

    def test_reveal_and_product_cutaway(self):
        self.shot.update(reveal=1.3, cast=[], items=['box'])
        self.assertEqual(targets(self.film, self.shot), ['box'])
        self.assertFalse(layout.audit(self.film, frames(6, height=.08)))
        self.assertFalse(self.speech('sản phẩm mới'))

    def test_voice_gap(self):
        self.assertTrue(self.speech('câu này có lời'))
        self.assertTrue(voice.audit(self.film, {'words': []}))

    def test_wrong_action_and_timing(self):
        self.film['acts'] = [dict(id='mai', t=1, pose='idle')]
        self.assertTrue(self.speech('bấm giỏ'))
        self.film['acts'][0]['pose'] = 'pointDown'
        self.assertFalse(self.speech('bấm giỏ'))
        self.film['acts'][0]['t'] = 2.5
        self.assertTrue(self.speech('bấm giỏ'))

    def test_props_and_negation(self):
        self.film['acts'] = [dict(id='mai', t=1, pose='reachR')]
        self.assertTrue(self.speech('mở hộp'))
        self.assertFalse(self.speech('đừng mở hộp'))
        self.shot['items'] = ['box']
        self.assertFalse(self.speech('mở hộp'))
        self.assertTrue(self.speech('đường chỉ'))
        self.film['props'][1]['voiceTags'] = ['đường chỉ']
        self.assertFalse(self.speech('đường chỉ'))

    def test_custom_voice_tag_and_cut(self):
        self.film['props'][1]['voiceTags'] = ['Hộp màu xanh']
        self.film['acts'] = [dict(id='mai', t=.9, pose='talk')]
        self.assertTrue(self.speech('hộp màu xanh'))
        self.shot['end'] = 1.1
        self.film['shots'].append(dict(id='insert',start=1.1,end=3,cast=[],items=['box']))
        self.assertFalse(self.speech('hộp màu xanh'))

    def test_samples(self):
        for name in ('ao-phao-v2','mau-7-coc-giu-nhiet'):
            folder = ROOT / 'examples' / name
            film, timeline = (json.loads((folder / file).read_text(encoding='utf-8-sig'))
                              for file in ('film.json','timeline.json'))
            self.assertEqual(voice.audit(film, timeline), [])

    def test_check_failure_and_legacy(self):
        folder = ROOT / 'examples' / 'ao-phao-v2'
        called = []
        def fake(script, *args):
            called.append(script)
            return (1, '  motion 2.00s test\n', '') if script == 'scene_samples.py' else (0, '', '')
        opts = SimpleNamespace(no_build=True, serial=True, legacy=False)
        with patch.object(check,'run',fake), redirect_stdout(io.StringIO()):
            self.assertFalse(check.check(str(folder), opts))
            self.assertIn('voice_action_audit.py', called)
            called.clear()
            opts.legacy = True
            self.assertTrue(check.check(str(folder), opts))
            self.assertNotIn('scene_samples.py', called)
            self.assertNotIn('voice_action_audit.py', called)
