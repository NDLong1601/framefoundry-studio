import unittest,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_contact import audit

def trace():
    base=dict(kind='contact',targets=[[12,15]],projected=[[12,15]],points=[[1,2,0]],clear=True)
    a=dict(base,footprints=[],washed=[],rubbed=[],removed=[],remaining=[1])
    b=dict(base,footprints=[dict(time=i/120,x=1,y=2,rx=1,ry=1,shape='box',id=k)
                            for i,k in enumerate(['foam','brush','wipe'],1)],
           washed=[0],rubbed=[0],removed=[0],remaining=[0])
    return {'0':[a],'1':[b]}

class TestContact(unittest.TestCase):
    def test_complete(self):
        self.assertEqual(audit(trace(),0,1,1)[0]['events']['all_clear'],1)
    def test_missed_point(self):
        d=trace();d['1'][0]['footprints'][-1]['x']=7
        with self.assertRaises(ValueError):audit(d,0,1,1)
    def test_order(self):
        d=trace();d['1'][0]['footprints'].reverse()
        with self.assertRaises(ValueError):audit(d,0,1,1)
    def test_bad_reveal(self):
        d=trace();d['1'][0]['clear']=False
        with self.assertRaises(ValueError):audit(d,0,1,1)
    def test_drift(self):
        d=trace();d['1'][0]['projected']=[[1,2]]
        with self.assertRaises(ValueError):audit(d,0,1,1)
    def test_gap(self):
        d=trace();del d['1']
        with self.assertRaises(ValueError):audit(d,0,1,1)
