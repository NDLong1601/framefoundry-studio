"""Check the rendered Canvas, not just the direction flags."""
import sys
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT/'scripts'))
from poster import settings
from beauty import check_contacts
from sequence import library
from choreography import script


class Cinema(unittest.TestCase):
    def test_cover(self):
        self.assertIsNone(settings({"version":6}))
        self.assertIsNone(settings({"version":7, "poster":{"style":"frame"}}))
        c = settings({"version":7, "title":"Thử son", "character":{"id":"nhi"}})
        self.assertEqual(c["key"],"co-ban")
        self.assertIsNone(c["char_pack"])
        self.assertEqual(settings({"version":8, "title":"Thử son", "poster":{"theme":"auto"}})["key"],"co-ban")

    def test_contact_rejects_wrong_order_and_floating_cup(self):
        shot = dict(event="apply",start=0,end=1,contact=0)
        data = {i:[dict(kind="lip",side=-1 if i<10 else 1,down=True)] for i in range(30)}
        with self.assertRaisesRegex(ValueError,"order"):
            check_contacts([shot],data)
        shot["event"]="sip"
        data = {i:[dict(kind="sip",mouth=[0,0],rim=[8,3],amount=1,mark=i/29)] for i in range(30)}
        with self.assertRaisesRegex(ValueError,"misses"):
            check_contacts([shot],data)

    def test_voice_blocking(self):
        for text,event in [("Môi khô son lì","walk"),("Chọn màu son tint","ready"),
                           ("Son tint sau cốc trà sữa","present")]:
            phrase = text+" khi nhìn vào gương thấy hợp đi làm hằng ngày bấm giỏ hàng xem nhé"
            words = [dict(s=i*.25,e=i*.25+.19,w=w) for i,w in enumerate(phrase.split())]
            plan = script(words,len(words)*.25,library()["vy"],0)
            wide = next(s for s in plan["scenes"] if "lipShade" in s)
            self.assertEqual(wide["event"],event)
            # If the CTA arrives in under 850 ms, drop the cut and footsteps together.
            fast=[dict(s=i*.21,e=i*.21+.19,w=w) for i,w in enumerate(phrase.split())]
            brief=script(fast,len(fast)*.21,library()["vy"],0)
            self.assertFalse(any(c[1]=="step" for c in brief["cues"]))
            self.assertEqual(wide["side"],"left")
            self.assertEqual(any(c[1]=="step" for c in plan["cues"]),event=="walk")

    def test_pixels(self):
        with sync_playwright() as pw:
            path=Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
            if not path.exists() and not Path(pw.chromium.executable_path).exists():
                self.skipTest("Requires Chromium")
            browser=pw.chromium.launch(**({"executable_path":str(path)} if path.exists() else {}))
            page=browser.new_page()
            def serve(route):
                name=route.request.url.split("/")[-1]
                if not name:
                    return route.fulfill(content_type="text/html",body="<body></body>")
                if name in {f.name for f in (KIT/"assets").glob("*.js")}:
                    return route.fulfill(content_type="text/javascript",path=KIT/"assets"/name)
                return route.abort()
            page.route("**/*",serve)
            page.goto("http://local.invalid/")
            result=page.evaluate("""async p=>{
              const {lacquer,strokeAt,rose,apricot}=await import('/lip.js')
              const {portrait}=await import('/portrait.js')
              const {stickAxis}=await import('/cosmetic.js')
              // A tilted transparent product carried in either orientation.
              for(const slope of [-.5,0,.5]){
                const cut=document.createElement('canvas');cut.width=120;cut.height=180
                const g=cut.getContext('2d')
                g.lineWidth=16;g.moveTo(60+90*slope,0);g.lineTo(60-90*slope,180);g.stroke()
                const axis=stickAxis(cut)
                if(Math.abs(axis.rotation-Math.atan(slope))>.01||Math.abs(axis.x+.26*slope)>.01)
                  throw new Error('Anchor left product centreline')
              }
              const c=document.createElement('canvas');c.width=c.height=800
              const q=c.getContext('2d',{willReadFrequently:true})
              function draw(fn){
                q.clearRect(0,0,800,800);fn()
                return new Uint32Array(q.getImageData(0,0,800,800).data.buffer)
              }
              function changed(a,b,x1,y1,x2,y2){
                let n=0
                for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++)n+=a[y*800+x]!==b[y*800+x]
                return n
              }
              const lip=u=>draw(()=>lacquer(q,400,400,1,1,{strokeMask:strokeAt(u,.15)}))
              const a=lip(0),b=lip(.48),d=lip(.99)
              const face=shade=>draw(()=>portrait(q,p,1,400,390,1,{shade}))
              const f=face(rose),g=face(apricot)
              return [changed(a,b,100,260,700,392),changed(a,b,100,410,700,560),
                changed(b,d,100,260,700,392),changed(f,g,0,0,800,800)-changed(f,g,288,510,512,620),
                changed(f,g,288,510,512,620),changed(b,lip(.48),0,0,800,800)]
            }""",library()["nhi"])
            browser.close()
            self.assertEqual(result[0],0,result)
            self.assertGreater(result[1],10000,result)
            self.assertGreater(result[2],10000,result)
            self.assertEqual(result[3],0,result)
            self.assertGreater(result[4],500,result)
            self.assertEqual(result[5],0,result)
