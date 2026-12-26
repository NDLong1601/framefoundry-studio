"""Voice + music + effects. Every effect is levelled against the voice, so a cue's number is what you hear:
0 = as loud as the voice, -6 = clearly under it, +3 = on top of it."""
import json,re,subprocess as sp
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;rng=np.random.default_rng(5);SFX=Path('assets/sfx')      # SFX is set by film.py
def dec(p,ch=1):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',str(p),'-ac',str(ch),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float).reshape(-1,ch).copy()
T=lambda d:np.arange(int(d*R))/R
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),x)
nz=lambda d:rng.normal(size=int(d*R))
def fadeio(x,a=.003,b=.02):
    n=len(x);k=min(n//2,int(a*R));m=min(n//2,int(b*R));x=x.copy();x[:k]*=np.linspace(0,1,k);x[n-m:]*=np.linspace(1,0,m);return x
sweep=lambda t,f0,f1,d:np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/R)
def air(d,lo,hi,peak=.55,p=2.):            # moving-filter whoosh: the pitch of the noise follows the move
    t=T(d);out=np.zeros(len(t));x=nz(d)
    for i in range(6):
        f=lo*(hi/lo)**(i/5);w=np.exp(-((t/d-peak*(.45+.55*(i+1)/6))/.2)**2);out+=bp(x,f*.75,min(f*1.45,20000))*w
    return out*np.sin(np.pi*np.clip(t/d,0,1))**(1/p)
def bubbles(n,d,f0=380,f1=1500):
    y=np.zeros(int((d+.15)*R))
    for _ in range(n):
        f=rng.uniform(f0,f1);l=rng.uniform(.03,.09);t=T(l);a=int(rng.random()**1.2*d*R);b=np.sin(2*np.pi*f*t*(1+t*9))*np.exp(-t*5/l)*rng.uniform(.3,1);y[a:a+len(b)]+=b
    return y
def water(d,dec_=4.,n=60):                 # broadband hit, then a rain of small drops
    t=T(d);y=(bp(nz(d),700,9000)*np.exp(-t*dec_*2.2)+.5*bp(nz(d),250,1400)*np.exp(-t*dec_*1.6))*np.minimum(1,t/.006)
    b=bubbles(n,d*.8,700,3200);m=min(len(y),len(b));y[:m]+=.55*b[:m]*np.exp(-t[:m]*1.2);return y
def bells(ms,d=1.1,gap=.055,dk=4.2):
    y=np.zeros(int((d+gap*len(ms))*R))
    for i,m in enumerate(ms):
        f=440*2**((m-69)/12);t=T(d);b=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)+.18*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*12))*np.exp(-t*dk);a=int(i*gap*R);y[a:a+len(b)]+=b
    return y
def sub(d,f0,f1,dk):t=T(d);return np.tanh(1.6*sweep(t,f0,f1,d)*np.exp(-t*dk))
def scrub(d=.2):t=T(d);return (bp(nz(d),1800,7500)*.8+bp(nz(d),500,1500)*.6)*np.sin(np.pi*t/d)**1.4*(1+.5*np.sin(2*np.pi*46*t))
def tick(f=2600):t=T(.07);return np.sin(2*np.pi*f*t)*np.exp(-t*95)+.5*bp(nz(.07),2500,9000)*np.exp(-t*160)
def pitch(x,k):n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)
_lib={}
def lib(name):
    if name not in _lib:
        x=dec(SFX/f'{name}.wav')[:,0]
        if name in('impact','rise','whoosh','click-camera'):x=x[np.argmax(abs(x)>.04*abs(x).max()):]
        _lib[name]=x
    return _lib[name]
def ooze(d):t=T(d);b=bubbles(26,d,170,560);return (bp(nz(d),260,1900)*(.55+.45*np.sin(2*np.pi*15*t+2*np.sin(9*t)))*.8+.9*b[:len(t)])*np.sin(np.pi*np.clip(t/d,0,1))**.5
SYN={'ooze':lambda:ooze(.46),'oozelong':lambda:ooze(.62),'air':lambda:air(.34,500,5200),'airbig':lambda:air(.55,260,4200,.5),'airsoft':lambda:air(.42,350,2600),'dive':lambda:air(.95,3200,180,.5),'surface':lambda:air(.75,200,4200,.7),
 'riser':lambda:air(.62,300,8000,1.,1.2)*np.linspace(.05,1,int(.62*R))**2,'gulp':lambda:bubbles(16,.6,260,700),'fizz':lambda:bubbles(60,.7,900,3800)+.05*bp(nz(.85),4000,12000)[:int(.85*R)],
 'splash':lambda:water(.8,4,50),'bigsplash':lambda:water(1.35,2.6,130),'shower':lambda:(bp(nz(1.15),900,9500)+.7*bp(nz(1.15),200,900))*np.sin(np.pi*np.clip(T(1.15)/1.15,0,1))**.7,
 'scrub':scrub,'tick':tick,'sub':lambda:sub(.95,92,34,3.4),'subs':lambda:sub(.4,120,48,8),'pulse':lambda:sub(.32,95,52,11)+.0,'pat':lambda:bp(nz(.09),300,2400)*np.exp(-T(.09)*55)+.8*sub(.09,210,120,40),
 'glass':lambda:bells([84,88,91,96],1.5,.045,3.),'halo':lambda:bells([72,76,79,84,88],1.9,.07,2.2),'clack':lambda:(np.sin(2*np.pi*820*T(.12))+.7*np.sin(2*np.pi*1370*T(.12))+.5*np.sin(2*np.pi*2210*T(.12)))*np.exp(-T(.12)*58),
 'rattle':lambda:sum((np.roll(np.pad(np.sin(2*np.pi*f*T(.08))*np.exp(-T(.08)*70),(0,int(.5*R))),int(a*R))*g for f,a,g in((1900,.0,1),(2350,.07,.8),(1750,.16,.6),(2500,.21,.45),(1980,.31,.3))),np.zeros(int(.08*R)+int(.5*R))),
 'spray':lambda:bp(nz(.7),1500,8000)*np.sin(np.pi*T(.7)/.7)}
SYN.update({
 'chink':lambda:bells([93,100,105],.9,.004,6.)+.0,'ting':lambda:bells([91,98],.8,.012,6.),
 'snap':lambda:np.concatenate([bp(nz(.05),900,7000)*np.exp(-T(.05)*110)*1.6+np.sin(2*np.pi*330*T(.05))*np.exp(-T(.05)*60),.5*bp(nz(.09),300,2500)*np.exp(-T(.09)*45)]),
 'clasp':lambda:np.concatenate([tick(3100)*.8,tick(2100)*1.0+.6*sub(.07,240,150,40),.4*bells([96],.3,.0,14.)]),
 'cloth':lambda:bp(nz(.24),900,5200)*np.sin(np.pi*T(.24)/.24)**1.3*(1+.5*np.sin(2*np.pi*23*T(.24))),
 'sigh':lambda:bp(nz(.75),500,2300)*np.sin(np.pi*np.clip(T(.75)/.75,0,1))**.8*np.exp(-T(.75)*1.6),
 'wind':lambda:air(.8,260,1500,.5)+.4*bp(nz(.8),1200,3600)*np.sin(np.pi*T(.8)/.8)**2*(.5+.5*np.sin(2*np.pi*9*T(.8))),
 'scratch':lambda:bp(nz(.3),700,5200)*np.abs(np.sin(2*np.pi*(4+16*T(.3))*T(.3)))*np.exp(-T(.3)*4)+.35*np.sin(2*np.pi*np.cumsum(900*np.exp(-T(.3)*6)+120)/R)*np.exp(-T(.3)*5),
 'scratch2':lambda:bp(nz(.26),2600,9000)*np.sin(np.pi*T(.26)/.26)*(1+.8*np.sign(np.sin(2*np.pi*70*T(.26)))),
 'creak':lambda:np.sign(np.sin(2*np.pi*np.cumsum(70+50*T(.32)/.32+14*np.sin(2*np.pi*7*T(.32)))/R))*bp(nz(.32),500,3200)*np.sin(np.pi*T(.32)/.32)**.7,
 'crackle':lambda:sum((np.roll(np.pad(bp(nz(.03),1500,8000)*np.exp(-T(.03)*150),(0,int(.45*R))),int(a*R)) for a in (0,.05,.08,.15,.19,.27,.33,.4)),np.zeros(int(.03*R)+int(.45*R))),
 'chain':lambda:sum((np.roll(np.pad(np.sin(2*np.pi*f*T(.06))*np.exp(-T(.06)*80),(0,int(.4*R))),int(a*R))*g for f,a,g in((3900,0,1),(4600,.05,.7),(3500,.11,.8),(5100,.18,.5),(4200,.26,.4),(4700,.34,.3))),np.zeros(int(.06*R)+int(.4*R))),
 'tap':lambda:bp(nz(.06),700,4200)*np.exp(-T(.06)*90)+.6*np.sin(2*np.pi*520*T(.06))*np.exp(-T(.06)*75),
 'party':lambda:np.concatenate([bp(nz(.05),400,8000)*np.exp(-T(.05)*70)*2.2,.35*bp(nz(.6),3000,12000)*np.exp(-T(.6)*5)*(rng.random(int(.6*R))>.6)]),
 'crowd':lambda:sum((bp(nz(2.4),f*.8,f*1.25)*(.55+.45*np.sin(2*np.pi*(2.1+i*.7)*T(2.4)+i)) for i,f in enumerate((320,520,800,1250))),np.zeros(int(2.4*R)))*np.sin(np.pi*np.clip(T(2.4)/2.4,0,1))**.5,
 'slideM':lambda:bp(nz(.4),1800,7000)*np.linspace(.3,1,int(.4*R))*(1+.6*np.sin(2*np.pi*60*T(.4))),
 'laserup':lambda:sweep(T(.24),500,2600,.24)*np.linspace(0,1,int(.24*R))*.6+.3*air(.24,900,6000)[:int(.24*R)],
 'laser':lambda:(.5*np.sign(np.sin(2*np.pi*118*T(.8)))*bp(nz(.8),1800,7500)+.35*np.sin(2*np.pi*1180*T(.8)+3*np.sin(2*np.pi*47*T(.8)))+.7*bp(nz(.8),4000,12000)*(rng.random(int(.8*R))>.85))*np.sin(np.pi*np.clip(T(.8)/.8,0,1))**.3})
def engine(d=1.):                         # máy xe tay ga: tiếng nổ đều từng nhịp, thân tiếng ở 120 đến 400 Hz để loa điện thoại vẫn nghe ra máy
    t=T(d);f=np.interp(t,[0,.3*d,.6*d,d],[24,40,37,26]);p=np.cumsum(f)/R;a=p%1/f
    no=sum(g*np.sin(2*np.pi*h*a)*np.exp(-a*k) for h,g,k in((165,.8,60),(255,1,70),(385,.8,85)))
    return (bp(no,115,1600)+.45*bp(nz(d),500,2400)*np.exp(-a*90))*np.sin(np.pi*np.clip(t/d,0,1))**.3
def step_():                              # gót giày chạm sàn, rồi mũi giày
    n=.16;t=T(n);u=np.maximum(0,t-.05);got=np.sin(2*np.pi*np.cumsum(150*np.exp(-t*30)+112)/R)*np.exp(-t*34)+.55*np.sin(2*np.pi*340*t)*np.exp(-t*70)
    return got+2.2*bp(nz(n),1100,2900)*np.exp(-t*150)+(t>.05)*(.3*np.sin(2*np.pi*210*u)*np.exp(-u*60)+.6*bp(nz(n),900,2600)*np.exp(-u*120))
def phanh():                              # phanh xe: má phanh rít nhẹ hạ dần, lốp miết đường, khựng
    n=.42;t=T(n);rit=np.sin(2*np.pi*np.cumsum(np.interp(t,[0,n],[1250,820])*(1+.012*np.sin(2*np.pi*31*t)))/R)*np.sin(np.pi*np.clip(t/.3,0,1))**1.2
    u=np.maximum(0,t-.3);return .34*rit+.8*bp(nz(n),260,1500)*np.sin(np.pi*np.clip(t/.34,0,1))**.8+(t>.3)*np.sin(2*np.pi*130*u)*np.exp(-u*34)
SYN.update({'engine':engine,'step':step_,'phanh':phanh})
NOI={'step','engine','phanh'}             # tiếng của chuyển động toàn thân: ngắn, trầm, được nổi hơn tiếng khác một chút dưới lời
def names():return sorted(set(SYN)|{p.stem for p in SFX.glob('*.wav')})
def thin(cues,hero,gap=.13,most=5):
    """Leave room between sounds: the louder cue of a cluster stays, the ones within `gap` s go, and no second holds more than `most`."""
    keep=[]
    for c in sorted(cues,key=lambda c:(hero is None or abs(c[0]-hero)>.12,-c[2],c[0])):
        if c[1] in NOI:continue
        big=hero is not None and abs(c[0]-hero)<=.12
        if big or (all(abs(c[0]-k[0])>=gap for k in keep) and sum(abs(c[0]-k[0])<.5 for k in keep)<most):keep.append(c)
    return sorted(keep+[c for c in cues if c[1] in NOI],key=lambda c:c[0])
def loop(m,N,over=1.5):
    """Nối bài ngắn cho đủ N mẫu: bỏ đoạn tắt dần ở cuối và lấy đà ở đầu, chồng `over` giây, chỗ nối dời tới khi nhịp hai bên trùng nhau."""
    if len(m)>=N:return m[:N]
    h=R//100;e=np.sqrt((m[:len(m)//h*h].mean(1).reshape(-1,h)**2).mean(1));w=np.convolve(e,np.ones(20)/20,'same');on=np.flatnonzero(w>.6*np.median(w));a,b=on[0],on[-1]
    hit=np.maximum(0,np.diff(np.log(e+1e-4),prepend=np.log(e[0]+1e-4)));k=int(over*100);dau=hit[a:a+k]
    if b-a<4*k:return np.vstack([m]*(N//len(m)+1))[:N]
    b=max(range(b-k-60,b-k+1),key=lambda i:float((hit[i:i+k]*dau).sum()))+k     # dời tối đa 0,6 giây để trống rơi đúng phách
    body=m[a*h:b*h];n=k*h;u=np.linspace(0,np.pi/2,n)[:,None];out_=m[:b*h].copy()
    while len(out_)<N:out_[-n:]=out_[-n:]*np.cos(u)+body[:n]*np.sin(u);out_=np.vstack([out_,body[n:]])
    return out_[:N]
def mix(voice,music,cues,duration,hero,out,calm=False,seed=5):
    """Write out (wav, -14 LUFS) and return the numbers worth reading. hero = second of the big hit, or None.
    calm (kit 9.6 on): fewer cues, and every effect stays well under the word it falls on; pauses keep their punch.
    music may be None to export voice + SFX only (e.g. when adding trending music directly on TikTok)."""
    global rng
    rng=np.random.default_rng(5 if seed is None else seed);vary=(seed is not None and seed!=5)
    S=duration;N=round(S*R);t=np.arange(N)/R
    v=dec(voice)[:,0];v=np.pad(v,(0,max(0,N-len(v))))[:N];v=v*(.125/np.sqrt((v[abs(v)>.01]**2).mean()));V=.125
    fx=np.zeros((N,2));di=np.zeros((N,2));wrote=len(cues)
    if calm:cues=[(c[0],c[1],c[2]-(5 if hero is not None and abs(c[0]-hero)<=.12 else 0),*c[3:]) for c in thin(cues,hero)]
    for c in cues:
        at,name,db,pan,*k=c
        if name not in SYN and not (SFX/f'{name}.wav').exists():raise SystemExit(f'Khong co tieng "{name}". Co: '+', '.join(names()))
        if not 0<=at<S:raise SystemExit(f'Tieng "{name}" o {at}s nam ngoai phim')
        x=SYN[name]() if name in SYN else lib(name)
        rate=(k[0] if k else 1.0)*(float(rng.uniform(.97,1.03)) if vary else 1.0)
        x=pitch(x,rate) if abs(rate-1.0)>1e-4 else x;x=fadeio(x-x.mean())
        w=min(len(x),int(.08*R));e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'valid').max());x=x/e*V*10**(db/20)
        a=round(at*R);x=x[:N-a];l,r=np.cos((pan*.8+1)*np.pi/4)*2**.5,np.sin((pan*.8+1)*np.pi/4)*2**.5;(di if calm and name in NOI else fx)[a:a+len(x)]+=np.stack([x*l,x*r],1)
    # a small room around the effects, a longer one for the hero hit
    def room(d,g):
        u=T(d);h=np.stack([bp(nz(d),300,7000)*np.exp(-u*6.9/d) for _ in range(2)],1);return h/np.sqrt((h**2).sum(0))*g
    echo=lambda x,h:np.stack([fftconvolve(x[:,i],h[:,i])[:N] for i in(0,1)],1)
    wet=echo(fx,room(.55,.16))
    if hero is not None:
        big=np.zeros_like(fx);a,b=int((hero-.01)*R),min(N,int((hero+.55)*R));big[a:b]=fx[a:b]*np.linspace(1,0,b-a)[:,None];wet+=echo(big,room(1.6,.22))
    fx=fx+wet;lead=np.zeros(N) if hero is None else ((t>hero-.04)&(t<hero+.28))*1.;fx*=(.84+.16*lead)[:,None]
    smooth=lambda x,d:np.convolve(x,np.ones(int(d*R))/int(d*R),'same')
    ve=np.sqrt(smooth(v**2,.06));fx*=(1-.26*smooth(np.clip(ve/.07,0,1),.08))[:,None]   # two decibels out of the way of each word
    if calm:
        e=np.sqrt(smooth((fx**2).mean(1),.07))+1e-6;w=np.sqrt(smooth(v**2,.1));lim=np.where(w>.02,np.maximum(w*.3,.014),V*.6)   # -10 dB dưới chữ đang đọc, -4 dB ở chỗ nghỉ
        if hero is not None:lim=np.where((t>hero-.05)&(t<hero+.6),1e9,lim)
        fx*=np.minimum(1,smooth(np.minimum(1,lim/e),.03))[:,None]
    if di.any():                              # -7,5 dB dưới chữ đang đọc
        di+=.5*echo(di,room(.3,.12));e=np.sqrt(smooth((di**2).mean(1),.05))+1e-6;w=np.sqrt(smooth(v**2,.1));fx=fx+di*np.minimum(1,smooth(np.minimum(1,np.where(w>.02,np.maximum(w*.42,.018),V*.6)/e),.03))[:,None]
    fxe=np.sqrt(smooth((fx**2).mean(1),.08))
    if music is None:
        m=np.zeros((N,2))
    else:
        m=dec(music,2)
        m=loop(m,N)
        m=m[:N]*(.05/np.sqrt((m[:N]**2).mean()))
        hush=np.ones(N) if hero is None else 1-.92*np.clip((t-hero+.62)/.25,0,1)*np.clip((hero+.5-t)/.3,0,1)   # music holds its breath for the drop
        m=m*((1-.55*smooth(np.clip(ve/.06,0,1),.15))*(1-.45*smooth(np.clip(fxe/.09,0,1),.1))*hush*np.clip(t/.1,0,1)*np.clip((S-t)/.5,0,1))[:,None]
    x=(v[:,None]+m+fx).astype('<f4').tobytes();i=['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-']
    lim='alimiter=limit=0.62:level=false:attack=2:release=60:latency=1'
    j=json.loads(re.findall(r'{[^{}]*"input_i"[^{}]*}',sp.run(i+['-af',lim+',loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json','-f','null','-'],input=x,capture_output=True).stderr.decode('utf-8','replace'))[-1])
    # .68: AAC lifts peaks by a decibel or two, and .82 went over full scale
    g=-14-float(j['input_i']);sp.run(i+['-af',f"{lim},volume={g}dB,aresample=192000,alimiter=limit=0.68:level=false:attack=2:release=60:latency=1,aresample=48000",'-ar',str(R),'-c:a','pcm_s16le',str(out)],input=x,check=True,capture_output=True)
    db=lambda y,a,b:20*np.log10(np.sqrt((y[int(a*R):int(b*R)]**2).mean())+1e-9)
    tm=np.arange(0,S-.1,.1);F=np.array([db(fx,a,a+.1) for a in tm]);D=np.array([db(v,a,a+.1) for a in tm]);talk=D>-30;over=(F-D)[talk]
    cut=[0,*sorted(c[0] for c in cues),S];quiet=[(round(a,2),round(b,2)) for a,b in zip(cut,cut[1:]) if b-a>1.2]
    rep={'cues':len(cues),**({'written':wrote} if calm else {}),'fxVsVoiceMedian':round(float(np.median(over)),1),'fxVsVoiceP90':round(float(np.percentile(over,90)),1),'noCueLongerThan1.2s':quiet}
    if hero is not None:rep['heroVsVoice']=round(float(db(fx,hero,min(S,hero+.2))-np.percentile(D[talk],75)),1)
    return rep
