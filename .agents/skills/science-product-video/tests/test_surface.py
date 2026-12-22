import unittest,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from verify_surface import touch,compare_plate
from sequence import suggest,draft
import numpy as np

class TestSurface(unittest.TestCase):
    def test_pass_between_samples(self):
        pts=np.array([[4,0,1,0],[4,4,1,0]])
        hit,_=touch(pts,[dict(tips=[[0,0]],r=.3),dict(tips=[[9,0]],r=.3)],None)
        self.assertEqual(hit,{0})
    def test_no_initial_teleport(self):
        hit,_=touch(np.array([[4,0,1,0]]),[dict(tips=[[11,0]],r=.25)],None)
        self.assertFalse(hit)
    def test_caution(self):
        self.assertEqual(suggest('Xịt nhầm chỗ'),'caution')
        self.assertEqual(suggest('Không phải thuốc'),'caution')
    def test_phrase(self):
        w='Chú ý đây là mỹ phẩm không phải thuốc hãy xem kỹ'.split()
        a=draft([dict(w=x,s=i*.3,e=i*.3+.25) for i,x in enumerate(w)])
        self.assertTrue(any('mỹ phẩm không phải thuốc' in t for _,t in a['captions']))
    def test_no_offscreen_plate(self):
        with self.assertRaises(ValueError):compare_plate(np.zeros((80,60,3)),dict(rect=[10,40,54,31]))
