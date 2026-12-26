"""Bộ kiểu của phim và bước so với các phim gần nhất (9.10)."""
import sys
from pathlib import Path
from unittest import TestCase, main
KIT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(KIT/'scripts'))
import film


class Kieu(TestCase):
    def test_every_new_film_differs_from_the_last_ten(self):
        H = []
        for i in range(14):
            k = film.pick_kieu('ở nhà soi gương', H, seed=i*37); self.assertGreaterEqual(film.kieu_khac(k, film.KIEU_CU), film.KHAC)
            for h in H[-film.GAN:]: self.assertGreaterEqual(film.kieu_khac(k, h['kieu']), film.KHAC, (i, h['job']))
            H.append({'job': f'p{i}', 'product': 'x', 'kieu': k})

    def test_script_about_riding_keeps_its_layout(self):
        self.assertEqual(film.pick_kieu('sáng chạy xe đi làm', [])['khung'], 'chay-xe')
        self.assertEqual(film.pick_kieu('ở nhà', [], khung='hanh-trinh')['khung'], 'hanh-trinh')

    def test_style_names_match_the_drawing_library(self):
        s = (KIT/'film/lib/style.js').read_text('utf-8')
        for k in ('chu', 'phude', 'chuyen', 'mau'):
            for v in film.KIEU[k]: self.assertTrue(v in ('vien', 'den') or f' {v}' in s, (k, v))


class Giong(TestCase):
    def test_face_layout(self):
        a = [[340, 740, .9]]*24; b = [[700, 1100, .45]]*12+[None]*12
        self.assertEqual(film.giong_mat(a, a), 1); self.assertLess(film.giong_mat(a, b), film.MAT)

    def test_copy_is_blocked_and_a_different_film_passes(self):
        import base64, numpy as np
        r = np.random.default_rng(3); im = lambda: base64.b64encode(np.kron(r.integers(0, 255, (8, 6, 3)), np.ones((8, 6, 1))).astype('u1').tobytes()).decode()
        old = {'job': 'cu', 'mat': [[340, 740, .9]]*24, 'anh': [im(), im()], 'kieu': film.KIEU_CU}
        new = {'job': 'moi', 'mat': [None]*18+[[540, 830, 1.5]]*6, 'anh': [im(), im()], 'kieu': {k: v[1] for k, v in film.KIEU.items()}}
        self.assertEqual(len(film.trung(film.so_van({**old, 'job': 'y'}, [old]))[0][1]), 4)
        self.assertEqual(film.trung(film.so_van(new, [old])), [])


if __name__ == '__main__': main()
