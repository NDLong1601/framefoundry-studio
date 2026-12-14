"""Retiming, story continuity and on-screen checks using the existing X-Sport material."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import unittest
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory

from camera_audit import audit, browser_for
from capture import serve
from story import compile_story
from story_demo import END, TIMELINE, build, draft
from test_world import ROOT, validate

# Sample the real glove contact surfaces and the projected corners of the
# product images. Checking the focus point alone would miss a cropped card.
MEASURE = """async film => {
  const {Box3, Vector3} = await import('three');
  const p = window.__papercraft, actors = {}, props = {};
  p.scene.traverse(n=>{
    if (n.userData.actor) actors[n.name.slice(6)] = n.userData.actor;
    if (n.userData.filmPropId) props[n.userData.filmPropId] = n;
  });
  const results = {contact:0,miss:0, barMiss:0, pullFrames:0, hidden:0, missingGear:0, bounds:{}};
  results.pressFrames=0;
  results.padMiss=0;
  results.compressed=1;
  const edge = hand=>hand.localToWorld(new Vector3(0,.061,.172));
  const cards = film.props.filter(a=>a.type==='product'||a.type==='cart');
  const barHeight = film.props.find(item=>item.id==='bar').h - .25;
  const boxes = new Map();
  p.restart(); p.step(0);
  for(let i=0; i<Math.round(film.duration*30); i++){
    const t=i/30;
    if(i)p.step(t+1e-8-p.time,30);
    const s=film.shots.findLast(k=>k.start<=t);
    if(s.id==='press' && t >= 20.19 && t <= 20.8){
      const [left,right]=actors.try.limbs;
      const tip=left.joints[1][1].localToWorld(new Vector3(0,.091,0));
      const surface=right.glove.localToWorld(new Vector3(0,.036,.205));
      results.padMiss=Math.max(results.padMiss,tip.distanceTo(surface));
      results.compressed=Math.min(results.compressed,right.glove.scale.z);
      if(right.glove.visible && !left.glove.visible)results.pressFrames++;
    }
    if(s.id==='pull-up'){
      results.pullFrames++;
      for(const {s:side,hand} of actors.pull.limbs){
        const grip=hand.localToWorld(new Vector3(0,0,-.0444));
        const bar=props.bar.localToWorld(new Vector3(side*1.03*1.36,barHeight,0));
        results.barMiss=Math.max(results.barMiss,grip.distanceTo(bar));
      }
    }
    if(t>=31.57 && t<31.8){
      const a=edge(actors.minh.limbs[1].hand), b=edge(actors.friend.limbs[0].hand);
      results.miss=Math.max(results.miss,a.distanceTo(b));
      results.contact++;
    }
    if(s.id==='grip' || s.id==='repeat'){
      const {weight,glove,padding,joints}=actors.test.limbs[1];
      if(!weight.visible || !glove.visible || !padding.visible)results.missingGear++;
      // A curled fingertip disappearing behind the padded palm looks like a hole.
      for (const [,tip] of joints.slice(1)){
        const centre=weight.worldToLocal(tip.localToWorld(new Vector3()));
        if(centre.z<.08)results.missingGear++;
      }
    }
    for(const card of cards){
      const id=card.id, node=props[id], shown=s.items.includes(id);
      if(node.visible!==shown)results.hidden++;
      if(!shown)continue;
      if(!boxes.has(id))boxes.set(id,new Box3().setFromObject(node));
      const box=boxes.get(id);
      const b=results.bounds[id]??={left:1,right:0,top:1,bottom:0};
      for(let n=0;n<8;n++){
        const a=new Vector3(...['x','y','z'].map((k,i)=>((n>>i)&1?box.min:box.max)[k])).project(p.camera);
        b.left=Math.min(b.left,(1+a.x)/2);
        b.right=Math.max(b.right,(1+a.x)/2);
        b.top=Math.min(b.top,(1-a.y)/2);
        b.bottom=Math.max(b.bottom,(1-a.y)/2);
      }
    }
  }
  return results;
}"""


class StoryTests(unittest.TestCase):
    def test_retime(self):
        film = {
            'props': [{'id': x, 'type': 'boy'} for x in ('a', 'b')],
            'scenes': [
                {'id': 'intro', 'start': 0, 'camera': [{'t': 0}, {'t': END}]},
                {
                    'id': 'reply',
                    'start': {'cue': 'trao'},
                    'camera': [{'t': 0}, {'t': {'fraction': 0.5}}],
                    'acts': [
                        {'id': 'a', 't': {'cue': 'quà'}, 'beat': 'give'},
                        {'id': 'b', 'after': 'give', 'delay': 0.25},
                    ],
                    'events': [{'t': 0.1, 'up': ['a']}],
                    'moves': [{'id': 'a', 't': 0.2}],
                    'bursts': [{'t': {'fraction': 0.75}}],
                },
            ],
        }
        before = deepcopy(film)
        for sec in (2, 3.7):
            ready = compile_story(
                film, {'duration': 6, 'words': [{'w': 'trao', 's': sec}, {'w': 'quà', 's': sec + 0.5}]}
            )
            self.assertEqual(ready['shots'][0]['end'], sec)
            self.assertAlmostEqual(ready['shots'][1]['camera'][1]['t'], (6 - sec) / 2)
            self.assertEqual([a['t'] for a in ready['acts']], [sec + 0.5, sec + 0.75])
            self.assertAlmostEqual(ready['events'][0]['t'], sec + 0.1)
            self.assertAlmostEqual(ready['moves'][0]['t'], sec + 0.2)
            self.assertAlmostEqual(ready['bursts'][0]['t'], sec + 0.75 * (6 - sec))
        self.assertEqual(film, before)

    def test_story_errors(self):
        timeline = json.loads(TIMELINE.read_text(encoding='utf-8-sig'))
        for update in [
            {'start': 0},
            {'start': {'cue': 'không có mốc này'}},
            {'id': 'callus'},
            {'cast': ['girl']},
            {'end': 5},
            {'acts': [{'id': 'boy', 'after': 'future', 'delay': 0.2}]},
            {'acts': [{'id': 'girl', 't': {'fraction': 1}}]},
        ]:
            film = draft()
            film['scenes'][1].update(update)
            with self.assertRaises(ValueError, msg=update):
                compile_story(film, timeline)
        film = draft()
        next(p for p in film['props'] if p['id'] == 'guide')['profile'] = 'an'
        with self.assertRaisesRegex(ValueError, 'inconsistent profile'):
            compile_story(film, timeline)

    def test_validation(self):
        film = build()
        with TemporaryDirectory() as folder:
            path = Path(folder) / 'film.json'
            for prop in [film['product'], *film['props']]:
                if 'image' in prop:
                    prop['image'] = str(ROOT / 'films/world-review-story-gym' / prop['image'])
                    prop['image'] = str(Path(prop['image']).resolve())
            path.write_text(json.dumps(film), encoding='utf-8')
            result = validate(path)
            self.assertEqual(result.returncode, 0, result.stdout)
            for update in [{'follow': 'handR:guide'}, {'focus': 'face:missing'}, {'focus': 'prop:pair'}]:
                sample = deepcopy(film)
                sample['shots'][0]['camera'][0].update(update)
                path.write_text(json.dumps(sample), encoding='utf-8')
                self.assertIn('ERROR:', validate(path).stdout)

            for update in [{'press': 0.7}, {'accent': 'recoil'}]:
                sample = deepcopy(film)
                sample['acts'][0].update(update)
                path.write_text(json.dumps(sample), encoding='utf-8')
                self.assertIn('ERROR:', validate(path).stdout)
            for doors in [[{'day': 25, 't': 1}], [{'day': 1, 't': 1}] * 2]:
                sample = deepcopy(film)
                sample['props'].append({'id': 'calendar', 'at': 'gym', 'type': 'adventBox', 'openings': doors})
                path.write_text(json.dumps(sample), encoding='utf-8')
                self.assertIn('invalid or duplicate opening', validate(path).stdout)

    def test_full_film(self):
        self.check_render(build())

    def test_directed_film(self):
        from directed_demos import gym

        timeline = json.loads(TIMELINE.read_text(encoding='utf-8-sig'))
        self.check_render(compile_story(gym(), timeline), directed=True)

    def check_render(self, film, directed=False):
        from playwright.sync_api import sync_playwright

        port, _ = serve(str(ROOT), {})
        with sync_playwright() as pw:
            browser = browser_for(pw)
            try:
                page = browser.new_page(viewport={'width': 180, 'height': 320})
                page.route('**/film.json', lambda route: route.fulfill(json=film))
                page.goto(
                    f'http://127.0.0.1:{port}/films/xsport-bao-tay-gym/index.html?capture&size=180x320'
                )
                page.wait_for_function('!!window.__papercraft?.ready', timeout=45000)
                report = page.evaluate(MEASURE, film)
                print('X-Sport', report, flush=True)
                if directed:
                    self.assertGreaterEqual(report['pressFrames'], 17)
                    self.assertLess(report['padMiss'], 0.002)
                    self.assertAlmostEqual(report['compressed'], 0.79)
                self.assertEqual(report['pullFrames'], 19)
                self.assertLess(report['barMiss'], 0.005)
                self.assertGreaterEqual(report['contact'], 6)
                self.assertLess(report['miss'], 0.005)
                self.assertEqual(report['hidden'] + report['missingGear'], 0)
                self.assertEqual(set(report['bounds']), {'pair', 'cart', 'palmView', 'back'})
                for key, b in report['bounds'].items():
                    self.assertTrue(0 <= b['left'] < b['right'] <= 1, (key, b))
                    self.assertTrue(0 <= b['top'] < b['bottom'] < 0.64, (key, b))
                check = audit(page, film)
                self.assertEqual(check['frames'], 1047)
                self.assertEqual(check['issueCount'], 0, check)
            finally:
                browser.close()


if __name__ == '__main__':
    unittest.main()
