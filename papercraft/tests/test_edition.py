"""Regression checks for load, spoken paths and sparse contact sound."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import unittest
from copy import deepcopy

import numpy as np
from blocking import check_blocking
from camera_audit import audit
from cinema_demo import edition
from foley import PALETTE, RATE, level, render, schedule, synth
from noel_demo import SOURCE
from noel_demo import TIMELINE as HOLIDAY
from story_paths import PATHS
from test_action import preview
from test_cinema import compile_demo
from test_noel import CHECK
from test_story import MEASURE


class EditionTests(unittest.TestCase):
    def test_same_voice(self):
        films = []
        for path in PATHS:
            draft = edition('gym', path)
            source = deepcopy(draft)
            movie = compile_demo(draft)
            self.assertEqual(draft, source)
            self.assertEqual(compile_demo(draft), movie)
            films.append(movie)
            beats = movie['storyBeats']
            self.assertEqual(len({b['scene'] for b in beats}), 3)
            self.assertEqual({b['arcStage'] for b in beats}, {'setup', 'turn', 'payoff'})
            self.assertFalse(any(b['cue'] in ('bấm giỏ', 'xem thử') for b in beats))
            self.assertEqual(films[0]['shots'], movie['shots'])
            self.assertEqual(films[0]['moves'], movie['moves'])
            self.assertEqual(schedule(films[0]), schedule(movie))
        self.assertEqual(len({tuple(b['cue'] for b in f['storyBeats']) for f in films}), len(PATHS))
        movie = compile_demo(edition('gym'))
        opening, turn, end = movie['storyBeats']
        self.assertEqual((opening['glanceAt'], end['glanceAt']), ('boy', 'minh'))
        # The original word lands during an insert on the palms. Show the
        # invitation before that insert and the reaction after the final one.
        self.assertLess(opening['t'] + opening['dur'], 5.81)
        self.assertGreaterEqual(end['t'], 31.87)
        self.assertLess(end['t'] + end['dur'], 32.8)
        self.assertEqual(turn['reaction'], 'wince')
        self.assertEqual(sum('glanceAt' in a for a in movie['acts']), 4)

    def test_invalid(self):
        draft = edition('gym')
        for override in [
            {'arc': {}},
            {'storyProfile': 'missing'},
            {'storyPath': 'nonsense'},
            {'inertia': 1},
            {'soundDesign': 'missing'},
        ]:
            with self.assertRaises(ValueError):
                compile_demo(dict(draft, **override))
        movie = compile_demo(draft)
        next(a for a in movie['acts'] if 'glanceAt' in a)['glanceAt'] = 'guide'
        self.assertTrue(check_blocking(movie))

    def test_sound_selection(self):
        movie = compile_demo(edition('gym'))
        self.assertEqual(
            [(t, n) for t, n, *_ in schedule(movie)],
            [(5.46, 'wings'), (20.44, 'cloth'), (31.57, 'palm')],
        )
        shot = next(s for s in movie['shots'] if s['id'] == 'high-five')
        shot['muteFoley'] = True
        self.assertEqual(len(schedule(movie)), 2)
        shot['muteFoley'] = False
        act = next(a for a in movie['acts'] if 'foley' in a)
        act['dur'] += 0.08
        self.assertEqual(schedule(movie)[-1][:2], (31.65, 'palm'))
        act['foley'] = False
        self.assertEqual(schedule(movie)[-1][1], 'wings')
        act['foley'] = 'cash'
        self.assertTrue(check_blocking(movie))

    def test_sound_envelope(self):
        for name in PALETTE:
            x = synth(name, 3)
            spectrum = np.abs(np.fft.rfft(x)) ** 2
            self.assertLess(
                spectrum[np.fft.rfftfreq(len(x), 1 / RATE) > 5000].sum() / spectrum.sum(),
                0.01,
            )
            hits = [(0.2, name, 'fixture', 0.45)]
            ref = np.full(RATE, 0.1)
            stem = render(hits, ref, 0.5)
            self.assertTrue(np.array_equal(stem, render(hits, ref, 0.5)))
            self.assertFalse(np.any(stem[: RATE // 5]))
            self.assertFalse(np.any(stem[round(RATE * 0.45) :]))
            self.assertLessEqual(np.max(np.abs(stem)), 0.146)
            self.assertLess(level(stem), 0.026)
            self.assertGreater(level(stem), level(render(hits, ref * 0.2, 0.5)))

    def test_weight_and_contacts(self):
        movie = compile_demo(edition('gym'))
        poses = []
        for enabled in (False, True):
            with preview(dict(movie, inertia=enabled)) as page:
                poses.append(
                    page.evaluate("""()=>{
                  const p=window.__papercraft;
                  const a=p.scene.getObjectByName('actor-first').userData.actor;
                  return [11.75,11.89,12.49,11.89].map(t=>{
                    p.restart(); p.step(0); p.step(t+1e-8,30);
                    return [a.pelvis.position.y,a.limbs[1].hand.position.y,a.limbs[1].foot.position.y];
                  });
                }""")
                )
                if enabled:
                    report = page.evaluate(MEASURE, movie)
                    self.assertGreaterEqual(report['contact'], 6)
                    self.assertEqual(report['hidden'] + report['missingGear'], 0)
                    for key in ('miss', 'barMiss', 'padMiss'):
                        self.assertLess(report[key], 0.005)
                    stats = audit(page, movie)
                    self.assertEqual(stats['issueCount'], 0, stats['issues'])
        base, heavy = poses
        self.assertAlmostEqual(base[0][0], heavy[0][0], places=5)
        self.assertGreater(base[1][0] - heavy[1][0], 0.06)
        self.assertGreater(base[1][1] - heavy[1][1], 0.05)
        self.assertAlmostEqual(base[2][1], heavy[2][1], places=5)
        self.assertAlmostEqual(base[1][2], heavy[1][2], places=5)
        np.testing.assert_allclose(heavy[1], heavy[3], atol=1e-6)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and HOLIDAY.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional Noel',
    )
    def test_noel_paths(self):
        for path in PATHS:
            movie = compile_demo(edition('noel', path), HOLIDAY)
            self.assertEqual(
                [n for _, n, *_ in schedule(movie)],
                ['wood', 'paper', 'ornament', 'paper'],
            )
        movie = compile_demo(edition('noel'), HOLIDAY)
        with preview(movie) as page:
            report = page.evaluate(CHECK, movie)
            self.assertEqual(report['wrong'], 0)
            self.assertGreaterEqual(report['both'], 6)
            self.assertLess(report['miss'], 0.005)
            stats = audit(page, movie)
            self.assertEqual(stats['issueCount'], 0, stats['issues'])
            self.assertLess(stats['contacts']['charm:hang']['miss'], 0.005)
