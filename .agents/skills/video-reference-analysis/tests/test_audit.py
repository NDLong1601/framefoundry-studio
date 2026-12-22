import sys,unittest,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from timebase import nearest
from anchors import compare

class Tests(unittest.TestCase):
    def test_timing(self):
        ts=[i/30 for i in range(90)]
        self.assertEqual([nearest(ts,t,3) for t in [0,.05,51.5/30,2.999]], [0,2,52,89])
        self.assertEqual(nearest([0,.04,.121],.079,.2),1)
        for t in (-.1,3,float('nan')):
            with self.assertRaises(ValueError):nearest(ts,t,3)
    def test_drift(self):
        with tempfile.TemporaryDirectory() as d:
            t=Path(d)
            f=t/'test.csv'
            f.write_text('frame,object,canvas,x,y\n0,toe,a,1,2\n0,toe,b,4,6\n1,toe,a,1,2\n')
            self.assertEqual(compare(f,'toe','a','b',0,1,5,t/'out.csv'),1)
            self.assertEqual(compare(f,'toe','a','b',0,1,4,t/'drift.csv'),2)
            self.assertEqual(compare(f,'toe','a','b',0,0,5,t/'pass.csv'),0)
            with self.assertRaises(FileExistsError):compare(f,'toe','a','b',0,0,5,t/'pass.csv')
if __name__=='__main__':unittest.main()
