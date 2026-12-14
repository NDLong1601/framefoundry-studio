"""Character continuity, grip and staging tests on the rendered scene."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from camera_audit import audit, browser_for
from capture import serve
from performance_demos import STUDIES, cast_sheet, wallet
from test_world import validate, ROOT

# Compare actual world-space wrist and fingertip transforms with the prop,
# including the short interval during which both people share its weight.
MEASURE = """({name,duration})=>{
  const p=window.__papercraft;
  const nodes={};
  p.scene.traverse(n=>{
    if(n.userData.cameraId)nodes[n.userData.cameraId]=n;
    if(n.userData.actor)nodes[n.name.slice(6)]=n;
  });
  const pos=(n,...xyz)=>n.localToWorld(n.position.clone().set(...(xyz.length?xyz:[0,0,0])));
  const report={drift:0,contact:0,clerk:0,customer:0,jump:0,shoe:0,tip:0,frames:0};
  p.restart();p.step(0);
  let prev,foot,at;
  for(let i=0;i<duration*30;i++) {
    const t=i/30;
    if(i)p.step(t+1e-8-p.time,30);
    if(name==='wallet'){
      const bag=nodes['exchange:purse'];
      const giver=nodes.an.userData.actor.limbs[1], recipient=nodes.lan.userData.actor.limbs[0];
      const now=pos(bag);
      if(t<5.74)report.contact=Math.max(report.contact,pos(giver.hand).distanceTo(pos(bag,-.51,0,.19)));
      if(t>5.5)report.contact=Math.max(report.contact,pos(recipient.hand).distanceTo(pos(bag,.51,0,.19)));
      if(t>5.5&&t<5.74)report.frames++;
      if(prev && t>4.2)report.jump=Math.max(report.jump,now.distanceTo(prev));
      prev=now;
      const current=pos(recipient.foot);
      if(foot)report.shoe=Math.max(report.shoe,current.distanceTo(foot));
      foot=current;
      if(i===169)at=pos(recipient.joints[1][1]);
      report.tip=Math.max(report.tip,recipient.joints[1][1].rotation.x);
    }
    if(name==='neighbours'){
      const box=nodes['pharmacy:item'];
      if(t>1&&t<3.49)report.clerk=Math.max(report.clerk,
        pos(nodes['pharmacy:medic'].userData.actor.limbs[1].hand).distanceTo(pos(box,-.24,0,-.276)));
      if(t>5.75&&t<8)report.customer=Math.max(report.customer,
        pos(nodes['pharmacy:buyer'].userData.actor.limbs[0].hand).distanceTo(pos(box,.24,0,.276)));
    }
  }
  if(at){
    p.restart();p.step(0);p.step(169/30+1e-8,60);
    report.drift=pos(nodes.lan.userData.actor.limbs[0].joints[1][1]).distanceTo(at);
  }
  return report;
}"""


class PerformanceTests(unittest.TestCase):
    def test_invalid(self):
        with TemporaryDirectory() as folder:
            path = Path(folder)/'film.json'
            for section, update in [
                ('props', dict(profile='typo')), ('props', dict(outfit='typo')),
                ('acts', dict(gesture='typo')), ('acts', dict(gesture='thanks', pose='shy')),
                ('props', dict(lookAt='lan')), ('props', dict(gripL=[1, 1, 2, 0, 1])),
                ('exchanges', dict(to='an')), ('exchanges', dict(item='other')),
                ('exchanges', dict(t=.1)), ('moves', dict(steps=0)),
                ('moves', dict(t=None)), ('moves', dict(style='runn'))]:
                film = wallet()
                film[section][0].update(update)
                path.write_text(json.dumps(film), encoding='utf-8')
                self.assertNotEqual(validate(path).returncode, 0, update)

    def test_library(self):
        library = json.loads((ROOT/'kit/cast.json').read_text(encoding='utf8'))
        film = wallet()
        for gesture in library['gestures'].values():
            for beat in gesture:
                self.assertTrue(0 <= beat['at'] < beat['at'] + beat['span'] <= 1.000001)
                film['acts'].append(dict(id='lan',t=beat['at'],dur=beat['span'],
                    **{k:v for k,v in beat.items() if k not in ('at','span')}))
        with TemporaryDirectory() as folder:
            path = Path(folder)/'film.json'
            for sample in [film, cast_sheet(), *(fn() for fn in STUDIES.values())]:
                path.write_text(json.dumps(sample), encoding='utf-8')
                check = validate(path)
                self.assertEqual(check.returncode, 0, check.stdout+check.stderr)

    def test_alternate_transfer(self):
        film = wallet()
        # Reverse the hand order and use the second shape. Test individual finger controls.
        film['exchanges'][0].update(reverse=True, item='parcel', **{'from':'lan','to':'an'})
        film['props'][0]['gripL'] = [.18, .29, .45, .57, .79]
        with TemporaryDirectory() as folder:
            path = Path(folder)/'film.json'
            path.write_text(json.dumps(film), encoding='utf-8')
            check = validate(path)
            self.assertEqual(check.returncode, 0, check.stdout)
            film['exchanges'].append({**film['exchanges'][0], 'id':'duplicate'})
            path.write_text(json.dumps(film), encoding='utf-8')
            self.assertIn('hand already occupied', validate(path).stdout)

    def test_timing_and_contacts(self):
        from playwright.sync_api import sync_playwright
        port, _ = serve(str(ROOT), {})
        with sync_playwright() as pw:
            browser = browser_for(pw)
            for name, build in {**STUDIES, 'profiles':cast_sheet}.items():
                with self.subTest(study=name):
                    page = browser.new_page(viewport={'width':180,'height':320})
                    film = build()
                    try:
                        page.route('**/film.json',lambda route:route.fulfill(json=film))
                        page.goto(f'http://127.0.0.1:{port}/examples/pho-nang/index.html?capture&size=180x320')
                        page.wait_for_function('!!window.__papercraft?.ready',timeout=45000)
                        if name in ('wallet','neighbours'):
                            data = page.evaluate(MEASURE, dict(name=name, duration=film['duration']))
                            print(name, data, flush=True)
                            if name == 'wallet':
                                self.assertGreaterEqual(data['frames'], 6)
                                self.assertGreater(data['tip'], 0.75)
                                self.assertLess(data['jump'], .18)
                            for key in ['contact','drift','shoe','clerk','customer']:
                                self.assertLess(data[key], .005, (key,data))
                        if name == 'profiles':
                            ids = page.evaluate("""()=>{
                              const p=window.__papercraft, frames=[];
                              p.restart(); p.step(0);
                              for (let i=0;i<10;i++){
                                p.step(2*i+.9-p.time,30);
                                const players=[];
                                p.scene.traverseVisible(n=>{
                                  if(n.userData.actor) players.push(n.userData.actor.profile);
                                });
                                frames.push(players);
                              }
                              return frames;
                            }""")
                            self.assertEqual(ids, [[p['profile']] for p in film['props']])
                        result = audit(page,film)
                        self.assertEqual(result['issueCount'],0,result)
                    finally:
                        page.close()
            browser.close()


if __name__ == '__main__':
    unittest.main()
