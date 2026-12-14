"""Check moving pairs, off-axis framing and hand/parcel continuity in Three.js."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import unittest
from copy import deepcopy

from blocking import check_blocking
from camera_audit import audit
from ensemble_demo import gym, noel
from foley import schedule
from noel_demo import SOURCE
from noel_demo import TIMELINE as HOLIDAY
from test_action import preview
from test_cinema import compile_demo
from test_story import MEASURE

# Compare both sides at the cut, not just screen position. Wrist position
# is measured in body units so a move between locations is allowed.
SEAMS = """film=>{
  const p=window.__papercraft;
  function pose(ref,t) {
    p.restart();p.step(0);p.step(t,30);
    const [part,id]=ref.split(':');
    const root=p.scene.getObjectByName('actor-'+id), a=root.userData.actor;
    const nodes=part==='face'?[a.torso,a.head,a.pelvis,...a.limbs.map(l=>l.hand)]
      :[a.limbs[part==='handL'?0:1].hand];
    return nodes.flatMap(n=>[...n.position.toArray(), ...n.quaternion.toArray()]);
  }
  return film.shots.filter(s=>s.match?.carryPose).map(s=>{
    const a=pose(s.match.from,s.start-1e-6), b=pose(s.match.to,s.start+1e-6);
    pose(s.match.to,s.end-.01);
    const c=pose(s.match.to,s.start+1e-6);
    const diff=v=>Math.max(...b.map((n,i)=>Math.abs(n-v[i])));
    return [s.id,diff(a),diff(c)];
  });
}"""


class EnsembleTests(unittest.TestCase):
    def test_task_cues(self):
        draft = gym()
        original = deepcopy(draft)
        film = compile_demo(draft)
        self.assertEqual(draft, original)
        self.assertFalse(any('tasks' in s for s in film['shots']))
        acts = [a for a in film['acts'] if a['id'] == 'spotter']
        self.assertTrue(acts[0].get('handL') and acts[0].get('handR'))
        self.assertEqual(acts[-1]['pose'], 'cheer')
        self.assertGreater(
            acts[-1]['t'], max(a['t'] for a in film['acts'] if a['id'] == 'test' and a.get('pose') == 'lift')
        )
        for invalid in [{'partner': 'runner'}, {'kind': 'unknown'}, {'on': 0.15}, {'on': 1.95}]:
            copy = deepcopy(draft)
            next(s for s in copy['scenes'] if 'tasks' in s)['tasks'][0].update(invalid)
            with self.assertRaises(ValueError):
                compile_demo(copy)

    def test_bad_marks(self):
        for invalid in [
            {'weight': 1},
            {'roll': 9},
            {'partner': 'face:first'},
            {'weight': 0},
            {'partner': 'face:runner'},
        ]:
            film = compile_demo(gym())
            next(s for s in film['shots'] if s['id'] == 'first-rep')['camera'][0].update(invalid)
            self.assertTrue(check_blocking(film))
        film = compile_demo(gym())
        next(s for s in film['shots'] if 'match' in s)['match']['carryPose'] = 2
        self.assertTrue(check_blocking(film))

    def check_seams(self, page, film):
        seams = page.evaluate(SEAMS, film)
        self.assertEqual(len(seams), 2)
        for name, delta, replay in seams:
            self.assertLess(delta, 0.0001, (name, delta))
            self.assertLess(replay, 1e-5, name)
        stats = audit(page, film)
        self.assertEqual(stats['issueCount'], 0, stats['issues'])
        return stats

    def test_gym(self):
        film = compile_demo(gym())
        self.assertEqual([s[1] for s in schedule(film)], ['wings', 'cloth', 'palm'])
        with preview(film) as page:
            self.check_seams(page, film)
            report = page.evaluate(MEASURE, film)
            self.assertGreaterEqual(report['contact'], 6)
            self.assertLess(max(report[k] for k in ('miss', 'barMiss', 'padMiss')), 0.005)
            self.assertEqual(report['hidden'] + report['missingGear'], 0)
            view = page.evaluate("""async ()=>{
                const {Vector3}=await import('three'),p=window.__papercraft;
                const seek=t=>{p.restart();p.step(0);p.step(t+1e-8,30);};
                const actor=id=>p.scene.getObjectByName('actor-'+id);
                seek(11.52);
                const eyes=id=>actor(id).userData.actor.head.getWorldPosition(new Vector3());
                const aim=eyes('first').lerp(eyes('spotter'),.39);
                aim.y-=.87; aim.project(p.camera);
                seek(14.2);
                const roll=new Vector3(0,1,0).applyQuaternion(p.camera.quaternion).x;
                seek(25.83);
                const elevation=p.camera.position.y-p.target.y;
                seek(4.9);
                const from=actor('runner').getWorldPosition(new Vector3());
                seek(5.7);
                return [(aim.x+1)/2,(1-aim.y)/2,roll,elevation,
                    from.distanceTo(actor('runner').getWorldPosition(new Vector3()))];
            }""")
            self.assertAlmostEqual(view[0], 0.5, places=4)
            self.assertAlmostEqual(view[1], 0.41, places=4)
            self.assertGreater(abs(view[2]), 0.02)
            self.assertLess(view[3], 0)
            self.assertGreater(view[4], 1)

    @unittest.skipUnless(
        (SOURCE / 'pieces.js').is_file() and HOLIDAY.is_file() and (SOURCE / 'product-cut.png').is_file(),
        'optional local Noel',
    )
    def test_noel(self):
        film = compile_demo(noel(), HOLIDAY)
        for field, val in [('put', 0.1), ('exchange', 'missing'), ('surface', 'seat')]:
            copy = deepcopy(film)
            next(s for s in copy['shots'] if s['id'] == 'more')['match']['keep'][field] = val
            self.assertTrue(check_blocking(copy))
        with preview(film) as page:
            contacts = self.check_seams(page, film)['contacts']
            for key in ('gift:carry', 'gift:rest'):
                self.assertGreater(contacts[key]['frames'], 15)
                self.assertLess(contacts[key]['miss'], 0.005)
            values = page.evaluate("""()=>{
               const p=window.__papercraft;
               const lights=p.scene.getObjectByName('lights-invite');
               return [.94,1.28,4.11,28.01,33.15,.94].map(t=>{
                 p.restart();p.step(0);p.step(t+1e-8,30);
                 return lights.visible;
               });
            }""")
            self.assertEqual(values, [False, True, True, True, False, False])
