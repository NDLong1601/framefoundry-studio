"""Bảng màu sáng và ảnh cận có nhãn, tách khỏi sản phẩm thật."""
import base64
import json
import shutil
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase, main

KIT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(KIT/'scripts'))
import film


class Texture(TestCase):
    def setUp(self):
        folder=TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.job=Path(folder.name)
        for p in [*(KIT/'film/lib').glob('*.js'),KIT/'film/lib/page.html']:
            shutil.copy2(p,self.job/p.name)
        self.conf=self.job/'film.json'
        self.conf.write_text(json.dumps(dict(kit=[10,1],frames=6,photos={})))
        (self.job/'story.js').write_text("""
        import {showTexture,textureLabel} from './texture.js'
        export function draw(q,t){
          q.fillStyle='#ccecf8';q.fillRect(0,0,1080,1920)
          if(t>0&&t<.14)showTexture(q,'soi',{x:540,y:980,w:300,h:300,r:150,zoom:1+t})
        }
        export function letters(q,t){if(t>.04)textureLabel(q)}
        """,'utf8')

    def test_import_and_report(self):
        with film.Page(self.job) as pg:
            data=pg.evaluate("()=>{q.fillStyle='#aabbcc';q.fillRect(0,0,1080,1920);return c.toDataURL('image/webp')}")
        src=self.job/'test.webp'
        src.write_bytes(base64.b64decode(data.split(',')[1]))
        film.texture(SimpleNamespace(job=self.job,items=['soi='+str(src)]))
        meta=film.film(self.job)
        self.assertEqual(meta['photos'],{})
        saved=self.job/meta['textures']['soi']
        self.assertEqual(saved.read_bytes(),src.read_bytes())
        with film.Page(self.job) as pg:
            r=pg.evaluate(film.PROBE.replace('__F__','6'))
            self.assertEqual(r['anh'],{})
            self.assertTrue(r['same'])
            self.assertEqual(r['textures']['soi']['frames'],4)
            self.assertEqual(r['textures']['soi']['unlabeled'],[1/30])
            self.assertEqual(pg.evaluate("async()=> (await import('./product.js')).productCacheInfo().builds"),0)
        start=film.digest(self.job)
        saved.write_bytes(b'other image')
        self.assertNotEqual(start,film.digest(self.job))
        with self.assertRaisesRegex(SystemExit,'Đã có ảnh khác'):
            film.texture(SimpleNamespace(job=self.job,items=['soi='+str(src)]))
        self.assertEqual(saved.read_bytes(),b'other image')

    def test_no_partial_register_or_escape(self):
        before=self.conf.read_bytes()
        with self.assertRaises(SystemExit):
            film.texture(SimpleNamespace(job=self.job,items=['../a=bad.png']))
        with self.assertRaises(SystemExit):
            film.texture(SimpleNamespace(job=self.job,items=['anh='+str(self.conf)]))
        self.assertEqual(self.conf.read_bytes(),before)

    def test_tones_and_missing_key(self):
        for tone,fresh in [(None,True),('original',False)]:
            if tone:self.conf.write_text(json.dumps({**film.film(self.job),'tone':tone}))
            with film.Page(self.job) as pg:
                state=pg.evaluate("""async()=>{
                  const s=await import('./style.js'),l=await import('./lab.js')
                  let error=''
                  try {lib.draw(q,.1)}catch(e){error=e.message}
                  return [s.fresh,l.fresh,Object.keys(s.MAU).length,l.complexion.skin,error]
                }""")
                self.assertEqual(state[:4],[fresh,fresh,6,'#ffc095' if fresh else '#ffb26e'])
                self.assertIn('soi',state[-1])


if __name__=='__main__':main()
