"""Science product video runner. Project-local files, deterministic frames, no HTTP server."""
import argparse,base64,hashlib,json,math,shutil,subprocess as sp,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from sequence import library,compile_plan
from choreography import script,review
from contextlib import contextmanager
from poster import compose, settings
from frames import ordered_frames, worker_count
from PIL import Image,ImageDraw

HERE=Path(__file__).resolve().parents[1]
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def put(p,x):p.write_text(json.dumps(x,indent=2,ensure_ascii=False),encoding='utf-8')
def audio_seconds(p):
    return float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def sheet(paths,target,columns=5):
    cols=min(columns,len(paths));im=Image.new('RGB',(cols*225,math.ceil(len(paths)/cols)*424),'#112635')
    for i,(file,title) in enumerate(paths):
        x=i%cols*225;y=i//cols*424
        with Image.open(file) as src:im.paste(src.resize((225,400)),(x,y))
        ImageDraw.Draw(im).text((x+5,y+402),title,fill='white',font_size=15)
    im.save(target,quality=92)
def shared(root):
    """Studio helpers of the workspace: cover types and the shared delivery step."""
    if str(root.resolve()) not in sys.path:sys.path.insert(0,str(root.resolve()))
    from core import covers,workspace
    return covers,workspace
def new(a):
    covers,_=shared(a.root);poster=covers.request(a.cover,a.cover_title,a.cover_sub)
    if not all([a.voice,a.timeline,a.product]):raise ValueError('Supply --voice --timeline --product')
    timeline=read(a.timeline);words=timeline['words'];length=timeline['duration']
    if not words or any(not (w['w'].strip() and 0<=w['s']<=w['e']<=length+.15) for w in words) or any(a['s']>b['s'] for a,b in zip(words,words[1:])):raise ValueError('Invalid word timeline')
    if abs(length-audio_seconds(a.voice))>.12:raise ValueError('Voice duration mismatch')
    with Image.open(a.product) as im:
        if im.format!='PNG' or 'A' not in im.getbands() or im.getchannel('A').getextrema()[0]>32:raise ValueError('Use a cutout RGBA PNG')
    if a.voice.suffix.lower() not in ('.mp3','.wav','.m4a','.flac'):raise ValueError('Unsupported audio')
    if a.project.exists() and any(a.project.iterdir()):raise FileExistsError('Choose a fresh project')
    a.project.mkdir(parents=True,exist_ok=True)
    files={'voice'+a.voice.suffix.lower():a.voice,'product.png':a.product,'timeline.json':a.timeline}
    for key,f in files.items():shutil.copyfile(f,a.project/key)
    put(a.project/'sources.json',{k:digest(f) for k,f in files.items()})
    shutil.copyfile(HERE/'templates/episode.js',a.project/'story.js')
    plan=script(words,length,library()["mai"],0)
    if poster:plan['poster']={**plan.get('poster',{}),**poster}
    put(a.project/'plan.json',plan)
    print('V8 voice plan created. Check captions, direction and evidence before final render.')
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('op',choices=['new','direct','stills','inspect','render','qa'])
    ap.add_argument('project',type=Path)
    for k in ['voice','timeline','product']:ap.add_argument('--'+k,type=Path)
    ap.add_argument('--root',type=Path,default=Path.cwd());ap.add_argument('--width',type=int)
    ap.add_argument('--at');ap.add_argument('--out',default='v1')
    ap.add_argument('--window',help='Pilot interval START,END in original seconds, exclusive end')
    ap.add_argument('--clean',action='store_true',help='Hide on-screen labels in review copies')
    ap.add_argument('--workers',type=int,choices=range(5),default=0,help='Parallel frame lanes, 0 for auto, 1 for serial')
    for k in ('cover','cover-title','cover-sub'):ap.add_argument('--'+k,help={'cover':'Mặc định auto theo nội dung phim','cover-title':'Tiêu đề bìa DẪN|NHẤN','cover-sub':'Tên sản phẩm trên bìa'}[k])
    ap.add_argument('--no-publish',action='store_true',help='Không đưa bản render vào output')
    a=ap.parse_args();a.project=shared(a.root)[1].home('science',a.project)
    if a.window and a.op!='render':ap.error('--window requires render')
    if a.clean and not (a.op=='stills' or a.window):ap.error('Use clean only for stills or pilots')
    if a.op=='new':return new(a)
    if Path(a.out).name!=a.out or a.out in ('.','..'):ap.error('Use a simple version name')
    d=a.project;out=d/a.out;out.mkdir(exist_ok=True)
    kit=a.root/'papercraft/kit';manifest=read(d/'sources.json')
    for key,h in manifest.items():
        if Path(key).name!=key:raise ValueError('Local inputs only')
        if digest(d/key)!=h:raise ValueError('Input changed since prep: '+key)
    voice=d/next(k for k in manifest if k.startswith('voice.'))
    timeline=read(d/'timeline.json');words=timeline['words'];plan=read(d/'plan.json')
    fps=30;frames=math.ceil((audio_seconds(voice)+plan.get('tail',.40))*fps)
    if plan.get('version') not in (1,2,3,4,5,6,7,8):raise ValueError('Expected Science plan v1–v8')
    motion=None
    if plan['version']>=8 and a.op!='direct':
        from motion_runtime import resolve
        motion=resolve(a.root)
    lo,hi=0,frames
    if a.window:
        left,right=map(float,a.window.split(','))
        if not 0<=left<right<=frames/fps:ap.error('Invalid pilot interval')
        lo,hi=[math.ceil(round(t*fps,8)) for t in (left,right)]
        if lo>=hi:ap.error('Pilot contains no frames')
    keyfile=out/'render.json'
    if a.op=='qa' and (out/'da-giao.json').exists():return print('Đã soát lúc render. Video đã giao ở',read(out/'da-giao.json')['video'])
    def state():
        paths=[*d.glob('*.js'),d/'plan.json',d/'sources.json',*(d/k for k in manifest)]
        paths.extend(d/v['photo'] for v in plan['scenes'] if v.get('photo'))
        hashes={'project/'+p.name:digest(p) for p in paths if p.parent==d}
        hashes.update({p.relative_to(HERE).as_posix():digest(p) for pat in ('assets/*.js','scripts/*.py') for p in HERE.glob(pat)})
        if plan['version']>=5:hashes['assets/cast.json']=digest(HERE/'assets/cast.json')
        track=plan.get('music',{}).get('track')
        common=[kit/'fonts/BVPSub.ttf',kit/'fonts/Baloo2-ExtraBold.ttf']
        if motion:common.append(motion)
        if settings(plan):common.append(kit.parent/'scripts/cover.py')
        if track in ('energetic','melodic'):common.extend([kit/'music'/(track+'.mp3'),kit.parent/'scripts/music.py'])
        hashes.update({'runtime/'+p.name:digest(p) for p in common})
        return hashes
    locked=keyfile.exists()
    if locked and a.op not in ('qa',):raise FileExistsError('Sealed render. Use a fresh --out for edits; use a new render to change the audio.')
    if locked:
        snap=read(keyfile)
        if snap.get('trace') and snap['trace']!=digest(out/'trace.json'):raise ValueError('Modified trace')
        if snap.get('window'):raise ValueError('Pilot only. Use the matching proof script and inspect decoded frames.')
        if snap.get('cover')!=digest(out/'anh-bia.jpg') or snap['hashes']!=state() or snap['movie']!=digest(out/'science.mp4') or snap['shots']!=digest(out/'shots.json'):raise ValueError('Stale source, schedule or movie. Original shot list preserved.')
    if a.op=='qa' and not locked:raise ValueError('No completed render to verify')
    if not locked and (out/'picture.mp4').exists():raise FileExistsError('Incomplete output. Use a fresh --out.')
    shots=compile_plan(plan,words,frames/fps,a.op in ('render','qa'))
    if a.op=='render':
        if (d/'story.js').read_text(encoding='utf-8-sig').strip()==(HERE/'assets/starter.js').read_text(encoding='utf-8-sig').strip():
            raise ValueError('Replace the layout draft with original shots.')
        before=state()
    if not locked:put(out/'shots.json',shots)
    if not locked and plan['version']>=6:
        report=review(shots)
        put(out/'direction.json',report)
        if report["warnings"]:print("Review:",", ".join(report["warnings"]))
    if a.op=='direct':
        for shot in shots:print(shot['start'],shot['view'],shot.get('camera',shot.get('stage','')),shot.get('mood',''),shot['basis'],shot['speech'])
        return
    plan['_kit']=str(kit.resolve())
    for i,kind,*opt in plan.get('cues',[]):
        if len(opt)>2 or (opt and words[i]['s']+opt[0]<0):raise ValueError('Invalid cue time')
        if not 0<=i<len(words) or kind not in ('tap','pop','swoop','chime','tick','spray','stroke','rub','water','pour','wipe','swish','thump','snap','spark','click','coin','fizz','drip','alarm','pressure','splash','step','reverse','cloth','lens','scan','ping'):raise ValueError('Invalid sound cue')
    if not 30<=plan.get('music',{}).get('bpm',104)<=300 or plan.get('tail',.4)<0:raise ValueError('Invalid tempo or tail')
    if a.op=='qa':from sound import qa
    if a.op=='qa':
        qa(out,frames)
        if plan.get('proof'):
            from verify_surface import verify
            verify(out,plan['proof'])
        return

    w=a.width or (540 if a.op in ('stills','inspect') else 1080)
    if w<18 or w%18:ap.error('Width must be a multiple of 18')
    files={'/title.ttf':kit/'fonts/Baloo2-ExtraBold.ttf'}
    for p in (HERE/'assets').glob('*.js'):files['/'+p.name]=p
    for p in d.glob('*.js'):
        if '/'+p.name in files:raise ValueError('Reserved module: '+p.name)
        files['/'+p.name]=p
    if motion:
        if '/gsap.min.js' in files and digest(files['/gsap.min.js'])!=digest(motion):
            raise ValueError('Conflicting GSAP in project')
        files['/gsap.min.js']=motion
    files.update({'/font.ttf':kit/'fonts/BVPSub.ttf','/product.png':d/'product.png'})
    for shot in plan.get('shots',[]):
        name=shot.get('photo')
        if not name:continue
        if not name.isascii() or not all(c.isalnum() or c in '-_.' for c in name) or Path(name).suffix.lower() not in ('.png','.jpg','.webp','.jpeg'):raise ValueError('Use local ASCII photo filename')
        if not (d/name).is_file():raise FileNotFoundError(name)
        files['/photos/'+name]=d/name
    origin='http://science.invalid'
    def serve(route):
        url=route.request.url
        if url==origin+'/':return route.fulfill(content_type='text/html',body='<meta charset=utf-8><body></body>')
        k=url.removeprefix(origin)
        if k not in files:return route.abort()
        route.fulfill(path=files[k],content_type='text/javascript' if k.endswith('.js') else ('font/ttf' if k.endswith('.ttf') else 'image/jpeg' if k.endswith(('.jpg','.jpeg')) else 'image/webp' if k.endswith('.webp') else 'image/png'))
    @contextmanager
    def open_page():
      with sync_playwright() as pw:
        path=Path('C:/Program Files/Google/Chrome/Application/chrome.exe')
        browser=pw.chromium.launch(headless=True,args=['--force-high-performance-gpu','--enable-gpu','--disable-background-timer-throttling'],**({'executable_path':str(path)} if path.exists() else {}))
        page=browser.new_page(service_workers='block')
        page.on('console',lambda m:print(m.text[:850]) if m.type=='error' else None)
        page.route('**/*',serve);page.goto(origin+'/')
        try:
            page.evaluate("async opt=>(await import('/stage.js')).init(opt)",dict(width=w,plan=plan,words=words))
            yield page
        finally:
            browser.close()
    def draw(page,index):
        data,events=page.evaluate('([t,h])=>[window.shot(t,.957,false,h),window.trace]',[index/fps,a.clean])
        return base64.b64decode(data),events
    with open_page() as page:
        print(f'Science • {w} × {w*16//9} • {len(shots)} scenes',flush=True)
        if plan['version']>=8:
            report=page.evaluate('window.motionReview || null')
            if report:
                put(out/'motion.json',report)
                if report['omitted']:print('Skipped motion cues:',report['omitted'])
        trace={}
        def frame(t,cover=False):
            data,events=page.evaluate('([t,c,h])=>[window.shot(t,c?.986:.957,c,h),window.trace]',[t,cover,a.clean])
            if events and not cover:trace[round(t*fps)]=events
            return base64.b64decode(data)
        def poster(name):
            # Reuse the same clean frame at both preview and final resolution.
            compose(out/name,frame(plan['cover'],True),plan,d/'product.png',a.root)
        if a.op=='inspect':
            snaps=[]
            for j,s in enumerate(plan.get('shots',[])):
                for k,u in enumerate((.12,.5,.88)):
                    t=s['start']+u*(s['end']-s['start'])
                    f=out/f'shot-{j:02}-{k}.jpg'
                    f.write_bytes(base64.b64decode(page.evaluate('a=>window.inspectPose(...a)',[(s['start']+s['end'])/2,t])))
                    snaps.append((f,f'{j+1}  {t:.2f}s'))
                if len(snaps)==12 or j+1==len(plan['shots']):
                    sheet(snaps,out/f'pose-{j//4:02}.jpg',3);snaps=[]
        elif a.op=='stills':
            times=list(map(float,a.at.split(','))) if a.at else plan['review']
            snaps=[]
            for t in times:
                f=out/f'at-{t:.2f}.jpg';f.write_bytes(frame(t));snaps.append((f,f'{t:.2f} s'))
            sheet(snaps,out/'review.jpg')
            poster('cover-test.jpg')
        else:
            video=out/'picture.mp4'
            if video.exists():raise FileExistsError('Choose a new --out')
            poster('anh-bia.jpg')
            start=time.monotonic()
            proc=sp.Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-preset','fast','-threads','5','-crf','16','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',video],stdin=sp.PIPE)
            try:
                workers=worker_count(a.workers,w,hi-lo)
                print(f'{workers} render workers',flush=True)
                with ordered_frames(open_page,draw,page,lo,hi,workers) as stream:
                    for i,(data,events) in stream:
                        proc.stdin.write(data)
                        if events: trace[i]=events
                        if (i-lo)%90==0:print(f'{i}/{frames}   {time.monotonic()-start:.1f}s',flush=True)
            finally:
                proc.stdin.close()
                if proc.wait():raise RuntimeError('Picture encoding failed')
    if a.op=='render':
        from sound import finish,qa
        put(out/'trace.json',trace)
        if not a.window and plan.get('material')=='lip' and (d/'story.js').read_bytes()==(HERE/'templates/episode.js').read_bytes():
            from beauty import check_contacts
            put(out/'contacts.json',check_contacts(shots,trace))
        if a.window:
            # Preserve sidechain, crossfades and music phase by mixing on the master clock.
            from tempfile import TemporaryDirectory
            from sound import run
            with TemporaryDirectory(dir=out) as tmp:
                bed=Path(tmp)
                run(['-f','lavfi','-i','color=s=90x160:r=30','-frames:v',str(frames),'-c:v','libx264','-preset','ultrafast',bed/'picture.mp4'])
                finish(bed,voice,plan,words,frames)
                run(['-i',video,'-ss',str(lo/fps),'-t',str((hi-lo)/fps),'-i',bed/'science.mp4','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out/'science.mp4'])
        else:finish(out,voice,plan,words,frames)
        if before!=state():raise ValueError('Source changed during render')
        put(keyfile,dict(version=plan['version'],workers=workers,hashes=before,cover=digest(out/'anh-bia.jpg'),movie=digest(out/'science.mp4'),shots=digest(out/'shots.json'),width=w,frames=hi-lo,window=a.window,proof=plan.get('proof'),first=lo,clean=a.clean,trace=digest(out/'trace.json'),cues=plan.get('cues',[])))
        if not a.window:qa(out,frames)
        if plan.get('proof'):
            from verify_surface import verify
            cfg=plan['proof']
            if lo<=cfg['start'] and hi>cfg['last']:
                verify(out,cfg)
            else:print('Window excludes part of the action. Surface proof not evaluated.')
        if w==1080 and not a.window and not a.no_publish:shared(a.root)[1].deliver('science',d.name,out)
if __name__=='__main__':main()
