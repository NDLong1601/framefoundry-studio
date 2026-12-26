"""V8 word clock, conservative emphasis and rendering fallback."""
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
import sys
import tempfile

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT / "scripts"))
from art_direction import design
from choreography import script
from sequence import library
from motion_runtime import resolve


def voice(text):
    return [dict(w=w, s=i*.3, e=(i+1)*.3) for i, w in enumerate(text.split())]


class Direction(TestCase):
    def test_choice_anchors(self):
        w = voice("mua son online chọn màu nào mã s không hai hồng rồi còn mã s không bốn tông cam")
        p = script(w, w[-1]["e"], library()["nhi"], 1)
        self.assertEqual(p["version"], 8)
        self.assertEqual(p["art"]["theme"], "compare")
        self.assertEqual(p["scenes"][0]["raiseAt"], 2)
        a, b = [c for c in p["titles"] if c["style"] == "shade"]
        self.assertEqual(a["group"], b["group"])
        self.assertEqual(a["until"], b["until"])
        self.assertEqual([w[c["at"]]["w"] for c in (a,b)], ["mã","mã"])

    def test_no_unspoken_size_or_brand(self):
        for phrase in ("son bóng mới", "son hai màu", "son 2.5 g","son hai phẩy năm gam"):
            p = design(dict(route="finish", scenes=[dict(event="tube", at=0)]), voice(phrase))
            self.assertNotIn("brand", p["art"])
            self.assertNotIn("measure", p["scenes"][0])
        p = design(dict(route="finish", scenes=[dict(event="tube", at=0)]), voice("son hai gam"), "ĐÃ DUYỆT")
        self.assertEqual(p["scenes"][0]["measure"], {"at":1,"label":"2 g"})
        self.assertEqual(p["titles"][0]["text"], "ĐÃ DUYỆT")

    def test_no_false_positive(self):
        for basis, line in [("model","không giữ nhiệt"),("seller","giữ nhiệt"),("hypothesis","nước lạnh")]:
            p=design(dict(scenes=[dict(event="hero",camera="hero",basis=basis,at=0)]),voice(line))
            self.assertFalse(p["titles"])
        p=design(dict(scenes=[dict(event="hero",camera="hero",at=0)]),voice("rửa vết bẩn ở giày"))
        self.assertEqual(p["art"]["theme"],"care")
        self.assertEqual(p["titles"][0]["at"],1)

    def test_reject_unverified_runtime(self):
        with tempfile.TemporaryDirectory() as tmp, patch("motion_runtime.urlopen", side_effect=OSError("offline")):
            p=Path(tmp)/"tmp/science-gsap/3.13.0/gsap.min.js"
            p.parent.mkdir(parents=True)
            p.write_bytes(b"broken")
            with self.assertRaisesRegex(RuntimeError,"GSAP"):
                resolve(tmp)

    def test_reverse_seek_and_clean_plate(self):
        """Seek back across a pour. Type and pixels must depend only on time."""
        from playwright.sync_api import sync_playwright
        from motion_runtime import SHA
        from hashlib import sha256
        root = KIT.parents[2]
        paths = (root/"tmp/science-gsap/3.13.0/gsap.min.js",
                 root/"node_modules/gsap/dist/gsap.min.js")
        runtime = next((p for p in paths if p.is_file() and sha256(p.read_bytes()).hexdigest()==SHA), None)
        if not runtime:
            self.skipTest("Requires cached GSAP")
        with sync_playwright() as pw:
            chrome = Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
            if not chrome.is_file() and not Path(pw.chromium.executable_path).is_file():
                self.skipTest("Requires Chromium")
            browser = pw.chromium.launch(**({"executable_path":str(chrome)} if chrome.is_file() else {}))
            page = browser.new_page()
            files = {p.name:p for p in (KIT/"assets").glob("*.js")}
            files["gsap.min.js"] = runtime

            def serve(route):
                name = route.request.url.split("/")[-1]
                if not name:
                    return route.fulfill(content_type="text/html", body="<body></body>")
                if name in files:
                    return route.fulfill(path=files[name], content_type="text/javascript")
                return route.abort()

            page.route("**/*",serve)
            page.goto("http://local.invalid/")
            result = page.evaluate("""async ()=>{
              const {typography}=await import('/kinetic.js')
              const {beverage}=await import('/beverage.js')
              const c=document.createElement('canvas')
              c.width=270;c.height=480
              const q=c.getContext('2d',{willReadFrequently:true,alpha:false})
              q.scale(.25,.25)
              const plan={drink:'coffee',shots:[{end:4}],
                titles:[{at:0,until:null,style:'hit',x:500,y:300,text:'CÀ PHÊ'}]}
              const title=typography({plan,q,words:[{s:1}]})
              const cup=beverage({q,plan})
              const frame=(t,clean=false,cover=false)=>{
                q.save()
                q.fillStyle='#271244';q.fillRect(0,0,1080,1920)
                if(t<1)cup.brew(t,false)
                title({t,clean,cover})
                q.restore()
                return c.toDataURL()
              }
              const a=frame(1.15), b=frame(1.7), blank=frame(1.7,true)
              frame(.12)
              return [a!==b, b!==blank, blank===frame(1.7,false,true),
                      b===frame(1.7), a===frame(1.15)]
            }""")
            browser.close()
            self.assertEqual(result,[True]*5)
