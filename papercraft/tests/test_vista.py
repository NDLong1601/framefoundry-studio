"""Check location cues, continuity at cuts and the final framing on the real rigs."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import unittest
from copy import deepcopy

import ensemble_demo
from blocking import check_blocking
from camera_audit import audit
from foley import schedule
from noel_demo import SOURCE
from test_action import preview
from test_cinema import compile_demo
from vista_demo import HOLIDAY, gym, noel


class VistaTests(unittest.TestCase):
    def test_cue_validation(self):
        film = compile_demo(gym())
        self.assertEqual(schedule(film), schedule(compile_demo(ensemble_demo.gym())))
        for change in [
            {'kind': 'cable'},
            {'kind': 'crossing'},
            {'kind': 'market'},
            {'t': -1},
            {'t': True},
            {'extra': 1},
        ]:
            copy = deepcopy(film)
            copy['shots'][0]['background'][0].update(change)
            self.assertTrue(check_blocking(copy), change)
        for change in [{'layout': 'classic'}, {'life': 'off'}]:
            copy = deepcopy(film)
            copy['world'].update(change)
            self.assertTrue(check_blocking(copy))
        film['shots'][0]['background'] *= 2
        self.assertTrue(check_blocking(film))

    def test_gym(self):
        film = compile_demo(gym())
        with preview(film) as page:
            samples = page.evaluate("""()=>{
              const p=window.__papercraft, rail=p.scene.getObjectByName('rail-gym');
              const train=rail.getObjectByName('local-train');
              const boat=p.scene.getObjectByProperty('name','sailboat');
              return [.15,.65,4.84,5.42,12,24.8,.15].map(t=>{
                p.restart();p.step(0);p.step(t,30);
                return [rail.visible,train.position.x,boat.position.x];
              });
            }""")
            self.assertEqual([s[0] for s in samples], [True, True, False, False, False, True, True])
            self.assertGreater(samples[1][1] - samples[0][1], 3)
            self.assertLess(samples[3][2], samples[2][2] - 1.4)
            self.assertEqual(samples[0], samples[-1])
            stats = audit(page, film)
            self.assertFalse(stats['issueCount'], stats['issues'])
            self.assertLess(stats['bounds']['pair:grasp']['bottom'], 0.64)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and HOLIDAY.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional local Noel',
    )
    def test_noel(self):
        film = compile_demo(noel(), HOLIDAY)
        self.assertEqual(schedule(film), schedule(compile_demo(ensemble_demo.noel(), HOLIDAY)))
        bad = deepcopy(film)
        hang = next(s for s in bad['shots'] if s['id'] == 'hang')
        hang['background'][-1]['t'] = hang['end'] - hang['start'] - 0.12
        self.assertTrue(check_blocking(bad))
        with preview(film) as page:
            samples = page.evaluate("""()=>{
              const p=window.__papercraft, get=name=>p.scene.getObjectByName(name);
              const office=get('cable-office'), market=get('market-square');
              const bulbs=market.children.filter(n=>n.name==='warm-pool');
              return [3.71,3.73,12,26.6,26.98,27.43,27.49,26.98].map(t=>{
                p.restart();p.step(0);p.step(t,30);
                const lit=bulbs.filter(b=>b.material.opacity>.25).length;
                return [office.visible,office.getObjectByName('gondola').position.x,market.visible,lit];
              });
            }""")
            self.assertAlmostEqual(samples[1][1] - samples[0][1], 0.02 * 2.86, places=5)
            self.assertEqual([s[0] for s in samples], [True, True, False, False, False, False, True, False])
            self.assertEqual([s[2] for s in samples], [False, False, False, True, True, True, False, True])
            self.assertEqual(samples[3][3], 0)
            self.assertTrue(0 < samples[4][3] < samples[5][3])
            self.assertEqual(samples[4], samples[-1])
            stats = audit(page, film)
            self.assertFalse(stats['issueCount'], stats['issues'])
            self.assertLess(stats['bounds']['charm']['bottom'], 0.64)
