"""Acting, contact and framing checks on the real Three.js scene."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from acting_demos import STUDIES, gym
from camera_audit import audit, browser_for
from camera_cues import resolve_cues
from capture import serve
from test_world import validate
from world_plan import ROOT, choose


# Check world coordinates, not cached local pose targets. A correct desired
# grip does not guarantee reachability after the torso leans or a book opens.
CONTACT = """({study, duration}) => {
  const p = window.__papercraft, actors = {}, targets = {};
  p.scene.traverse(node => {
    if (node.userData.actor) actors[node.name.slice(6)] = node;
    if (node.userData.cameraId) targets[node.userData.cameraId] = node;
  });
  const pos = (node,x=0,y=0,z=0) => node.localToWorld(node.position.clone().set(x,y,z));
  const prev = {}, result = {slip:0, contact:0, touch:0, counts:{}, drift:0};
  function grip(id,hand,target) {
    result.contact = Math.max(result.contact, pos(hand).distanceTo(target));
    result.counts[id] = 1 + (result.counts[id] || 0);
  }
  const tracked = study === 'gym' ? actors.girl : study === 'market' ? actors['market:buyer'] : actors.reader;
  const sample = Math.floor(duration * 30 * .719);
  let position;
  p.restart(); p.step(0);
  for (let k=0; k<duration*30; ++k) {
    const t=k/30;
    if(k) p.step(t+1e-8-p.time,30);
    if(k===sample) position=pos(tracked.userData.actor.head);
    for(const [id,node] of Object.entries(actors)) {
      if (id.startsWith('market:') && t>=9.3) continue;
      if ((id==='boy' || id==='girl') && t<4.8) continue;
      for(const {s,hand,foot} of node.userData.actor.limbs) {
        const key = id+s, f = pos(foot);
        if (prev[key] && Math.max(prev[key].height,foot.position.y)<.181)
          result.slip = Math.max(result.slip,prev[key].f.distanceTo(f));
        prev[key] = {f,height:foot.position.y};
        if(id==='reader') {
          const book=targets.book;
          if(s===1) grip(key,hand,pos(book,.399,-.099,.016));
          else if(t<14.2) grip(key,hand,pos(book,-.397,-.129,.016));
          else if(t>14.62) grip('cover',hand,pos(book.getObjectByName('book-cover'),.646,-.129,0));
        }
        if((id==='market:seller' && t<=6.1) || (id==='market:buyer' && t>=5.78)) {
          const side=id==='market:seller'?-1:1;
          grip(key,hand,pos(targets['market:item'],side*.646,0,s*side*.358));
        }
        if(id==='kitchen:cook' && s<0)
          grip(id,hand,pos(node.parent.getObjectByName('timber-ladle'),0,.217,.043));
        if(id==='boy' && s===1 && t>5.84 && t<7){
          const other=actors.girl.userData.actor.limbs[0].hand;
          result.touch=Math.max(result.touch,pos(hand).distanceTo(pos(other)));
        }
      }
    }
  }
  p.restart(); p.step(0); p.step(sample/30+1e-8,60);
  result.drift=position.distanceTo(pos(tracked.userData.actor.head));
  return result;
}"""


class ActingTests(unittest.TestCase):
    def test_voice_cues(self):
        film = gym()
        reaction = next(a for a in film['acts'] if a.get('pose') == 'recoil')
        self.assertAlmostEqual(reaction['t'], 7.005)
        words = dict(words=[dict(w='Nắm tay!', s=1), dict(w='nắm tay', s=5)])
        cue = dict(cue='nắm tay', nth=2, offset=-.08)
        draft = dict(duration=6, shots=[], acts=[dict(t=cue)])
        self.assertAlmostEqual(resolve_cues(draft, words)['acts'][0]['t'], 4.92)
        self.assertEqual(draft['acts'][0]['t'], cue)
        for invalid in [dict(cue='mắt'), dict(cue='tay', offset=-3), dict(cue='tay', nth=0)]:
            draft['acts'][0]['t'] = invalid
            with self.assertRaises(ValueError):
                resolve_cues(draft, words)

    def test_validation(self):
        self.assertTrue(choose('acting', '', ['market'], [])['acting'])
        with TemporaryDirectory() as temp:
            path = Path(temp)/'film.json'
            for fn in STUDIES.values():
                path.write_text(json.dumps(fn()), encoding='utf-8')
                check = validate(path)
                self.assertEqual(check.returncode, 0, check.stdout+check.stderr)
            for invalid in [dict(t=-1), dict(t={'cue': 'đi'}), dict(look=[-2, 0]), dict(blink=1),
                            dict(handL=[1]), dict(id='brush'), dict(mood='x'), dict(holdR='bad'), dict(dur=0)]:
                film = gym()
                film['acts'][0].update(invalid)
                path.write_text(json.dumps(film), encoding='utf-8')
                check = validate(path)
                self.assertIn('ERROR: act #1', check.stdout)

    def test_on_screen(self):
        from playwright.sync_api import sync_playwright
        port, _ = serve(str(ROOT), {})
        with sync_playwright() as pw:
            browser = browser_for(pw)
            for name, fn in STUDIES.items():
                with self.subTest(name=name):
                    film = fn()
                    page = browser.new_page(viewport={'width': 180, 'height': 320})
                    try:
                        page.route('**/film.json', lambda route: route.fulfill(json=film))
                        page.goto(f'http://127.0.0.1:{port}/examples/pho-nang/index.html?capture&size=180x320')
                        page.wait_for_function('!!window.__papercraft?.ready', timeout=45000)
                        report = page.evaluate(CONTACT, dict(study=name, duration=film['duration']))
                        self.assertLess(report['slip'], .005, report)
                        self.assertLess(report['drift'], .001, report)
                        self.assertLess(report['contact'], .012, report)
                        if name == 'gym':
                            self.assertTrue(.1 < report['touch'] < .435, report)
                        elif name == 'market':
                            self.assertEqual(len(report['counts']), 5, report)
                        else:
                            self.assertIn('cover', report['counts'])
                        camera = audit(page, film)
                        self.assertEqual(camera['issueCount'], 0, camera)
                    finally:
                        page.close()
            browser.close()


if __name__ == '__main__':
    unittest.main()
