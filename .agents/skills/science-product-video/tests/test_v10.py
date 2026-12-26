"""V10, từ trang dựng và Canvas đến báo cáo ảnh cận và tương thích bản cũ."""
import json
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase, main

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT / 'scripts'))
import film


class Drawing(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.job = Path(tmp.name)
        for p in (KIT/'film/lib').glob('*.js'):
            shutil.copy2(p, self.job/p.name)
        shutil.copy2(KIT/'film/lib/page.html', self.job/'page.html')

    def scene(self, **options):
        f = dict(kit=[10, 0], frames=4, photos=dict(pack='pack.svg'))
        (self.job/'film.json').write_text(json.dumps({**f, **options}), 'utf-8')
        (self.job/'pack.svg').write_text(
            '<svg width="60" height="100" xmlns="http://www.w3.org/2000/svg">'
            '<rect width="60" height="100" fill="#ee89af"/></svg>', 'utf-8')
        (self.job/'story.js').write_text("""
        export function letters(){}
        export function draw(q,t){
          q.save()
          q.setTransform(1,0,0,1,0,0)
          q.fillStyle='#114468';q.fillRect(0,0,1080,1920)
          q.drawImage(photos.pack,0,0)
          q.drawImage(photos.pack,0,2600,600,1000)
          q.globalAlpha=.2;q.drawImage(photos.pack,200,80,360,600);q.globalAlpha=1
          q.translate(700,300);q.rotate(.53);q.scale(-1.5,1.5)
          q.drawImage(photos.pack,5,10,40,60,0,0,80,120)
          q.restore()
        }
        """, 'utf-8')

    def test_camera_crop_and_native_draw(self):
        self.scene()
        with film.Page(self.job) as pg:
            r = pg.evaluate(film.PROBE.replace('__F__', '4'))
            self.assertTrue(r['same'])
            self.assertEqual(pg.evaluate("async()=> (await import('./product.js')).productCacheInfo().builds"), 1)
        notes = film.photo_report(self.job, r['anh'])
        self.assertEqual(len(notes), 1)
        self.assertIn('3.00×', notes[0])
        pack = json.loads((self.job/'anh.json').read_text('utf-8'))['pack']
        self.assertEqual(pack, dict(source=[60,100], crop=[40,60], display=[120,180], scale=3, at=0))

    def test_old_kit_and_opt_out(self):
        for kit, enabled in [([9,10], True), ([10,0], False)]:
            with self.subTest(kit=kit):
                self.scene(kit=kit, sharpen=enabled)
                with film.Page(self.job) as pg:
                    r = pg.evaluate(film.PROBE.replace('__F__', '4'))
                    self.assertEqual(pg.evaluate("async()=> (await import('./product.js')).productCacheInfo().builds"), 0)
                    self.assertEqual(bool(r['anh']), kit[0] >= 10)

    def test_page_is_part_of_new_render_cache_only(self):
        page = self.job/'page.html'
        for kit in ([9,10], [10,0]):
            self.scene(kit=kit)
            old = film.digest(self.job)
            page.write_bytes(page.read_bytes()+b'\n')
            self.assertEqual(film.digest(self.job)!=old, kit[0]>=10)

    def test_layout_refuses_missing_import_before_writing(self):
        self.scene(kit=[9,9])
        story = self.job/'story.js'
        story.write_bytes(film.starter('ban-cao').read_bytes())
        (self.job/'tren.js').unlink()
        before = (self.job/'film.json').read_bytes()
        with self.assertRaisesRegex(SystemExit, 'tren.js'):
            film.layout(SimpleNamespace(name='tu-tren', job=self.job))
        self.assertEqual((self.job/'film.json').read_bytes(), before)
        self.assertEqual(story.read_bytes(), film.starter('ban-cao').read_bytes())

    def test_face_anchor_and_hard_cut(self):
        self.scene()
        with film.Page(self.job) as pg:
            r = pg.evaluate("""async()=>{
              const {stance,person,route}=await import('./body.js')
              const {mouthPt,exposer}=await import('./motion.js')
              const translate=q.translate
              let actual,delta=0,count=0
              q.translate=function(x,y){
                translate.call(this,x,y)
                if(x===6&&y===113)actual=this.getTransform()
              }
              for(const dir of [-1,1])for(const t of [.12,.6,1.38,1.6]){
                const o={...route(t,[[0,540],[1.4,540+dir*470]],{k:.61}),
                  t,look:'nu-o-nha',ground:1350,tilt:.15,nod:.4,turn:dir*.56}
                actual=null
                const [x,y]=mouthPt({...o,...stance(o).o})
                person(q,t,o)
                if(actual){delta=Math.max(delta,Math.hypot(actual.e-x,actual.f-y)); count++}
              }
              q.translate=translate
              const times=[],draw=(_,t)=>times.push(t)
              const show=exposer(draw,()=>{},[[0,5]],[],[2.6])
              show(q,2.6)
              const cut=times.splice(0)
              show(q,2.7)
              return [count,delta,cut,times.length]
            }""")
            self.assertEqual(r[0], 8)
            self.assertLess(r[1], .002)
            self.assertEqual(r[2:], [[2.6], 4])

    def test_turn_and_grip(self):
        (self.job/'package.json').write_text('{"type":"module"}', 'utf-8')
        p = subprocess.run(['node', str(KIT/'tests/turn.mjs'), str(self.job)],
                           capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(p.returncode, 0, (p.stdout + p.stderr)[-1400:])

    def test_arm_projection(self):
        (self.job/'package.json').write_text('{"type":"module"}', 'utf-8')
        p = subprocess.run(['node', str(KIT/'tests/arm-projection.mjs'), str(self.job)],
                           capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(p.returncode, 0, (p.stdout + p.stderr)[-1400:])


if __name__ == '__main__':
    main()
