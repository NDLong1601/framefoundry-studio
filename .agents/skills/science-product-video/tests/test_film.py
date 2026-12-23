"""V9 film route: words, sound levels, and the checks that must refuse a bad film."""
import importlib.util, json, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
from unittest import TestCase, main
import numpy as np
from PIL import Image
KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT/'scripts'))
import film


def heard(text, step=.3):
    return [dict(w=w, s=round(i*step, 2), e=round((i+1)*step, 2)) for i, w in enumerate(text.split())]


class Words(TestCase):
    def test_script_spelling_keeps_heard_time(self):
        got, ratio = film.align('Đồng hồ M40, đính đá!', heard('đồng hồ em bốn mươi đính đá'), 2.1)
        self.assertEqual([w[2] for w in got], ['Đồng', 'hồ', 'M40,', 'đính', 'đá!'])
        self.assertEqual([got[0][0], got[3][0], got[4][0]], [0, 1.5, 1.8])
        self.assertTrue(all(a[0] <= b[0] for a, b in zip(got, got[1:])))
        self.assertGreater(ratio, .6)

    def test_captions_keep_every_word_and_fit(self):
        text = 'Nhiều ông cứ ngại mua đồng hồ vì sợ hàng đắt tiền quá xót ví, còn mua mấy mẫu rẻ quá thì mặt nhựa ọp ẹp nhìn phát lộ ngay.'
        words, _ = film.align(text, heard(text), 9)
        cap = film.captions(words)
        self.assertEqual(' '.join(c[1] for c in cap), text)
        self.assertLessEqual(max(len(c[1]) for c in cap), 30)
        self.assertTrue(all(len(c[1].split()) > 1 for c in cap))


class Casting(TestCase):
    def pick(self, text, product='sp', history=(), **k): return film.choose(text, product, list(history), **k)[0]

    def test_people_alternate_unless_script_names_one(self):
        man = dict(job='a', product='x', look='nam-polo'); woman = dict(job='b', product='y', look='nu-bep')
        self.assertTrue(self.pick('Cái quạt này mát lắm', history=[man]).startswith('nu-'))
        self.assertTrue(self.pick('Cái quạt này mát lắm', history=[man, woman]).startswith('nam-'))
        self.assertTrue(self.pick('Nhiều ông ngại mua', history=[woman, man]).startswith('nam-'))
        self.assertTrue(self.pick('Chị em nào hay trôi son', history=[man, woman]).startswith('nu-'))
        self.assertTrue(self.pick('Đi êm chân', '46_Giay_Mary_Jane_Nu', [woman]).startswith('nu-'))
        self.assertEqual(self.pick('Hàng Việt Nam, ví dụ vậy', history=[man])[:3], 'nu-')

    def test_look_fits_and_never_repeats_for_one_product(self):
        self.assertEqual(self.pick('Sữa rửa mặt nam sạch mụn, làn da mềm'), 'nam-o-nha')
        self.assertEqual(self.pick('Bình nước cho phòng tập', who='nu'), 'nu-the-thao')
        self.assertTrue(film.CAST['looks'][self.pick('Quyển sách này hay')].get('plain'))
        H = []
        for i in range(6): H.append(dict(job=str(i), product='dh', look=self.pick('Đồng hồ cho nam giới', 'dh', H)))
        self.assertEqual(len({h['look'] for h in H}), 6)
        with self.assertRaises(SystemExit): self.pick('x', look='nam-khong-co')

    def test_registry_matches_drawings(self):
        drawn = set(__import__('re').findall(r"^ '((?:nam|nu)-[a-z-]+)':", (KIT/'film/lib/cast.js').read_text('utf-8'), 8))
        self.assertEqual(drawn, set(film.CAST['looks']))


class Project(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = Path(tempfile.mkdtemp()); src = cls.tmp/'nguon'; src.mkdir(); cls.job = cls.tmp/'phim'
        t = np.arange(6*16000)/16000; x = (.3*np.sin(2*np.pi*180*t)*((t % 1.5) < 1.1)*32767).astype('<i2')
        with wave.open(str(src/'voice.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes(x.tobytes())
        im = Image.new('RGBA', (200, 400)); im.paste((200, 60, 60, 255), (20, 20, 180, 380)); im.save(src/'anh.png')
        (src/'loi.txt').write_text('Cổ tay trống trơn, đeo thử cái này đi mày.', 'utf-8')
        (src/'t.json').write_text(json.dumps(dict(duration=6, words=heard('cổ tay trống trơn đeo thử cái này đi mày', .5))), 'utf-8')
        subprocess.run([sys.executable, str(KIT/'scripts/film.py'), 'new', str(cls.job), '--voice', str(src/'voice.wav'), '--script', str(src/'loi.txt'), '--product', str(src/'anh.png'), '--timeline', str(src/'t.json')], check=True, capture_output=True)

    @classmethod
    def tearDownClass(cls): shutil.rmtree(cls.tmp, ignore_errors=True)

    def story(self, *swaps):
        p = self.job/'story.js'; s = (KIT/'film/starter/story.js').read_text('utf-8')
        for a, b in swaps:
            self.assertIn(a, s); s = s.replace(a, b, 1)
        p.write_text(s, 'utf-8'); return ' | '.join(film.audit(self.job)['fail'])

    def test_checks(self):
        ok = ('export const DRAFT=true\n', '')
        self.assertIn('DRAFT', self.story())
        self.assertEqual(self.story(ok), '')
        first = json.loads((self.job/'film.json').read_text('utf-8'))['look']
        subprocess.run([sys.executable, str(KIT/'scripts/film.py'), 'cast', str(self.job), '--look', 'nu-dao-pho'], check=True, capture_output=True)
        self.assertNotEqual(first, 'nu-dao-pho'); self.assertEqual(self.story(ok), '')
        self.assertIn('với quá tầm', self.story(ok, ('[200,1080,130]', '[-400,300,130]')))
        self.assertIn('giỏ hàng', self.story(ok, ('cart(q,t,END+.4)', 'cart(q,t,END+.4,112,1500)')))
        self.assertIn('ra ngoài khung', self.story(ok, ('cart(q,t,END+.4)', "cart(q,t,END+.4);pin(q,[500,700],[1000,700],'Nhãn dài quá khung hình',t,1,3,mint)")))
        self.assertIn('khác', self.story(ok, ('const wall=(q,t)=>', "const wall=(q,t)=>{wall0(q,t);circle(q,540,300,200*Math.random(),'#fff')}\nconst wall0=(q,t)=>")))
        self.assertIn('Không có trong lời đọc', self.broken(ok))

    def broken(self, ok):
        try: return self.story(ok, ('const END=D-3.2', "const END=at('giỏ hàng')"))
        except SystemExit as e: return str(e)

    def test_cover(self):
        f = json.loads((self.job/'film.json').read_text('utf-8')); before = film.digest(self.job)
        f['cover'] = dict(title='CỔ TAY TRỐNG TRƠN\nĐEO GÌ CHO HỢP', sub='Đồng hồ', theme='1/6'); (self.job/'film.json').write_text(json.dumps(f, ensure_ascii=False, indent=1), 'utf-8')
        self.assertEqual(film.digest(self.job), before)
        plan, note = film.cover_plan(self.job, f); self.assertEqual((plan['theme'], note), ('1-6', []))
        keys = [*film.COVERS, 'sale-11.11']; pictures = set()
        for p, r, b in film.make_covers(self.job, [{**plan, 'theme': k} for k in keys]):
            self.assertEqual(Image.open(__import__('io').BytesIO(b)).size, (1080, 1920)); self.assertLess(r['titleBottom'], 760); self.assertGreater(r['titleSize'], 120); pictures.add(b)
        self.assertEqual(len(pictures), len(keys))
        for day, key in (('2027-01-27', 'tet'), ('2026-12-24', 'noel'), ('2027-07-10', 'he'), ('2026-11-11', 'sale-11.11')):
            f['cover'].update(theme='auto', date=day); self.assertEqual(film.cover_plan(self.job, f)[0]['theme'], key)
        with self.assertRaises(SystemExit): film.cover_plan(self.job, f, 'khong-co')
        self.assertTrue(film.cover_plan(self.job, {**f, 'cover': {}})[1])

    def test_effect_level_follows_voice(self):
        S = film.load(KIT/'film/lib/sound.py', 'sound_test'); S.SFX = film.ROOT/'assets/sfx'; music = film.ROOT/'papercraft/kit/music/energetic.mp3'
        low = S.mix(self.job/'voice.wav', music, [(i*.4, 'pop', -9, 0) for i in range(14)], 6, None, self.tmp/'a.wav')
        high = S.mix(self.job/'voice.wav', music, [(i*.4, 'pop', 3, 0) for i in range(14)], 6, None, self.tmp/'b.wav')
        self.assertAlmostEqual(high['fxVsVoiceMedian']-low['fxVsVoiceMedian'], 12, delta=1.5)
        with self.assertRaises(SystemExit): S.mix(self.job/'voice.wav', music, [(1, 'khong-co', 0, 0)], 6, None, self.tmp/'c.wav')


if __name__ == '__main__': main()
