"""Regression checks for hand poses, surface contacts and finger probes."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from camera_audit import browser_for
from capture import serve
from clip_audit import check
from playwright.sync_api import sync_playwright


class HandTests(unittest.TestCase):
    def test_one_frame_penetration(self):
        issue = dict(at=2, longest=1, depth=0, kind="hand", who="actor", other="R finger in phone")
        self.assertTrue(check({"hit": issue}, 30, .2))
        self.assertFalse(check({"hit": dict(issue, kind="prop")}, 30, .2))

    def test_hand_tracks(self):
        port, _ = serve(str(ROOT), {})
        with sync_playwright() as pw:
            browser = browser_for(pw)
            try:
                page = browser.new_page()
                page.route("**/hand-test.html", lambda route: route.fulfill(
                    content_type="text/html",
                    body='<script type="importmap">{"imports":{"three":"/kit/three/three.module.js","papercraft/":"/kit/"}}</script>'))
                page.goto(f"http://127.0.0.1:{port}/hand-test.html")
                page.evaluate("""async () => {
                    const {handTrack} = await import('/kit/hand-motion.js');
                    const {expandActs} = await import('/kit/acting.js');
                    const {grasping} = await import('/kit/grasp.js');
                    const {Group,Vector3,Mesh,BoxGeometry,Matrix4} = await import('three');
                    const assert = (ok,msg) => { if(!ok)throw Error(msg); };
                    const normal = track => new Vector3(0,0,1).applyQuaternion(track.q);
                    const pose = (name,i,t=1) => handTrack({},[{pose:name,t:0}],t,i);
                    assert(normal(pose('idle',0)).x>.9 && normal(pose('idle',1)).x<-.9,'idle');
                    assert(normal(pose('presentR',1)).y>.9,'present');
                    assert(normal(pose('inspectHand',1)).z<0,'inspect');
                    assert(pose('pointDown',0).grip[1]===0,'index');
                    assert(pose('wave',1,.4).q.angleTo(pose('wave',1,.6).q)>.4,'wave');
                    const {library}=await import('/kit/identity.js');
                    for (const gesture of Object.keys(library.gestures)) {
                        const acts=expandActs([{gesture,t:0,dur:1}],true);
                        for(const side of [0,1]) for(let f=0;f<=30;f++) {
                            const track=handTrack({},acts,f/30,side);
                            assert(Math.abs(track.q.length()-1)<1e-6,gesture+' rotation');
                            assert(track.grip.length===5 && track.grip.every(n=>n>=0 && n<=1),gesture+' grip');
                        }
                    }
                    const greet = expandActs([{gesture:'greet',t:0,dur:1}],true);
                    assert(handTrack({},greet,2,1).q.angleTo(pose('idle',1).q)<1e-6,'reset');
                    const rig=new Group(), group=new Group(), hand=new Group();
                    rig.add(hand);
                    rig.userData.actor={limbs:[{}, {hand}]};
                    const g={by:'a',take:0,put:3,hand:'R',anchor:[-.2,.5,0],offset:[-.25,0,0]};
                    const grasp=grasping({props:[{id:'b',grasp:g}]},{b:{group}});
                    const motion={hands:[[],[1,1,0]],wrists:[0,0],palms:[0,0],grips:[[],[0,0,0,0,0]],
                        tracks:[null,pose('idle',1)],backdrop:[0,0,0],shift:0,dip:0};
                    const states=new Map([['a',{rig,motion}]]);
                    grasp.reach(1,states);
                    hand.position.fromArray(motion.hands[1]);
                    grasp.attach(1,states);
                    assert(normal(motion.tracks[1]).x>.99,'edge direction');
                    assert(group.localToWorld(new Vector3(-.45,.5,0)).distanceTo(hand.position)<1e-6,'anchor');
                    const item=new Mesh(new BoxGeometry(.5,.5,.5));
                    const fore=new Group(),base=new Group(),tip=new Group();
                    fore.position.copy(hand.position);
                    base.position.copy(hand.position);
                    const actor={a:{limbs:[{hand,fore,joints:[[base,tip]],s:1}]}};
                    item.updateMatrixWorld();
                    """ + (ROOT / 'scripts/hand_audit.js').read_text(encoding='utf8') + """
                    assert(inspectHands(actor,item).has('R finger'),'finger inside');
                    tip.position.copy(hand.position);
                    assert(!inspectHands(actor,item).size,'released');
                }""")
            finally:
                browser.close()
