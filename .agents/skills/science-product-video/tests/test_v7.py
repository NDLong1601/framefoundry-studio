import sys
import unittest
from pathlib import Path
import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from choreography import script
from sequence import compile_plan, library
from visual_review import descriptor, review, score


def direct(text):
    w = [dict(s=i*.25,e=i*.25+.23,w=t) for i,t in enumerate(text.split())]
    plan = script(w,len(w)*.25,library()['vy'],0)
    compile_plan(plan,w,len(w)*.25+.42,True)
    return plan


class Beauty(unittest.TestCase):
    def test_voice_changes_story(self):
        for line, first, last in [
            ("Môi khô nẻ quẹt lớp son lì rồi tới trưa son đọng thành từng rãnh", "dry", "fan"),
            ("Chọn màu son tint trên môi mã S02 có sắc hồng còn mã S04 hơi ngả cam", "match", "duo"),
            ("Son tint trên môi có dây nhẹ ra thành cốc khi uống trà sữa hay không", "rim", "cafe"),
        ]:
            plan = direct(line+" bấm giỏ hàng chọn thử đi")
            self.assertEqual(plan['version'],8)
            self.assertEqual(plan['scenes'][0]['event'],first)
            self.assertEqual(plan['scenes'][-1]['event'],last)
            self.assertTrue(all(s['basis']=='model' for s in plan['scenes']))

    def test_contact_clock(self):
        p=direct("Môi khô nẻ quẹt son lì rồi chất son lỏng lướt nhẹ trên môi")
        s=next(s for s in p['scenes'] if s['event']=='apply')
        a=next(c for c in p['cues'] if c[0]==s['at'])
        self.assertLess(abs(a[2]-(s['end']-s['start'])*s['contact']),1/30)

    def test_other_products(self):
        self.assertNotIn('material',direct("Pha cà phê vào bình giữ nhiệt rồi cho vào tủ lạnh"))
        self.assertNotIn('material',direct("Sơn tường có màu trắng như sữa"))

    def test_captions(self):
        p=direct("Mua son tint xong lại la làng khi nghe hội chị em rần rần chọn trà ô long")
        text="|".join(c for _,c in p['captions'])
        for phrase in ("la làng","rần rần","trà ô long"):
            self.assertIn(phrase,text)


class Vision(unittest.TestCase):
    def test_same_pixels_different_camera(self):
        image=np.zeros((256,144,3),np.uint8)
        cv2.rectangle(image,(28,43),(105,165),(238,189,176),4)
        cv2.circle(image,(64,101),24,(255,255,255),-1)
        a=descriptor(image)
        image[188:200]=255
        b=descriptor(image[:,::-1])
        self.assertGreater(score(a,b),.95)
        def shot(cam,x):
            return (dict(camera=cam,start=0,end=2),[x]*3)
        alert=review([shot("low",a)],{"other":[shot("tracking",b)]})
        self.assertTrue(alert[0]['paired'])
        self.assertFalse(review([shot('low',a)],{'other':[shot('low',descriptor(image*0))]}))

    def test_static(self):
        d=descriptor(np.zeros((256,144,3),np.uint8))
        result=review([(dict(start=0,end=3),[d]*3)],{})
        self.assertEqual(result[0]['kind'],'low-motion')
