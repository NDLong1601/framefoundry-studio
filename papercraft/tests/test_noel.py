"""Check actual hinges and gift contacts when the local Christmas project is present."""
import sys as _sys
from pathlib import Path as _Path
_sys.path[:0] = [str(_Path(__file__).resolve().parents[1] / _d) for _d in ('scripts', 'demos', 'tests')]

import json
import unittest

from camera_audit import browser_for
from capture import serve
from noel_demo import SOURCE, TIMELINE, noel
from playwright.sync_api import sync_playwright
from story import compile_story
from world_demos import ROOT

CHECK = """async film=>{
  const {Vector3}=await import('three');
  const p=window.__papercraft, joints={}, doors=[];
  p.scene.traverse(n=>{
    if(n.userData.cameraId)joints[n.userData.cameraId]=n;
    if(n.name.startsWith('door-') && n.parent?.getObjectByName('calendar'))doors.push(n);
  });
  const box=Object.values(joints).find(n=>n.userData.cameraId==='exchange:gift');
  const e=film.exchanges[0];
  const stats={count:0,miss:0,wrong:0,both:0};
  const pos=(node,x=0,z=0)=>node.localToWorld(new Vector3(x,0,z));
  p.restart();p.step(0);
  for(let i=0;i<Math.ceil(film.duration*30);i++){
    const t=i/30;
    if(i)p.step(t+1e-8-p.time,30);
    if(box.visible!==(e.start<=t && t<e.end))stats.wrong++;
    if(!box.visible)continue;
    stats.count++;
    const dt=t-e.t;
    if(dt<=.12)stats.miss=Math.max(stats.miss,pos(joints['handR:an']).distanceTo(pos(box,-.51,.321)));
    if(dt>=-.12)stats.miss=Math.max(stats.miss,pos(joints['handL:khoa']).distanceTo(pos(box,.51,.321)));
    if(Math.abs(dt)<=.12)stats.both++;
  }
  stats.open=doors.filter(n=>n.rotation.y<-1.7).length;
  stats.panels=doors.length;
  p.restart();p.step(0);
  stats.reset=doors.every(n=>n.rotation.y===0);
  return stats;
}"""


@unittest.skipUnless(
    (SOURCE / 'pieces.js').is_file() and TIMELINE.is_file() and (SOURCE / 'product-cut.png').is_file(),
    'optional local Noel assets',
)
class NoelTests(unittest.TestCase):
    def test_parcel_and_doors(self):
        source = noel()
        film = compile_story(source, json.loads(TIMELINE.read_text(encoding='utf-8-sig')))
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
                report = page.evaluate(CHECK, film)
                print('Noel', report, flush=True)
                self.assertEqual(report['wrong'], 0)
                self.assertGreater(report['count'], 75)
                self.assertGreaterEqual(report['both'], 7)
                self.assertLess(report['miss'], 0.002)
                self.assertEqual(report['panels'], 24)
                self.assertEqual(report['open'], 5)
                self.assertTrue(report['reset'])
            finally:
                browser.close()
