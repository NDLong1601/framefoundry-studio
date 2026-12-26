"""V9 film route: words, sound levels, and the checks that must refuse a bad film."""
import importlib.util, json, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
from types import SimpleNamespace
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

    def audit(self, *swaps):
        p = self.job/'story.js'; s = (KIT/'film/starter/story.js').read_text('utf-8')
        for a, b in swaps:
            self.assertIn(a, s); s = s.replace(a, b, 1)
        p.write_text(s, 'utf-8'); return film.audit(self.job)

    def test_voice_only_scene_follows_heard_action(self):
        src,job=self.tmp/'nguon',self.tmp/'khong-kich-ban'
        timeline=src/'rot.json'
        timeline.write_text(json.dumps(dict(duration=6,words=heard('Mình rót nước vào cốc rồi cất lên kệ.'))),'utf-8')
        subprocess.run([sys.executable,str(KIT/'scripts/film.py'),'new',str(job),
                        '--voice',str(src/'voice.wav'),'--product',str(src/'anh.png'),
                        '--timeline',str(timeline)],check=True,capture_output=True)
        self.assertEqual(film.film(job)['layout'],'rot-nuoc')
        self.assertIn('rót nước',(job/'canh.md').read_text('utf-8'))
        self.assertEqual((job/'voice.wav').read_bytes(),(src/'voice.wav').read_bytes())
        from pipeline.transcribe import find_voice
        (job/'mix.wav').touch()
        (job/'giong-v102.wav').touch()
        self.assertEqual(find_voice(job),job/'voice.wav')

    def story(self, *swaps):   # khung khởi đầu luôn trùng chính nó, các lỗi khác mới là thứ đang thử
        return ' | '.join(m for m in self.audit(*swaps)['fail'] if 'trùng với' not in m and 'Còn giống phim' not in m)

    def test_checks(self):
        ok = ('export const DRAFT=true\n', '')
        self.assertIn('DRAFT', self.story())
        self.assertEqual(self.story(ok), '')
        first = json.loads((self.job/'film.json').read_text('utf-8'))['look']
        subprocess.run([sys.executable, str(KIT/'scripts/film.py'), 'cast', str(self.job), '--look', 'nu-dao-pho'], check=True, capture_output=True)
        self.assertNotEqual(first, 'nu-dao-pho'); self.assertEqual(self.story(ok), '')
        cart = 'gio(q,t,CTA+.14)'
        self.assertIn('với quá tầm', self.story(ok, ('[84,950,120]', '[-700,200,120]')))
        self.assertIn('giỏ hàng', self.story(ok, (cart, cart+';globalThis.__cart?.push({t,x:112,tip:1500})')))
        self.assertIn('ra ngoài khung', self.story(ok, (cart, cart+";txt(q,'Nhãn dài quá khung hình',1000,700,60,white,900)")))
        self.assertIn('khác', self.story(ok, ('function far(q,t){', "function far(q,t){far0(q,t);circle(q,540,300,200*Math.random(),'#fff')}\nfunction far0(q,t){")))
        self.assertIn('Mốc K phải tăng dần', self.story(ok, ('[HIT+.36,[318', '[HIT+.05,[318')))
        self.assertIn('nhảy', self.story(ok, ('if(t<TH0){const c=vat(t);R=', 'if(t<TH0){const c=vat(t);R=t<.5?[900,900,205]:')))
        still = self.audit(ok, ('K(t,...n(0,TH0,nL,tl))', '[134,900,190]'), ('=[...transform(c[0],c[1],c[3],c[2],-150,60),205];Ra', '=[560,900,205];Ra'))
        self.assertTrue(any('đứng yên' in m for m in still['note']), still)
        self.assertTrue(any('canh.md' in m for m in still['note']))
        self.assertIn('Không có trong lời đọc', self.broken(ok))

    def broken(self, ok):
        try: return self.story(ok, ('const T0=1120', "const SAI=at('giỏ hàng'),T0=1120"))
        except SystemExit as e: return str(e)

    def test_copied_film_is_refused(self):
        self.assertIn('trùng với starter', ' '.join(self.audit(('export const DRAFT=true\n', ''))['fail']))

    def test_voice_and_mix_follow_one_recording(self):
        job=self.tmp/'voice-lock'
        job.mkdir()
        for name in ('sources.json','voice.wav','film.json'):
            shutil.copy2(self.job/name,job/name)
        f=film.film(job)
        voice=film.file_sha256(job/'voice.wav')
        self.assertEqual(voice,json.loads((job/'sources.json').read_text('utf8'))['voice']['localSha256'])
        (job/'cues.py').write_text("BUOC=False\nC=[(.5,'pop',-12,0)]\nHERO=None")
        args=SimpleNamespace(job=job,music='none')
        report=film.mix(args)
        self.assertEqual(report['voiceSha256'],voice)
        film.verify_mix(job,f)
        with self.assertRaisesRegex(SystemExit,'film.py mix'):
            film.verify_mix(job,{**f,'frames':f['frames']+1})
        (job/'mix.wav').write_bytes(b'old mix')
        with self.assertRaisesRegex(SystemExit,'film.py mix'):film.verify_mix(job,f)
        (job/'film.json').write_text(json.dumps({**f,'frames':75}))
        with self.assertRaisesRegex(SystemExit,'ngắn hơn voice'):film.mix(args)
        (job/'other.wav').write_bytes(b'other recording')
        (job/'film.json').write_text(json.dumps({**f,'voice':'other.wav'}))
        self.assertIn('khác bản thu',film.audit(job)['fail'][0])
        with self.assertRaisesRegex(SystemExit,'khác bản thu'):film.mix(args)
        with self.assertRaisesRegex(SystemExit,'khác bản thu'):film.verify_mix(job,film.film(job))

    def test_voice_conversion_and_legacy_sources(self):
        src=self.tmp/'nguon';job=self.tmp/'voice-flac';original=src/'take.flac'
        film.run('ffmpeg','-v','error','-i',src/'voice.wav',original)
        film.out(sys.executable,KIT/'scripts/film.py','new',job,'--voice',original,'--music','none',
                 '--product',src/'anh.png','--timeline',src/'t.json','--script',src/'loi.txt')
        f=film.film(job);manifest=job/'sources.json'
        sources=json.loads(manifest.read_text('utf8'))
        self.assertEqual(sources['voice']['sha256'],film.file_sha256(original))
        original.unlink()
        self.assertEqual(film.voice_sha256(job,f),film.file_sha256(job/'voice.wav'))
        (job/'voice.wav').write_bytes(b'wrong take')
        with self.assertRaisesRegex(SystemExit,'khác bản thu'):film.voice_sha256(job,f)
        old={**f,'kit':[10,1]}
        sources['voice'].pop('localSha256')
        manifest.write_text(json.dumps(sources))
        (job/'mix.json').write_text('{}')
        film.verify_mix(job,old)  # Nguồn FLAC cũ chưa có mã băm WAV cục bộ.
        sources['voice']['path']='take.wav'
        manifest.write_text(json.dumps(sources))
        with self.assertRaisesRegex(SystemExit,'khác bản thu'):film.voice_sha256(job,old)
        manifest.unlink()
        film.verify_mix(job,old)
        with self.assertRaisesRegex(SystemExit,'sources.json'):film.voice_sha256(job,f)

    def test_every_picture_file_runs(self):   # mỗi hàm trong act.js và do.js chạy được với bộ nét hiện tại
        extra = '''
import * as A from './act.js'
import * as O from './do.js'
export const run=q=>{const b=(x,y,R,i)=>{};A.puff(q,1,1,.2);A.hits(q,1,1,.1);A.stars(q,1,1,.2);A.hearts(q,1,1,.2);A.twinkle(q,1,1,9,9,1);A.flash(q,1,1,.2);A.bits(q,1,1,.2,i=>A.petal(q,i));A.drift(q,1,.5,2,1,1,i=>0);A.tag(q,1,{a:.5,b:2,x:500,text:'1'});A.stamp(q,1,{a:.5,b:2,x:500,y:500,text:'1'});A.big(q,'1',1,1,1);A.floaters(q,1,(x,y,R)=>A.bub(q,x,y,R));A.finder(q,1,.5,.9);A.heroBack(q,1.2,{HIT:1,X:500,off:3});A.drop3(q,1.1,1,500,900,()=>0)
 for(const e of ['joy','shut','cry','dot','wide'])O.eyes(q,1,1,9,9,e);O.mouthy(q,1,1,9,'sad',.5);O.chi(q,1,1,1,9,9,'#fff');O.tick(q,1,1,1,.3);O.rays(q,1,1,1,'#fff','#000');O.vien(q,1,1,1,'a');O.kinh(q,1,1,99,1,R=>0);O.can(1,1,9);O.bang(q,1,1,1,1,{},()=>0);O.luuy(q,1,1,2,1,1.2,1.4,3);O.dem(q,1,1,1,60,1);O.canh(q,1,1,1,{lop:[0,1],t:1});O.suong(q,1,1,99,99,30,1,1);return Object.keys(A).length+Object.keys(O).length}
'''
        (self.job/'story.js').write_text((KIT/'film/starter/story.js').read_text('utf-8')+extra, 'utf-8')
        with film.Page(self.job) as pg: self.assertGreater(pg.evaluate('lib.run(q)'), 40)

    def test_still_film_is_refused(self):
        def clip(src, name):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', src, '-pix_fmt', 'yuv420p', str(self.tmp/name)], check=True); return film.movement(self.tmp/name)
        still = clip('color=c=red:s=216x384:d=6:r=30', 'dung.mp4'); self.assertEqual(still['stillPercent'], 100); self.assertEqual(len(film.verdict(still)), 3)
        moving = clip('testsrc2=s=216x384:d=6:r=30,hue=H=t*9', 'dong.mp4'); self.assertEqual(moving['stillPercent'], 0)
        self.assertEqual(film.verdict(dict(first5s=31.5, whole=37.6, stillPercent=0, stillAt=[])), [])

    def test_cover(self):
        f = json.loads((self.job/'film.json').read_text('utf-8')); before = film.digest(self.job)
        f['cover'] = dict(title='CỔ TAY TRỐNG TRƠN\nĐEO GÌ CHO HỢP', sub='Đồng hồ', theme='1/6'); (self.job/'film.json').write_text(json.dumps(f, ensure_ascii=False, indent=1), 'utf-8')
        self.assertEqual(film.digest(self.job), before)
        plan, note = film.cover_plan(self.job, f); self.assertEqual((plan['theme'], note), ('1-6', []))
        keys = [*film.COVERS, 'sale-11.11']; pictures = set()
        for p, r, b in film.make_covers(self.job, [{**plan, 'theme': k} for k in keys]):
            self.assertEqual(Image.open(__import__('io').BytesIO(b)).size, (1080, 1920)); self.assertLess(r['titleBottom'], 760); self.assertGreater(r['titleSize'], 120); pictures.add(b)
        self.assertEqual(len(pictures), len(keys))
        for day in ('2027-01-27','2026-12-24','2027-07-10','2026-11-11'):
            f['cover'].update(theme='auto', date=day)
            plan, note = film.cover_plan(self.job,f)
            self.assertEqual((plan['theme'],plan['badge'],note),('noi-dung','',[]))
        with self.assertRaises(SystemExit): film.cover_plan(self.job, f, 'khong-co')
        self.assertTrue(film.cover_plan(self.job, {**f, 'cover': {}})[1])

    def test_cover_uses_the_script(self):
        f = film.film(self.job)
        d = self.tmp/'cover-demo'; d.mkdir(exist_ok=True)
        (d/'script.txt').write_text('Nhìn chiếc vỉ này. Dấu chân mèo ở đâu nữa? Cùng xem nhé.', 'utf-8')
        plan, _ = film.cover_plan(d, {**f,'cover':{}})
        self.assertEqual((plan['theme'],plan['title'],plan['badge']), ('noi-dung','Dấu chân mèo ở đâu nữa?',''))
        p, _ = film.cover_plan(d, {**f,'cover':{'title':'DẤU CHÂN MÈO|Ở ĐÂU NỮA?','badge':'VỈ HỒNG'}})
        self.assertEqual((p['title'],p['badge']),('DẤU CHÂN MÈO\nỞ ĐÂU NỮA?','VỈ HỒNG'))

    def test_covers_of_one_product_differ(self):
        f = film.film(self.job); jobs = [Path('/x')/f'kem-thu-0{i}' for i in range(1, 5)]
        for title in ('A|B?', 'A|B'):
            plans = [film.cover_plan(j, {**f, 'cover': {'title': title, 'theme': 'noel'}})[0] for j in jobs]
            for key, least in (('pose', 4), ('scene', 4), ('side', 2)): self.assertEqual(len({p[key] for p in plans}), least, key)
        with self.assertRaises(SystemExit): film.cover_plan(self.job, {**f, 'cover': {'title': 'A|B', 'pose': 'khong-co'}})
        poses = sorted({p for group in film.POSES.values() for p in group}-{'om'});  # hàng dẹt, cao thì 'om' đổi thành 'khoe'
        base = film.cover_plan(self.job, f)[0]
        self.assertEqual(len({b for _, _, b in film.make_covers(self.job, [{**base, 'pose': p} for p in poses])}), len(poses))

    def test_music_turns_with_the_film(self):
        self.assertNotEqual(film.pick_song(Path('/x/kem-thu-01')), film.pick_song(Path('/x/kem-thu-02')))
        for name in film.ready() + film.NHAC_THEM: self.assertTrue((film.ROOT/film.song(name)).exists(), name)
        with self.assertRaises(SystemExit): film.song('khong-co')
        self.assertEqual(film.song('1'), film.song(film.NHAC[0]))
        self.assertEqual(len({film.pick_song(Path(f'/x/kem-thu-0{i}')) for i in (1, 2, 3)}), len(film.ready()))

    def test_joined_close_ups_never_show_the_stage(self):
        with film.Page(self.job) as page:
            seen = page.evaluate('''async()=>{const m=await import('./motion.js'),out=[];
             for(const gap of [.1,1])for(let t=2.7,n=0;;t+=1/30){let hall=0;const M=[[1,3,[540,960],[540,960],()=>{},'#fff'],[3+gap,5,[540,960],[540,960],()=>{},'#fff']];
              m.scenes(q,t,M,()=>{hall=1},()=>({}));out.push([gap,hall]);if(t>3+gap+.1)break}
             return [.1,1].map(g=>out.filter(o=>o[0]===g&&o[1]).length)}''')
        self.assertEqual(seen[0], 0); self.assertGreater(seen[1], 0)

    def test_effect_level_follows_voice(self):
        S = film.load(KIT/'film/lib/sound.py', 'sound_test'); S.SFX = film.ROOT/'assets/sfx'; music = film.ROOT/'papercraft/kit/music/energetic.mp3'
        low = S.mix(self.job/'voice.wav', music, [(i*.4, 'pop', -9, 0) for i in range(14)], 6, None, self.tmp/'a.wav')
        high = S.mix(self.job/'voice.wav', music, [(i*.4, 'pop', 3, 0) for i in range(14)], 6, None, self.tmp/'b.wav')
        self.assertAlmostEqual(high['fxVsVoiceMedian']-low['fxVsVoiceMedian'], 12, delta=1.5)
        with self.assertRaises(SystemExit): S.mix(self.job/'voice.wav', music, [(1, 'khong-co', 0, 0)], 6, None, self.tmp/'c.wav')


    def test_calm_mix_stays_under_the_voice(self):
        S = film.load(KIT/'film/lib/sound.py', 'sound_calm'); S.SFX = film.ROOT/'assets/sfx'; music = film.ROOT/'papercraft/kit/music/energetic.mp3'
        cues = [(i*.07, 'pop', 0, 0) for i in range(80)] + [(3, 'sub', 8, 0)]
        loud, calm = (S.mix(self.job/'voice.wav', music, cues, 6, 3, self.tmp/f'{c}.wav', c) for c in (False, True))
        self.assertEqual(calm['written'], 81); self.assertLess(calm['cues'], 50); self.assertLess(calm['fxVsVoiceP90'], loud['fxVsVoiceP90']-3)
        self.assertIn((3, 'sub', 8, 0), S.thin(cues, 3))
        ok = dict(fxVsVoiceP90=-9.5, fxVsVoiceMedian=-13, heroVsVoice=2)
        self.assertEqual(film.out_of_range(ok), []); self.assertEqual(len(film.out_of_range({**ok, 'fxVsVoiceP90': -2, 'heroVsVoice': 7.7})), 2)

    def test_cover_badge_is_chosen(self):
        f = film.film(self.job); base = film.cover_plan(self.job, {**f, 'cover': {'title': 'A|B', 'theme': 'noel', 'pose': 'cam'}})[0]
        plain, gift = (b for _, _, b in film.make_covers(self.job, [base, {**base, 'badge': 'QUÀ|NOEL'}]))
        self.assertNotEqual(plain, gift)

    def test_short_music_joins_without_a_hole(self):
        S = film.load(KIT/'film/lib/sound.py', 'sound_loop')
        for name in ('melodic', 'energetic'):
            x = S.dec(film.ROOT/f'papercraft/kit/music/{name}.mp3', 2); n = 40*S.R; y = S.loop(x, n); self.assertEqual(len(y), n)
            level = lambda v: np.array([20*np.log10(np.sqrt((v[i:i+S.R//2]**2).mean())+1e-6) for i in range(S.R, n-S.R, S.R//4)])
            plain = level(np.vstack([x]*3)[:n]); joined = level(y)
            self.assertLess(plain.min(), np.median(plain)-10, name); self.assertGreater(joined.min(), np.median(joined)-5, name)
        self.assertEqual(len(S.loop(x, S.R)), S.R)

    def test_badge_never_touches_person_hat_or_product(self):
        base = film.cover_plan(self.job, {**film.film(self.job), 'cover': {'title': 'ĐỘI MŨ XONG TÓC XẸP?|CHẢI LẠI LÀ PHỒNG', 'sub': 'Hàng thử', 'theme': 'noel'}})[0]
        for pose in ('cam', 'suy', 'nho', 'khen'):
            (_, r, with_), (_, _, without) = film.make_covers(self.job, [{**base, 'pose': pose, 'thu': [], 'badge': b} for b in (None, '')])
            if not r['badge']: continue
            x, y, k = r['badge']; a, b = (np.asarray(Image.open(__import__('io').BytesIO(v)).convert('RGB')).astype(int) for v in (with_, without))
            ys, xs = np.nonzero(np.abs(a-b).max(2) > 60); self.assertLess(np.hypot(xs-x, ys-y).max(), 150*k)
            self.assertGreaterEqual(k, .8); self.assertGreater(y-106*k, r['titleBottom'])
        self.assertTrue(film.cover_plan(self.job, film.film(self.job))[0]['thu'])

    def test_cover_poses_are_shared_out(self):
        d = self.tmp/'chia'; d.mkdir(exist_ok=True); f = film.film(self.job); used = []
        for i in range(21):
            j = d/f'hang{i//3}-0{i%3+1}'; p = film.cover_plan(j, {**f, 'cover': {'title': 'A|B', 'theme': 'noel'}})[0]['pose']; film.keep_pose(j, p); used.append(p)
        n = [used.count(p) for p in film.POSES['ke']]; self.assertLessEqual(max(n)-min(n), 1, n)
        self.assertTrue(all(len(set(used[i:i+3])) == 3 for i in range(0, 21, 3)))
        self.assertEqual(film.cover_plan(d/'hang2-02', {**f, 'cover': {'title': 'A|B', 'theme': 'noel'}})[0]['pose'], used[7])   # giao lại thì giữ dáng cũ

    def test_new_layout_checks(self):
        ok = ('export const DRAFT=true\n', ''); cart = 'gio(q,t,CTA+.14)'
        three = cart+";for(const [v,y] of [['CÁN NGẮN',400],['Cán ngắn xíu',600],['cái cán ngắn',800]])txt(q,v,540,y,60,white,900)"
        self.assertIn('ba chỗ', self.story(ok, (cart, three)))
        cut = self.audit(ok, ('function far(q,t){', "function far(q,t){far0(q,t);txt(q,'KÍNH KOONG',30,700,120,white,900)}\nfunction far0(q,t){"))
        self.assertTrue(any('mép khung' in m for m in cut['fail']), cut)

    def test_goods_never_cover_the_face(self):
        ok = ('export const DRAFT=true\n', ''); on = ("photo(q,'product',700,FL0-235-12*abs(sin(t*7)),470,.02*sin(t*5))", "photo(q,'product',o.x,o.y+30,900)")
        self.assertIn('che mặt', self.story(ok, on))
        behind = ('const A=actor(q,t,{...o,...l})', "photo(q,'product',o.x,o.y+30,900);const A=actor(q,t,{...o,...l})"); self.assertNotIn('che mặt', self.story(ok, behind))
        p = self.job/'film.json'; old = p.read_text('utf-8'); p.write_text(json.dumps({**json.loads(old), 'deo': True}), 'utf-8')
        try: self.assertNotIn('che mặt', self.story(ok, on))
        finally: p.write_text(old, 'utf-8')

    def test_text_is_measured_on_the_real_frame(self):
        ok = ('export const DRAFT=true\n', ''); cart = 'gio(q,t,CTA+.14)'
        self.assertIn('tương phản', self.story(ok, (cart, cart+";box(q,300,600,480,120,20,'#ffffff');txt(q,'chữ nhạt nhòa',540,660,60,'#dddddd',460)")))
        self.assertIn('hở một thoáng', self.story(ok, ("titles(q,t,[['TIÊU ĐỀ Ý ĐẦU',222,112,white,-.2],['VIỆC XẢY RA',222,120,'#fff06a',VO],", "titles(q,t,[['TIÊU ĐỀ Ý ĐẦU',222,112,white,-.2]],VO-.1);titles(q,t,[['VIỆC XẢY RA',222,120,'#fff06a',VO],")))
        sign = lambda after: self.audit(ok, ('function far(q,t){', "function far(q,t){far0(q,t);txt(q,'BIỂN TREO',540,700,60,'#ffffff',400);"+after+"}\nfunction far0(q,t){"))['note']
        self.assertTrue(any('bị che' in m and 'BIỂN TREO' in m for m in sign("box(q,300,600,480,200,20,'#223355')")))

    def test_text_measures(self):
        self.assertEqual(film.title_gaps([0, 1, 2, 5, 6, 40]), [(2/30, 2/30)])
        seen = [[i, 1, 2.0, 60] for i in range(3)]; self.assertEqual(film.dim_text({'a': seen, 'b': [[0, 1, 9, 60]]*3}, 3), [('a', 0, 2.0)])
        self.assertEqual(film.hidden_text({'a': [[i, .2, 9, 60] for i in range(3)], 'b': seen}), [('a', 0, .2)])

    def test_numbers_must_be_compared_with_the_shop_photo(self):
        self.assertEqual(film.numbers('Dao này kèm ba đầu, giá tám mươi bảy nghìn một miếng, có một cái thôi. Bản 24 lưỡi.'), ['kèm ba đầu', 'giá tám mươi bảy nghìn một miếng', 'Bản 24 lưỡi'])
        got = film.names('Cây lược XAB này nặng 120 gam nhẹ', heard('cây lược in ét này nặng một trăm gam nhẹ')); self.assertEqual([g[1] for g in got], ['XAB', '120'])
        p = self.job/'canh.md'; old = p.read_text('utf-8'); self.assertIn('- Số trên ảnh shop:', old); self.assertFalse(film.told(self.job))
        p.write_text(old.replace('- Số trên ảnh shop: ', '- Số trên ảnh shop: 24 đầu, 71K'), 'utf-8'); self.assertTrue(film.told(self.job)); p.write_text(old, 'utf-8')

    def test_titles_are_solid_from_the_first_frame(self):
        with film.Page(self.job) as page:
            self.assertEqual(page.evaluate("async()=>{const m=await import('./motion.js');return [0,1,2,20].map(i=>m.show(1+i/30,1,2)).concat(m.show(2,1,2),m.show(.99,1,2))}"), [1, 1, 1, 1, 0, 0])


if __name__ == '__main__': main()
