"""Bước chân, chuyển hướng, tay bám đồ vật và tương tác với bối cảnh."""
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


class Interactions(TestCase):
    def test_scene_selection(self):
        for text, layout in [
            ('', 'tuong-tac'), ('Quạt nhỏ xinh', 'tuong-tac'),
            ('Đi làm về, kéo rèm cho mát.', 'tuong-tac'),
            ('Vào bếp lấy một cốc nước.', 'rot-nuoc'),
            ('Vào phòng lấy nước hoa.', 'tuong-tac'),
            ('Ra công viên chạy bộ', 'hanh-trinh'),
            ('Đội mũ bảo hiểm rồi ra đường.', 'chay-xe'),
            ('Đặt chiếc hộp lên mặt bàn', 'ban-cao'),
        ]:
            self.assertEqual(film.suggest(text)[0], layout, text)

    def test_last_step_ends_in_standing_frame(self):
        steps = film.footsteps([
            [0, dict(mode='walk', legs=[dict(air=True, s=1)]), None, 0],
            [1, dict(mode='stand', legs=[dict(air=False, s=1)]), None, 0],
            [2, dict(mode='stand', legs=[dict(air=False, s=1)]), None, 0],
        ])
        self.assertEqual([c[:2] for c in steps], [(.03, 'step')])

    def test_older_library_keeps_its_story(self):
        with TemporaryDirectory() as tmp:
            job = Path(tmp)
            (job / 'film.json').write_text(json.dumps(dict(version=9, kit=[9,8])))
            story = job / 'story.js'
            story.write_bytes(film.starter('ban-cao').read_bytes())
            with self.assertRaisesRegex(SystemExit, '9.9'):
                film.layout(SimpleNamespace(job=job, name='tuong-tac'))
            self.assertEqual(story.read_bytes(), film.starter('ban-cao').read_bytes())

    def test_movement_and_grips(self):
        with TemporaryDirectory() as tmp:
            for p in (KIT / 'film/lib').glob('*.js'):
                shutil.copy2(p, tmp)
            (Path(tmp) / 'package.json').write_text('{"type":"module"}')
            for name in ['stops.mjs', 'contact.mjs', 'interact.mjs']:
                with self.subTest(suite=name):
                    r = subprocess.run(['node', str(KIT / 'tests' / name), tmp],
                                       capture_output=True, text=True, encoding='utf-8')
                    self.assertEqual(r.returncode, 0, (r.stdout + r.stderr)[-1200:])


if __name__ == '__main__':
    main()
