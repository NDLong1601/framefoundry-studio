"""Keep hands on props without losing either half of the arm in projection."""
from contextlib import redirect_stdout
from io import StringIO
import json
import math
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase, main
from unittest.mock import patch

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT / 'scripts'))
import film


def arm(side=-1, upper=1., fore=1., **other):
    # Exact 285 and 262 unit bone lengths, even when a segment points into the lens.
    e = [285*upper, 0, 285*math.sqrt(1-upper**2)]
    w = [e[0], 262*fore, e[2]-262*math.sqrt(1-fore**2)]
    return dict(s=side, A=[0, 0, 0], E=e, W=w) | other


class Projection(TestCase):
    def test_toothbrush_shortening_with_constant_bone_lengths(self):
        frames = [(i, [arm(upper=r), arm(1)]) for i, r in ((112, .09), (120, .40), (132, .06))]
        bad, report = film.arm_projection(frames)
        self.assertEqual(len(bad), 1)
        for phrase in ('tay trái', 'bắp tay', '3.73', '4.40', '6.0%'):
            self.assertIn(phrase, bad[0])
        self.assertEqual(report['left']['upper'], dict(frames=3, minRatio=.06, at=4.4, frame=132))
        self.assertEqual(report['left']['forearm']['minRatio'], 1)
        self.assertEqual(report['right']['upper']['minRatio'], 1)

    def test_right_forearm_and_multiple_people(self):
        # An intact second person must not hide the first person's collapsed elbow.
        bad, _ = film.arm_projection([(9, [arm(), arm(1, fore=.12), arm(), arm(1)])])
        self.assertEqual(len(bad), 1)
        self.assertIn('tay phải', bad[0])
        self.assertIn('cẳng tay', bad[0])

    def test_consecutive_frames_only(self):
        rows = [(i, [arm(1, fore=.31)]) for i in (0, 1, 5, 6)]
        self.assertFalse(film.arm_projection(rows)[0])
        self.assertTrue(film.arm_projection(rows + [(7, [arm(1, fore=.31)])])[0])
        rows += [(7, [arm(1, fore=0, screen=[True, False])]), (8, [arm(1, fore=.31)])]
        bad, report = film.arm_projection(rows)
        self.assertFalse(bad)
        self.assertEqual(report['right']['forearm']['frames'], 5)
        self.assertEqual(report['right']['upper']['frames'], 6)

    def test_normal_turns_and_camera_cuts(self):
        rows = [(i, [arm(-1,.45,.89), arm(1,.72,.41)]) for i in range(40)]
        self.assertFalse(film.arm_projection(rows)[0])
        self.assertEqual(film.arm_projection([]), ([], {}))

    def test_elbow_flip_with_stationary_wrist(self):
        fore=math.sqrt(262**2-180**2)
        y=math.sqrt(285**2-180**2)
        def pose(sign,dx=0):
            return arm(E=[dx+180*sign,y,0],W=[dx,y+fore,0],A=[dx,0,0])
        bad,_=film.arm_projection([(21,[pose(1)]),(22,[pose(-1)])])
        self.assertIn('Khuỷu tay trái',bad[0])
        self.assertFalse(film.arm_projection([(21,[pose(1)]),(22,[pose(1,440)])])[0])
        self.assertFalse(film.arm_projection([(21,[pose(1)]),(23,[pose(-1)])])[0])

    def test_constant_total_length_does_not_hide_individual_bone_errors(self):
        # Their sum is still 547 and both segments project at 100%.
        bent = arm(1, E=[154,0,0], W=[154,393,0])
        rows = [(30,[bent])]
        errors, report = film.arm_projection(rows)
        self.assertEqual(len(errors), 2)
        self.assertIn('bắp tay sai chiều dài 3D', errors[0])
        self.assertIn('cẳng tay sai chiều dài 3D', errors[1])
        self.assertEqual(report['right']['upper']['minRatio'], 1)
        self.assertFalse(film.arm_projection(rows, check_lengths=False)[0])
        self.assertFalse(film.arm_projection([(30,[arm(E=[284,0,0], W=[284,263,0])])])[0])

    def test_camera_probe_and_delivery_gate(self):
        # Only frame 2 is both visible and opaque. The camera moves the same
        # defective arm outside the frame at all other opaque sample times.
        root = film.ROOT / 'tmp'
        root.mkdir(exist_ok=True)
        with TemporaryDirectory(dir=root) as tmp:
            job = Path(tmp) / 'arm'
            job.mkdir()
            for name in ('page.html','product.js','arm.js','lab.js'):
                shutil.copy2(KIT/'film/lib'/name, job/name)
            (job/'story.js').write_text("""
            import {UPPER,FORE} from './arm.js'
            export function letters() {}
            export function draw(q,t) {
              if (!globalThis.__armScreen) return
              const i=Math.round(t*30)
              q.save()
              q.globalAlpha=i===1?0:1
              q.translate(i===1||i===2?660:1800,800)
              q.scale(-1,1)
              const j={A:[0,0,0],E:[0,0,UPPER],W:[FORE,0,UPPER]}
              __arm.push({...j,s:-1,screen:__armScreen(q,0,0,1,j),over:0,bend:0,mode:'grip'})
              q.restore()
            }""",'utf-8')
            (job/'voice.wav').write_bytes(b'fixture')
            voice = dict(path='voice.wav', sha256=film.file_sha256(job/'voice.wav'))
            (job/'sources.json').write_text(json.dumps(dict(voice=voice)), 'utf-8')
            for kit, key in (([10, 2, 1], 'note'), ([10, 3, 0], 'fail')):
                f = dict(kit=kit, frames=4, duration=4/30, photos={}, voice='voice.wav')
                (job/'film.json').write_text(json.dumps(f), 'utf-8')
                with self.subTest(kit=kit), patch.object(film,'van_cu',return_value=[]), patch.object(film,'van'):
                    if key == 'fail':
                        with redirect_stdout(StringIO()) as out, self.assertRaises(SystemExit):
                            film.check(SimpleNamespace(job=job))
                        self.assertIn('bắp tay co ngắn', out.getvalue())
                        result = json.loads((job/'check.json').read_text('utf-8'))
                    else:
                        result = film.audit(job)
                        self.assertFalse(result['fail'])
                    self.assertIn('bắp tay co ngắn', ' '.join(result[key]))
                    self.assertNotIn('sai chiều dài 3D', ' '.join(result[key]))
                    upper = result['armProjection']['left']['upper']
                    self.assertEqual(upper, dict(frames=1, frame=2, at=.067, minRatio=0))


if __name__ == '__main__':
    main()
