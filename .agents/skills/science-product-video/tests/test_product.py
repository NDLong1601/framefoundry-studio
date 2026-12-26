"""Kiểm ảnh thật trên Canvas của Chromium, không cần ảnh hoặc dự án của người dùng."""
import shutil
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT / 'scripts'))
import film


class Product(TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        job = Path(tmp.name)
        shutil.copy2(KIT / 'film/lib/product.js', job / 'product.js')
        (job / 'page.html').write_text("""<!doctype html><script type="module">
        window.lib = await import('./product.js')
        window.ctx = (w=320,h=240) => {
          const c=document.createElement('canvas')
          c.width=w; c.height=h
          return c.getContext('2d',{willReadFrequently:true})
        }
        window.photo = async (q,im=new Image()) => {
          im.src=q.canvas.toDataURL()
          await im.decode()
          return im
        }
        window.ready=true
        </script>""", 'utf-8')
        page = film.Page(job)
        cls.pg = page.__enter__()
        cls.addClassCleanup(page.__exit__)

    def test_passthrough_and_probe(self):
        self.assertTrue(self.pg.evaluate("""async () => {
          const im=await photo(ctx(40,60)),q=ctx(),before=lib.productCacheInfo().builds
          const cases=[[ctx(2,2),[2,3,200,240]],[q,[0,1]],[q,[0,0,40,60]],
                       [q,[0,0,20,30]],[q,[0,0,20,40,1,2,20,40]]]
          const same=cases.every(([c,a])=>{
            const [img,...coords]=lib.productArgs(c,im,a)
            return img===im && JSON.stringify(coords)===JSON.stringify(a)
          })
          q.imageSmoothingEnabled=false
          return same&&lib.productArgs(q,im,[0,0,160,180])[0]===im&&
                 lib.productCacheInfo().builds===before
        }"""))

    def test_transform_crop_and_scale(self):
        got = self.pg.evaluate("""async () => {
          const s=ctx(24,40)
          s.fillStyle='#e04090';s.fillRect(12,20,12,20)
          const im=await photo(s),q=ctx()
          q.save();q.rotate(.48);q.scale(-2,3)
          const [up,...rect]=lib.productArgs(q,im,[4,8])
          const zoom=lib.productScale(q,im,[0,0,12,20,1,2,24,40])
          q.restore()
          const [frame,...crop]=lib.productArgs(q,im,[12,20,12,20,4,6,36,60])
          lib.drawProduct(q,im,12,20,12,20,4,6,36,60)
          return [frame===up&&frame.productOriginal===im,rect,zoom,crop,
                  [...q.getImageData(18,24,1,1).data],q.getImageData(3,24,1,1).data[3]]
        }""")
        self.assertTrue(got[0])
        self.assertEqual(got[1], [4, 8, 24, 40])
        self.assertAlmostEqual(got[2], 6, places=5)
        self.assertEqual(got[3], [48, 80, 48, 80, 4, 6, 36, 60])
        self.assertEqual(got[4:], [[224, 64, 144, 255], 0])

    def test_alpha_edge_has_no_black_or_white_fringe(self):
        got = self.pg.evaluate("""async () => {
          const s=ctx(12,8)
          s.fillStyle='#ff0080';s.fillRect(3,0,6,8)
          s.globalAlpha=.5;s.fillRect(2,0,1,8);s.fillRect(9,0,1,8)
          const im=await photo(s),q=ctx(48,32)
          lib.drawProduct(q,im,0,0,48,32)
          const row=q.getImageData(0,4,48,1).data
          let alpha=0
          for(let i=0;i<row.length;i+=4){
            if(row[i+3]&&(row[i]!==255||row[i+1]!==0))return false
            alpha+=row[i+3]
          }
          return [alpha,row[3],row.at(-1),row[23*4+3]]
        }""")
        self.assertTrue(got)
        self.assertAlmostEqual(got[0], (6*255+2*128)*4, delta=5)
        self.assertEqual(got[1:], [0, 0, 255])

    def test_soft_edge_is_clearer_without_new_colors_or_halos(self):
        got = self.pg.evaluate("""async () => {
          const s=ctx(16,12),ramp=[25,25,25,25,26,30,48,94,155,201,220,225,226,226,226,226]
          ramp.forEach((g,i)=>{s.fillStyle='rgba(45,'+g+',190,0.996)';s.fillRect(i,0,1,12)})
          const im=await photo(s)
          function read(enhance){
            const q=ctx(64,48)
            if(enhance)lib.drawProduct(q,im,0,0,64,48)
            else q.drawImage(im,0,0,64,48)
            const row=q.getImageData(0,20,64,1).data
            const g=Array.from(row.filter((_,i)=>i%4===1))
            const d=g.slice(1).map((v,i)=>v-g[i])
            return [Math.max(...d),Math.min(...d),Math.min(...g),Math.max(...g),
                    ...[0,2,3].map(ch=>new Set(row.filter((_,i)=>i%4===ch)).size)]
          }
          return [read(false),read(true)]
        }""")
        old, new = got
        self.assertGreater(new[0], old[0])
        self.assertGreaterEqual(new[1], -1)
        self.assertEqual(new[2:4], old[2:4])
        self.assertEqual(new[4:], [1, 1, 1])

    def test_reuse_invalidation_and_memory_bounds(self):
        got = self.pg.evaluate("""async () => {
          const s=ctx(170,350),q=ctx(),a=await photo(s)
          const get=(im,k=2)=>lib.productArgs(q,im,[0,0,im.width*k,im.height*k])[0]
          const first=get(a),same=get(a,4)===first
          s.fillRect(0,0,10,10);await photo(s,a)
          const changed=get(a)!==first
          let bounded=true
          for(let i=0;i<7;i++){
            const d=get(await photo(s)),info=lib.productCacheInfo()
            bounded&&=info.bytes<=info.limit&&d.width*d.height<=info.maxPixels&&
                      Math.max(d.width,d.height)<=info.maxSide
          }
          const large=await photo(ctx(1600,1400))
          return [same,changed,bounded,get(large)===large,lib.productCacheInfo().items]
        }""")
        self.assertEqual(got[:4], [True]*4)
        self.assertLess(got[4], 8)


if __name__ == '__main__':
    main()
