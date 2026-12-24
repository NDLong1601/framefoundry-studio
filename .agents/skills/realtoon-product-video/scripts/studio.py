"""Realtoon project runner. Project-local files, deterministic frames, no HTTP server."""
import argparse,base64,hashlib,json,math,shutil,subprocess as sp,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from director import direct
from intent import compile_plan,segment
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
    if a.project.exists() and any(a.project.iterdir()):raise FileExistsError('Choose a fresh project')
    a.project.mkdir(parents=True,exist_ok=True)
    files={'voice'+a.voice.suffix.lower():a.voice,'product.png':a.product,'timeline.json':a.timeline}
    for key,f in files.items():shutil.copyfile(f,a.project/key)
    put(a.project/'sources.json',{k:digest(f) for k,f in files.items()})
    shutil.copyfile(HERE/'assets/starter.js',a.project/'story.js')
    captions=segment(words)
    put(a.project/'plan.json',dict(version=3,cover=round(length*.44,3),tail=.42,review=[round(length*f,3) for f in (.04,.21,.4,.63,.94)],captions=captions,music=dict(track='energetic',db=-11),autoSound=True,cues=[],**({'poster':poster} if poster else {})))
    print('Blocking draft created. Customize story.js and edit plan.json before final render.')
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('op',choices=['new','direct','stills','inspect','render','mux','qa'])
    ap.add_argument('project',type=Path)
    for k in ['voice','timeline','product']:ap.add_argument('--'+k,type=Path)
    ap.add_argument('--root',type=Path,default=Path.cwd());ap.add_argument('--width',type=int)
    ap.add_argument('--at');ap.add_argument('--out',default='v1')
    for k in ('cover','cover-title','cover-sub'):ap.add_argument('--'+k,help={'cover':'Loại bìa: tet, noel, 8-3, sale-12.12, auto','cover-title':'Tiêu đề bìa DẪN|NHẤN','cover-sub':'Tên sản phẩm trên bìa'}[k])
    ap.add_argument('--no-publish',action='store_true',help='Không đưa bản render vào output')
    a=ap.parse_args();a.project=shared(a.root)[1].home('realtoon',a.project)
    if a.op=='new':return new(a)
    if Path(a.out).name!=a.out or a.out in ('.','..'):ap.error('Use a simple version name')
    d=a.project;out=d/a.out;out.mkdir(exist_ok=True)
    kit=a.root/'papercraft/kit';manifest=read(d/'sources.json')
    for key,h in manifest.items():
        if digest(d/key)!=h:raise ValueError('Input changed since prep: '+key)
    voice=d/next(k for k in manifest if k.startswith('voice.'))
    timeline=read(d/'timeline.json');words=timeline['words'];plan=read(d/'plan.json')
    fps=30;frames=math.ceil((audio_seconds(voice)+plan.get('tail',.40))*fps)
    v3=plan.get('version',1)>=3
    keyfile=out/'render.json'
    if a.op=='qa' and (out/'da-giao.json').exists():return print('Đã soát lúc render. Video đã giao ở',read(out/'da-giao.json')['video'])
    def state():
        paths=[*d.glob('*.js'),d/'plan.json',d/'sources.json',*(d/k for k in manifest)]
        paths.extend(d/v['photo'] for v in plan.get('direction',{}).values() if v.get('photo'))
        hashes={'project/'+p.name:digest(p) for p in paths if p.parent==d}
        hashes.update({p.relative_to(HERE).as_posix():digest(p) for pat in ('assets/*.js','scripts/*.py') for p in HERE.glob(pat)})
        track=plan.get('music',{}).get('track')
        common=[kit/'fonts/BVPSub.ttf',kit/'three/three.module.js',kit/'three/three.core.js']
        if track in ('energetic','melodic'):common.extend([kit/'music'/(track+'.mp3'),kit.parent/'scripts/music.py'])
        hashes.update({'runtime/'+p.name:digest(p) for p in common})
        return hashes
    locked=keyfile.exists()
    if locked and a.op not in ('qa',):raise FileExistsError('Sealed render. Use a fresh --out for edits; use a new render to change the audio.')
    if locked:
        snap=read(keyfile)
        if snap.get('cover')!=digest(out/'anh-bia.jpg') or snap['hashes']!=state() or snap['movie']!=digest(out/'realtoon.mp4') or snap['shots']!=digest(out/'shots.json'):raise ValueError('Stale source, schedule or movie. Original shot list preserved.')
    if v3:
        if not locked and a.op in ('mux','qa'):raise ValueError('V3 requires a matching render manifest. Use render.')
        compile_plan(plan,words)
        if a.op=='render' and any(s['kind']=='review' for s in plan['shots']):raise ValueError('Review denied numbers before rendering')
        if a.op=='render':
            if (d/'story.js').read_bytes()==(HERE/'assets/starter.js').read_bytes():raise ValueError('Blocking only. Stage the product demonstration in story.js first.')
            before=state()
    cap=plan['captions'];starts=[i for i,s in cap]
    if not starts or starts!=sorted(set(starts)) or starts[0]!=0 or starts[-1]>=len(words):raise ValueError('Check cue start indices')
    if a.op=='direct' or plan.get('version',1)>=2:
        if not v3:plan['shots']=direct(words,plan)
        if a.op not in ('mux','qa'):put(out/'shots.json',plan['shots'])
        if a.op=='direct':
            for shot in plan['shots']:print(shot['word'],shot['start'],shot['kind'],shot['trigger'])
            return
        if plan.get('autoSound'):
            auto=[[s['word'],s['sound']] for s in plan['shots'] if s.get('sound')]
            plan['cues']=sorted(auto+plan.get('cues',[]),key=lambda c:c[0])
    plan['_kit']=str(kit.resolve())
    for i,kind,*opt in plan.get('cues',[]):
        if len(opt)>2 or (opt and words[i]['s']+opt[0]<0):raise ValueError('Invalid cue time')
        if not 0<=i<len(words) or kind not in ('tap','pop','swoop','chime','tick','spray','rub','water','wipe','swish','thump','snap','spark','click','coin','fizz','drip','alarm','pressure','splash','step','reverse','cloth'):raise ValueError('Invalid sound cue')
    if not 30<=plan.get('music',{}).get('bpm',104)<=300 or plan.get('tail',.4)<0:raise ValueError('Invalid tempo or tail')
    if a.op in ('qa','mux'):from sound import finish,qa
    if a.op=='qa':return qa(out,frames)
    if a.op=='mux':return finish(out,voice,plan,words,frames)
    w=a.width or (540 if a.op in ('stills','inspect') else 1080)
    if w<18 or w%18:ap.error('Width must be a multiple of 18')
    files={'/'+k:kit/'three'/k for k in ['three.core.js','three.module.js']}
    for p in (HERE/'assets').glob('*.js'):files['/'+p.name]=p
    for p in d.glob('*.js'):
        if '/'+p.name in files:raise ValueError('Reserved module: '+p.name)
        files['/'+p.name]=p
    files.update({'/font.ttf':kit/'fonts/BVPSub.ttf','/product.png':d/'product.png'})
    for shot in plan.get('shots',[]):
        name=shot.get('photo')
        if not name:continue
        if not name.isascii() or not all(c.isalnum() or c in '-_.' for c in name) or Path(name).suffix.lower() not in ('.png','.jpg','.webp','.jpeg'):raise ValueError('Use local ASCII photo filename')
        if not (d/name).is_file():raise FileNotFoundError(name)
        files['/photos/'+name]=d/name
    origin='http://rt.invalid'
    def serve(route):
        url=route.request.url
        if url==origin+'/':return route.fulfill(content_type='text/html',body='<meta charset=utf-8><script type="importmap">{"imports":{"three":"/three.module.js"}}</script><body></body>')
        k=url.removeprefix(origin)
        if k not in files:return route.abort()
        route.fulfill(path=files[k],content_type='text/javascript' if k.endswith('.js') else ('font/ttf' if k.endswith('.ttf') else 'image/jpeg' if k.endswith(('.jpg','.jpeg')) else 'image/webp' if k.endswith('.webp') else 'image/png'))
    with sync_playwright() as pw:
        path=Path('C:/Program Files/Google/Chrome/Application/chrome.exe')
        browser=pw.chromium.launch(headless=True,args=['--force-high-performance-gpu','--enable-gpu','--disable-background-timer-throttling'],**({'executable_path':str(path)} if path.exists() else {}))
        page=browser.new_page(service_workers='block')
        page.on('console',lambda m:print(m.text[:850]) if m.type=='error' else None)
        page.route('**/*',serve);page.goto(origin+'/')
        print(page.evaluate("async opt=>(await import('/stage.js')).init(opt)",dict(width=w,plan=plan,words=words)),flush=True)
        def frame(t,cover=False):
            return base64.b64decode(page.evaluate('([t,c])=>window.shot(t,c?.986:.957,c)',[t,cover]))
        def poster(name):
            # Có chọn loại bìa thì dùng bìa Chibi chung của xưởng, không thì lấy khung bìa vẽ trong story.js.
            card=plan.get('poster')
            if not card:return (out/name).write_bytes(frame(plan['cover'],True))
            lead=' '.join(line for _,line in plan['captions'][:2]).split()[:8];half=(len(lead)+1)//2
            title=card.get('title') or ' '.join(lead[:half])+'\n'+' '.join(lead[half:])
            shared(a.root)[0].compose(out/name,frame(plan['cover'],True),{**card,'title':title},d/'product.png',kind=card.get('kind','girl'))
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
                for i in range(frames):
                    proc.stdin.write(frame(i/fps))
                    if i%90==0:print(f'{i}/{frames}   {time.monotonic()-start:.1f}s',flush=True)
            finally:
                proc.stdin.close()
                if proc.wait():raise RuntimeError('Picture encoding failed')
        browser.close()
    if a.op=='render':
        from sound import finish,qa
        finish(out,voice,plan,words,frames)
        if v3:
            if before!=state():raise ValueError('Source changed during render')
            put(keyfile,dict(version=3,hashes=before,cover=digest(out/'anh-bia.jpg'),movie=digest(out/'realtoon.mp4'),shots=digest(out/'shots.json'),width=w,frames=frames,cues=plan.get('cues',[])))
        qa(out,frames)
        if w==1080 and not a.no_publish:shared(a.root)[1].deliver('realtoon',d.name,out)
if __name__=='__main__':main()
