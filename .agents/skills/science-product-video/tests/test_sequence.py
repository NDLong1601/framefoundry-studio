import sys,unittest
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from sequence import locate,compile_plan,suggest,draft

def words(s):
    return [{'w':w,'s':i*.3,'e':i*.3+.25} for i,w in enumerate(s.split())]

class TestDirection(unittest.TestCase):
    def test_repeated(self):
        with self.assertRaises(ValueError):locate(words('lật rồi lật'),{'turn':'lật'})
        with self.assertRaises(ValueError):locate(words('quay trái'),{'turn':'phải'})
    def test_phrase(self):
        self.assertEqual(locate(words('Xem lại, rồi xem kỹ!'),{'look':'xem kỹ'}),{'look':3})
        w=words('Hãy chọn đúng màu rồi bấm giỏ hàng góc trái xem kỹ trước khi mua')
        self.assertTrue(any('giỏ hàng góc trái' in v for _,v in draft(w)['captions']))
    def test_semantics(self):
        for v,view in [('Không nên xịt','caution'),('Khe xỏ','section'),('Đường ngôi tóc','locate'),('Có hai phiên bản','compare'),('Lau nhẹ','action')]:
            self.assertEqual(suggest(v),view)
    def test_simulation(self):
        w=words('Hãy xem bên trong')
        def shot(basis):
            return dict(scenes=[dict(at=0,view='section',focus='mép',change='mở',basis=basis,source='bao bì')],captions=[[0,'Hãy xem bên trong']],cover=.42)
        for basis in ['review','source','quote']:
            with self.assertRaises(ValueError):compile_plan(shot(basis),w,1.5,True)
        s=compile_plan(shot('model'),w,1.5,True)[0]
        self.assertEqual((s['start'],s['end'],s['basis']),(0,1.5,'model'))
    def test_paper_caption_position_without_badges(self):
        w=words('Đọc kỹ trước khi sử dụng')
        for version in (4,5,6):
            p=draft(w)
            self.assertEqual(p['captionY'],1459)
            p.update(version=version,captionY=1512,disclosureY=1408)
            for basis in ('seller','quote','review','hypothesis','source','model'):
                p['scenes'][0].update(basis=basis,source='Voice',disclosure='old badge')
                shot=compile_plan(p,w,2)[0]
                self.assertNotIn('disclosure',shot)
                self.assertNotIn('disclosureY',p)
                self.assertEqual((shot['basis'],shot['source']),(basis,'Voice'))
                self.assertEqual(p['captionY'],1459)
            p['captionY']=1310
            compile_plan(p,w,2)
            self.assertEqual(p['captionY'],1310)
    def test_v2_direction(self):
        w=words('Không nên xịt lên vải')
        p=draft(w)
        self.assertEqual(p['version'],6)
        shot=compile_plan(p,w,2)[0]
        self.assertEqual((shot['view'],shot['stage'],shot['mood']),('caution','actor','stop'))
        self.assertEqual(suggest('Da không đều màu'),'context')
        self.assertEqual(suggest('Chào mọi người'),'context')
        self.assertEqual(suggest('Đã xong'),'result')
        self.assertEqual(suggest('Chín mươi ba nghìn một trăm'),'offer')
        self.assertEqual(suggest('Bên trong có nước'),'pack')
        self.assertEqual(suggest('Chà một chút'),'action')
    def test_cast_and_overrides(self):
        w=words('Xem bề mặt')
        p=draft(w)
        p['character']=dict(coat='marine',style='clip')
        p['scenes'][0].update(stage='actor',mood='surprise',light='night')
        shot=compile_plan(p,w,2)[0]
        self.assertEqual((shot['stage'],shot['mood']),('actor','surprise'))
        for key in ['stage','mood','light']:
            old=shot[key];shot[key]='invalid'
            with self.assertRaises(ValueError):compile_plan(p,w,2)
            shot[key]=old
        p['character']['coat']='invalid'
        with self.assertRaises(ValueError):compile_plan(p,w,2)
    def test_timing(self):
        w=words('Ấn xuống rồi nhấc lên')
        p=dict(scenes=[dict(at=0,view='action',basis='review'),dict(at='up',view='action',basis='review')],
               anchors={'up':'nhấc lên'},captions=[[0,'Ấn'],['up','Nhấc']],cues=[['up','ping']],cover=.5)
        a,b=compile_plan(p,w,2.0)
        self.assertEqual(a['end'],w[3]['s'])
        self.assertEqual(b['start'],a['end'])
        self.assertEqual(p['cues'][0][0],3)
if __name__=='__main__':unittest.main()
