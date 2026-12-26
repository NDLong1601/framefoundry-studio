"""V9.8: toàn thân, nơi chốn, xe; ba bố cục mở phim; bộ soát chân và xe; tiếng tự sinh."""
import json, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
from types import SimpleNamespace as O
from unittest import TestCase, main
import numpy as np
from PIL import Image
KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT/'scripts'))
import film
OK = ('export const DRAFT=true\n', '')
LOI = 'Sáng nào ra ngoài cũng vội, cổ tay trống trơn. Đeo thử cái này đi mày, nhìn khác hẳn luôn đó.'


def leg(x, y=1300, air=False, knee=None, over=0, s=1, k=.6, d=1):
    return dict(s=s, side='near', air=air, dir=d, R=[x, y-300], K=[x+20*d if knee is None else x+knee, y-150], A=[x, y], over=over)


def row(i, x=0, S=0, mode='walk', ride=None, **o):
    return [i, dict(mode=mode, k=.6, dir=1, legs=[leg(x, **o)]), ride, S]


def bike(S, v=900, x=500, **o):
    return {**dict(kind='scooter', v=v, S=S, x=x, ground=1340, k=.6, mu=True, dung=False, tay=[5, 5]), **o}


class Numbers(TestCase):
    def test_layout_follows_the_script(self):
        for text, want in (('Cái quạt này mát lắm', 'tuong-tac'), ('Đặt hộp lên bàn', 'ban-cao'), ('Sáng ra ngoài là phải có nó', 'hanh-trinh'), ('Đi làm về mệt', 'hanh-trinh'), ('Đội mũ bảo hiểm xong tóc xẹp', 'chay-xe'), ('Chở em ra quán', 'chay-xe')):
            self.assertEqual(film.suggest(text)[0], want, text)

    def test_good_walk_and_ride_pass(self):
        self.assertEqual(film.travel([row(i, 500-10*i, 10*i) for i in range(20)]), ([], []))
        self.assertEqual(film.travel([row(i, 500, 30*i, 'ride', bike(30*i)) for i in range(20)]), ([], []))

    def test_each_fault_is_named(self):
        def says(rows): return ' '.join(film.travel(rows)[0])
        self.assertIn('trượt', says([row(i, 500, 10*i) for i in range(20)]))
        self.assertIn('không khớp mặt đường', says([row(i, 500, 30*i, 'ride', bike(12*i)) for i in range(20)]))
        self.assertIn('gập ngược', says([row(i, 500-10*i, 10*i, knee=-40) for i in range(20)]))
        self.assertIn('với hụt', says([row(i, 500-10*i, 10*i, over=9) for i in range(20)]))
        self.assertIn('1440', says([row(i, 500-10*i, 10*i, y=1430) for i in range(20)]))
        self.assertIn('mũ bảo hiểm', says([row(i, 500, 30*i, 'ride', bike(30*i, mu=False)) for i in range(20)]))
        self.assertIn('dungXe', says([row(i, 500, 30*i, 'ride', bike(30*i, dung=True)) for i in range(20)]))
        self.assertIn('Hai tay', says([row(i, 500, 30*i, 'ride', bike(30*i, tay=[200, 200])) for i in range(20)]))
        bad, note = film.travel([row(i, 500, 30*i, 'ride', bike(30*i, tay=[5, 200])) for i in range(20)])
        self.assertEqual(bad, []); self.assertIn('Một tay', note[0])

    def test_steps_sound_when_the_foot_lands(self):
        rows = [row(i, 500, 10*i, air=(i//10) % 2 == 0) for i in range(60)]
        self.assertEqual([c[:2] for c in film.footsteps(rows)], [(.33, 'step'), (1.0, 'step'), (1.67, 'step')])
        kinds = [c[1] for c in film.footsteps([row(i, 500, 30*min(i, 60), 'ride', bike(30*min(i, 60), v=900 if i < 60 else 0)) for i in range(75)])]
        self.assertEqual((kinds.count('engine'), kinds.count('phanh')), (2, 1)); self.assertIn('wind', kinds)

    def test_bones_feet_and_wheels(self):
        d = Path(tempfile.mkdtemp())
        try:
            for p in (KIT/'film/lib').glob('*.js'): shutil.copy2(p, d)
            (d/'package.json').write_text('{"type":"module"}')
            r = subprocess.run(['node', str(KIT/'tests/chan.mjs'), str(d)], capture_output=True, text=True, encoding='utf-8')
            self.assertEqual(r.returncode, 0, '\n'.join(x for x in r.stdout.splitlines() if 'HỎNG' in x)+r.stderr[-800:])
        finally: shutil.rmtree(d, ignore_errors=True)


class Layouts(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp()); src = cls.tmp/'nguon'; src.mkdir(); cls.job = cls.tmp/'phim'
        t = np.arange(12*16000)/16000; x = (.3*np.sin(2*np.pi*180*t)*((t % 1.5) < 1.1)*32767).astype('<i2')
        with wave.open(str(src/'voice.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes(x.tobytes())
        im = Image.new('RGBA', (200, 400)); im.paste((200, 60, 60, 255), (20, 20, 180, 380)); im.save(src/'anh.png')
        (src/'loi.txt').write_text(LOI, 'utf-8'); W = LOI.lower().replace(',', '').replace('.', '').split()
        (src/'t.json').write_text(json.dumps(dict(duration=12, words=[dict(w=w, s=round(i*.55, 2), e=round(i*.55+.5, 2)) for i, w in enumerate(W)])), 'utf-8')
        cls.run_film('new', cls.job, '--voice', src/'voice.wav', '--script', src/'loi.txt', '--product', src/'anh.png', '--timeline', src/'t.json'); cls.first = json.loads((cls.job/'film.json').read_text('utf-8'))

    @classmethod
    def tearDownClass(cls): shutil.rmtree(cls.tmp, ignore_errors=True)

    @staticmethod
    def run_film(*a, ok=True):
        r = subprocess.run([sys.executable, str(KIT/'scripts/film.py'), *map(str, a)], capture_output=True, text=True, encoding='utf-8', env={**__import__('os').environ, 'PYTHONUTF8': '1'})
        if ok and r.returncode: raise AssertionError(r.stdout+r.stderr)
        return r

    def audit(self, layout, *swaps):
        s = film.starter(layout).read_text('utf-8')
        for a, b in swaps: self.assertIn(a, s); s = s.replace(a, b, 1)
        (self.job/'story.js').write_text(s, 'utf-8'); r = film.audit(self.job)
        return ' | '.join(m for m in r['fail'] if 'trùng với' not in m and 'Còn giống phim' not in m), r

    def test_new_picks_the_layout(self):
        self.assertEqual(self.first['layout'], 'hanh-trinh')
        self.assertIn('chỗ đổi địa điểm', (self.job/'canh.md').read_text('utf-8'))
        for n in ('body.js', 'world.js', 'ride.js'): self.assertTrue((self.job/n).exists(), n)

    def test_layout_never_overwrites_a_drawn_story(self):
        (self.job/'story.js').write_text('export const x=1\n', 'utf-8')
        self.assertNotEqual(self.run_film('layout', self.job, 'chay-xe', ok=False).returncode, 0)
        self.assertEqual((self.job/'story.js').read_text('utf-8'), 'export const x=1\n')
        (self.job/'story.js').write_text(film.starter('ban-cao').read_text('utf-8'), 'utf-8'); self.run_film('layout', self.job, 'chay-xe')
        self.assertEqual((self.job/'story.js').read_text('utf-8'), film.starter('chay-xe').read_text('utf-8'))

    def test_all_layouts_pass(self):
        for k in film.LAYOUTS: self.assertEqual(self.audit(k, OK)[0], '', k)

    def test_missed_contact_is_reported_after_drawing(self):
        change = ("return {u,o,S,scroll", "if(o.left.anchor)o.left.x+=18;return {u,o,S,scroll")
        self.assertIn('lệch điểm chạm', self.audit('tuong-tac', OK, change)[0])

    def test_faults_in_a_real_story_are_refused(self):
        self.assertIn('mặt đường', self.audit('chay-xe', OK, ('world(q,t,o.S,W);const r=', 'world(q,t,o.S*.5,W);const r='))[0])
        self.assertIn('dungXe', self.audit('chay-xe', OK, ('auto:0,', 'auto:0,dungXe:1,'))[0])
        self.assertTrue(any('tự vẽ mũ' in m for m in self.audit('chay-xe', OK, ('auto:0,', 'auto:0,hatOn:1,'))[1]['note']))
        self.assertIn('hở mép', self.audit('chay-xe', OK, ('world(q,t,o.S,W);const r=', 'q.translate(-60,0);world(q,t,o.S,W);const r='))[0])
        self.assertIn('1440', self.audit('chay-xe', OK, ('GR=1340', 'GR=1460'))[0])

    def test_own_steps_join_the_cues(self):
        self.audit('hanh-trinh', OK); auto = film.own_steps(self.job, []); steps = [c for c in auto if c[1] == 'step']
        self.assertGreater(len(steps), 3); mine = (steps[0][0]+.05, 'step', -3, 0)
        got = film.own_steps(self.job, [mine]); self.assertIn(mine, got); self.assertNotIn(steps[0], got); self.assertEqual(got, sorted(got, key=lambda c: c[0]))
        self.assertEqual(film.own_steps(self.job, [mine], False), [mine])


if __name__ == '__main__': main()
