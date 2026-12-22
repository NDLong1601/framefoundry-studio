"""Local original underscore, event cues and post-AAC QA."""
import json, re, subprocess as sp
import numpy as np
from scipy.signal import butter,sosfilt
from pathlib import Path
R=48000
def run(args):
    return sp.run(['ffmpeg','-hide_banner','-nostats','-y',*args],check=True,capture_output=True)
def loud(args):
    log=run([*args,'-vn','-af','loudnorm=I=-14:TP=-2.15:LRA=9:print_format=json','-f','null','-']).stderr
    return json.loads(re.findall(rb'{[^{}]*"input_i"[^{}]*}',log)[-1])
def soundscape(plan,words,seconds):
    rng=np.random.default_rng(1721)
    N=round(seconds*R);music=np.zeros(N);fx=np.zeros(N)
    def add(dst,at,length,fn,level):
        a=round(at*R)
        if a>=N:return
        t=np.arange(min(N-a,round(length*R)))/R
        if not len(t):return
        env=np.minimum(1,np.minimum(t*200,(length-t)*72))
        dst[a:a+len(t)]+=level*fn(t)*env
    def freq(m):return 440*2**((m-69)/12)
    def note(dst,at,m,d,vol,dec=5):
        f=freq(m)*np.pi*2
        add(dst,at,d,lambda t:np.exp(-t*dec)*(.74*np.sin(f*t+.46*np.exp(-12*t)*np.sin(2*f*t))+.19*np.sin(f*2*t)+.05*np.sin(f*3*t)),vol)
    def noise(t,lo=1200,hi=9000):
        return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),rng.normal(size=t.size))
    b=60/plan.get('music',{}).get('bpm',104)
    chords=[(41,[57,60,64,67]),(40,[55,59,62,67]),(38,[53,57,60,64]),(43,[55,59,62,65])]
    for bar in range(int(seconds/(b*4))+1):
        base=bar*b*4;root,notes=chords[bar%4]
        dy=.69 if .28<base/seconds<.57 else 1
        for off in [0,1.57,2.54]:
            for k,n in enumerate(notes):note(music,base+off*b+.012*k,n,1.05,.113*dy,4.6 if off==0 else 6)
        for off in [0,2,3.5]:
            note(music,base+off*b,root+(7 if off==3.5 else 0),.51,.229*dy,5.2)
            add(music,base+off*b,.18,lambda t:np.sin(2*np.pi*(53*t+1.5*(1-np.exp(-50*t))))*np.exp(-21*t),.223*dy)
        for off in [1,3]:
            add(music,base+off*b,.14,lambda t:(.7*noise(t,900,5700)+.51*np.sin(1190*t))*np.exp(-22*t),.098*dy)
        for j in range(8):
            add(music,base+b*(j/2+.043*(j%2)),.088,lambda t:noise(t,6000,10700)*np.exp(-54*t),.047*dy)
        if bar%2==1:
            for k,j in enumerate([1,2,3,2]):note(music,base+b*(2.04+k*.489),notes[j]+12,.365,.087*dy,7)
    if plan.get('music',{}).get('track'):music.fill(0)
    for ix,kind,*opts in plan.get('cues',[]):
        t0=words[ix]['s']+(opts[0] if opts else 0)
        gain=opts[1] if len(opts)>1 else 1.
        # Older V6 plans named the pouring effect 'pour' or used 'water'
        # inside the shot. Other water cues (e.g. rinsing) are independent.
        if kind=='pour' or (kind=='water' and any(
            shot.get('event') in ('pour','hot') and shot['start']<=t0<shot['end']
            for shot in plan.get('shots',[])
        )):
            continue
        if kind in ('lens','scan','ping'):
            if kind=='lens':
                add(fx,t0,.44,lambda t:np.sin(np.pi*t/.44)**2*(.47*np.sin(2*np.pi*(150*t+582*t*t))+.53*noise(t,380,3000)),.20*gain)
            if kind=='scan':
                add(fx,t0,.36,lambda t:np.sin(np.pi*t/.36)**2*np.sin(2*np.pi*(1540*t-1295*t*t)),.092*gain)
            if kind=='ping':
                for u,m in enumerate([81,88]):note(fx,t0+.047*u,m,.43,.112*gain,9)
            continue
        if kind=='pressure':
            add(fx,t0,.49,lambda t:np.sin(2*np.pi*(86*t-41*t**2))*np.exp(-10*t)*(.84+.14*np.sin(1300*t)),.37*gain)
            add(fx,t0+.18,.29,lambda t:np.sin(396*t)*np.exp(-16*t),.215*gain)
            continue
        if kind=='alarm':
            for k in (0,.125):
                add(fx,t0+k,.101,lambda t:np.sin(t*2*np.pi*(785-998*t))*np.sin(np.pi*t/.101)**.8,.143*gain)
            continue
        if kind=='splash':
            add(fx,t0,.195,lambda t:np.sin(2*np.pi*(457*t+2249*t*t))*np.exp(-23*t),.34*gain)
            add(fx,t0,.23,lambda t:noise(t,1750,5900)*np.exp(-23*t),.29*gain)
            continue
        if kind in ('reverse','cloth','step'):
            if kind=='step':
                add(fx,t0,.22,lambda t:np.sin(2*np.pi*(116*t-89*t**2))*np.exp(-21*t),.3*gain)
                add(fx,t0,.146,lambda t:noise(t,300,2300)*np.exp(-21*t),.29*gain)
            elif kind=='cloth':
                add(fx,t0,.41,lambda t:noise(t,300,4300)*np.sin(np.pi*t/.41),.13*gain)
            else:add(fx,t0,.36,lambda t:noise(t,230,2000)*(t/.36)**2.1,.40*gain)
            continue
        if kind=='fizz':
            add(fx,t0,.85,lambda t:noise(t,3800,11300)*np.sin(np.pi*t/.85)**.57,.138*gain)
            for k in range(34):
                f=rng.uniform(660,3510)
                add(fx,t0+.8*rng.random(),.049,lambda t:np.sin(2*np.pi*f*t*(1+5*t))*np.exp(-83*t),.109*gain)
            continue
        if kind=='thump':
            add(fx,t0,.31,lambda t:np.sin(2*np.pi*(62*t+1.2*(1-np.exp(-75*t))))*np.exp(-15*t),.42*gain)
            continue
        if kind in ('click','snap'):
            add(fx,t0,.08,lambda t:(noise(t,1500,8600)+.4*np.sin(4712*t))*np.exp(-64*t),.43*gain)
            add(fx,t0+.024,.13,lambda t:np.sin(2*np.pi*367*t)*np.exp(-49*t),.165*gain)
            continue
        if kind=='drip':
            for j in range(3):
                add(fx,t0+j*.174,.148,lambda t:np.sin(2*np.pi*(402+91*j)*t*(1+4*t))*np.exp(-23*t),.199*gain)
            continue
        if kind in ('coin','spark'):
            for j,m in enumerate([81,88,93] if kind=='coin' else [86,90,93,98]):
                note(fx,t0+j*.058,m,.51,.155*gain,10)
            continue
        if kind=='swish':
            add(fx,t0,.335,lambda t:noise(t,255,3400)*np.sin(np.pi*t/.335)**2,.29*gain)
            continue
        if kind=='water':
            for j in range(6):
                f=rng.uniform(480,1110)
                add(fx,t0+.062*j,.126,lambda t:np.sin(2*np.pi*f*t*(1+2*t))*np.exp(-28*t),.12*gain)
        elif kind=='stroke' and plan.get('version',1)>=4:
            add(fx,t0,.195,lambda t:(noise(t,320,3100)+.42*noise(t,2100,6200))*np.sin(np.pi*t/.195)**1.5,.23*gain)
            for i in range(5):
                add(fx,t0+i*.028,.04,lambda t:noise(t,500,2300)*np.exp(-69*t),.11*gain)
        elif kind in ('stroke','rub'):
            for j in range(1 if kind=='stroke' else 4):
                add(fx,t0+j*.246,.193,lambda t:noise(t,360,3850)*np.sin(np.pi*t/.193)**2,.198*gain)
        elif kind=='chime':
            for j,m in enumerate([76,81]):note(fx,t0+j*.079,m,.58,.139*gain,7)
        elif kind in ('tap','tick'):
            note(fx,t0,66 if kind=='tap' else 82,.09,.21*gain,40)
        elif kind=='pop':
            add(fx,t0,.17,lambda t:np.sin(2*np.pi*(308*t+1510*t*t))*np.exp(-26*t),.231*gain)
        elif kind in ('wipe','swoop','spray'):
            lo,hi,d={'wipe':(580,3050,.69),'swoop':(180,1140,.28),'spray':(2390,8970,.62)}[kind]
            add(fx,t0+.06,d,lambda t:noise(t,lo,hi)*np.sin(np.pi*t/d),.146*gain)
        else:raise ValueError('Unknown cue '+kind)
    ts=np.arange(N)/R
    return (music*plan.get('music',{}).get('gain',.12)*np.clip(ts/.33,0,1)*np.clip((seconds-ts)/.67,0,1)+fx*plan.get("fxGain",.272))
def finish(out,voice,plan,words,frames):
    seconds=frames/30
    v=np.frombuffer(run(['-i',voice,'-ac','1','-ar',str(R),'-f','f32le','-']).stdout,dtype='<f4')
    v=v/max(.0001,np.sqrt(np.mean(v*v)))*.124
    bed=soundscape(plan,words,seconds)
    # Pad to picture length, retain the original voice timing.
    if len(v)>len(bed):raise ValueError('voice longer than picture')
    bed[:len(v)]+=v
    temp=out/'mix.f32';bed.astype('<f4').tofile(temp)
    args=['-f','f32le','-ar',str(R),'-ac','1','-i',temp]
    premaster=out/'pre.wav'
    run([*args,'-af','aresample=192000,alimiter=limit=0.57:level=false:attack=5:release=70:latency=1,aresample=48000,pan=stereo|c0=c0|c1=c0','-c:a','pcm_f32le',premaster])
    mus=plan.get('music',{})
    if mus.get('track'):
        # Reuse the paper mixer's crossfades and sidechain. No changes to that pipeline.
        import sys
        kit=Path(plan['_kit'])
        if mus['track'] not in ('energetic','melodic'):raise ValueError('Unknown paper bed')
        track=kit/'music'/(mus['track']+'.mp3')
        dry=out/'dry.mp4'
        run(['-i',out/'picture.mp4','-i',premaster,'-map','0:v','-map','1:a','-c:v','copy','-c:a','alac',dry])
        sp.run([sys.executable,'-B',kit.parent/'scripts/music.py',dry,out/'paper-mix.mp4','--music',track,'--db',str(mus.get('db',-11)),'--true-peak','-2.2'],check=True)
        # ALAC and the resampler can leave padded packets. Preserve the AAC stream.
        run(['-i',out/'paper-mix.mp4','-map','0:v','-map','0:a','-t',f'{seconds:.6f}','-c','copy','-movflags','+faststart',out/'science.mp4'])
        return
    args=['-i',premaster]
    m=loud(args)
    second='loudnorm=I=-14:TP=-2.15:LRA=9:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true,aresample=48000'.format(**m)
    final=out/'science.mp4'
    run(['-i',out/'picture.mp4',*args,'-map','0:v:0','-map','1:a:0','-c:v','copy','-af',second,'-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',final])
    print('Final',final,flush=True)
def empty_bottom(gray):
    """Flag runs of four low-contrast samples in the bottom fifth, below captions."""
    spans=[]
    start=None
    for i,band in enumerate(gray):
        flat=band.std()<10 and band.mean()<55
        if flat and start is None:start=i
        if not flat and start is not None:
            if i-start>=4:spans.append([start/4,i/4])
            start=None
    if start is not None and len(gray)-start>=4:spans.append([start/4,len(gray)/4])
    return spans

def qa(out,frames):
    f=out/'science.mp4'
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))
    v,a=meta['streams'][:2]
    log=loud(['-i',f])
    run(['-v','error','-xerror','-i',f,'-f','null','-'])
    result=dict(width=v['width'],height=v['height'],fps=v['avg_frame_rate'],frames=int(v['nb_frames']),seconds=float(v['duration']),codec=v['codec_name'],audio=a['codec_name'],audioSeconds=float(a['duration']),lufs=float(log['input_i']),peak=float(log['input_tp']))
    if (out/'render.json').exists():
        result['delivery']=(v['width'],v['height'])==(1080,1920)
        if json.loads((out/'render.json').read_text())['width']!=v['width']:raise ValueError('Resolution mismatch')
        if not result['delivery']:print('PREVIEW ONLY: re-render 1080x1920 for delivery')
    if (out/'direction.json').exists():
        samples=run(['-v','error','-i',f,'-vf','fps=4,scale=90:160,crop=90:32:0:128,format=gray','-f','rawvideo','-']).stdout
        result['darkFlatBottomSeconds']=empty_bottom(np.frombuffer(samples,np.uint8).reshape(-1,32,90))
    print(result,flush=True)
    (out/'qa.json').write_text(json.dumps(result,indent=2))
    run(['-v','error','-i',f,'-vf',f"fps={20*30/frames},scale=225:400,tile=5x4",'-frames:v','1','-q:v','2',out/'review-final.jpg'])
    if v['width']*16!=v['height']*9 or v['codec_name']!='h264' or a['codec_name']!='aac':raise ValueError('Invalid aspect or codec')
    if result['frames']!=frames or v['avg_frame_rate']!='30/1' or abs(result['audioSeconds']-result['seconds'])>.08:raise ValueError('Duration/frame mismatch')
    if abs(result['lufs']+14)>.5 or result['peak']>-1.5:raise ValueError('Recheck MP4 loudness')
