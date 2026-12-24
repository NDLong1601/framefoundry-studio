"""Nhạc nền tự soạn bằng số học, không dùng mẫu thu của ai nên không vướng bản quyền.
python nhac.py [tên …]  ->  assets/music/<tên>.mp3 (khoảng 50 giây, có mở, thân, cao trào)
Mỗi bài: nhịp, vòng hợp âm, nhạc cụ và giai điệu riêng. Âm lượng do lib/sound.py cân theo giọng đọc."""
import subprocess as sp,sys
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
R=44100;OUT=Path(__file__).resolve().parent.parent/'assets/music'
hz=lambda m:440*2**((m-69)/12)
T=lambda d:np.arange(int(d*R))/R
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,fs=R,output='sos'),x)
def pluck(rng,m,d=1.2,bright=.5,damp=.996):
    # dây gảy: một đợt nhiễu chạy vòng qua bộ lọc làm mềm (Karplus-Strong)
    f=hz(m);n=max(2,int(R/f-.5));x=np.zeros(int(d*R));b=rng.uniform(-1,1,n);b=lp(np.tile(b,3),2500+7000*bright)[n:2*n];x[:n]=b-b.mean()
    a=np.zeros(n+2);a[0]=1;a[n]=-damp*.5;a[n+1]=-damp*.5;y=lfilter([1],a,x);t=T(d);y=np.interp(np.arange(len(t))*(f*(n+.5)/R),np.arange(len(y)),y)   # chỉnh đúng cao độ
    return y/(abs(y).max()+1e-9)*np.minimum(1,(d-t)/.05)
def mallet(m,d=.9,over=3.9,dk=6):t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*over*t)*np.exp(-t*22))*np.exp(-t*dk)*np.minimum(1,t/.002)
def bell(m,d=1.6):t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*11))*np.exp(-t*3.2)*np.minimum(1,t/.002)
def keys(m,d):t=T(d);f=hz(m);return np.sin(2*np.pi*f*t+1.3*np.exp(-t*3)*np.sin(2*np.pi*f*t))*np.exp(-t*1.4)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.08)*(1+.12*np.sin(2*np.pi*4.6*t))
def pad(m,d):t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*(1+c)*t+k)/k**1.7 for k in(1,2,3) for c in(-.0022,.0022))*.5*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.3)
def bass(m,d):t=T(d);f=hz(m);return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*6)))*np.exp(-t*1.8)*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.03)
def kick():t=T(.32);return np.sin(2*np.pi*(46*t+(120/38)*(1-np.exp(-38*t))))*np.exp(-t*10)
def clap(rng):t=T(.22);x=bp(rng.normal(size=len(t)),900,5200);return x*(np.exp(-t*24)+.6*np.exp(-((t-.012)/.004)**2)+.6*np.exp(-((t-.024)/.004)**2))*.8
def snap(rng):t=T(.12);return bp(rng.normal(size=len(t)),1500,4200)*np.exp(-t*55)*1.4
def hat(rng,op=0):d=.05+.16*op;t=T(d);x=rng.normal(size=len(t));return sosfilt(butter(3,7500,'highpass',fs=R,output='sos'),x)*np.exp(-t*(70-50*op))*.5
def shaker(rng):t=T(.09);return bp(rng.normal(size=len(t)),4500,12000)*np.sin(np.pi*t/.09)**2*.5
def sleigh(rng):t=T(.2);return sum(np.sin(2*np.pi*f*t+rng.uniform(0,6)) for f in(4200,5230,6100,7350,8800))*.16*np.exp(-t*22)*(1+.5*np.sin(2*np.pi*60*t))
def drum(m=45):t=T(.4);return (np.sin(2*np.pi*hz(m)*t*(1+.35*np.exp(-t*30)))*np.exp(-t*9))
C={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'M7':(0,4,7,11),'m7':(0,3,7,10),'9':(0,4,7,14)}
# ô nhịp = 16 bước; giai điệu ghi (bước, bậc cộng vào gốc điệu, độ dài theo bước)
BAI={
 'nang-som':dict(bpm=112,key=60,ch=[(0,''),(7,''),(9,'m'),(5,'')],lead='mallet',strum='uke',swing=.0,perc='clap',mel=[[(0,16,2),(3,19,2),(6,21,2),(10,19,2),(12,16,3)],[(0,14,2),(3,19,2),(6,23,2),(10,19,4)],[(0,12,2),(3,16,2),(6,21,2),(8,24,3),(12,21,2)],[(0,21,2),(4,19,2),(8,17,2),(12,14,3)]]),
 'chuong-tuyet':dict(bpm=120,key=62,ch=[(0,''),(9,'m'),(5,''),(7,'')],lead='bell',strum='pizz',swing=.0,perc='sleigh',mel=[[(0,12,2),(4,16,2),(8,19,2),(10,21,2),(12,19,4)],[(0,16,2),(4,21,2),(8,24,4),(12,21,3)],[(0,17,2),(2,21,2),(4,24,3),(8,21,2),(12,17,3)],[(0,19,2),(4,23,2),(8,26,2),(10,23,2),(12,19,4)]]),
 'quan-ca-phe':dict(bpm=88,key=57,ch=[(5,'M7'),(4,'m7'),(2,'m7'),(7,'7')],lead='keys',strum='keys',swing=.22,perc='lofi',mel=[[(2,16,2),(5,19,2),(8,21,4)],[(2,19,2),(6,16,2),(10,14,4)],[(0,12,2),(4,14,2),(7,17,2),(10,21,4)],[(2,19,2),(6,17,2),(8,14,5)]]),
 'buoc-nhay':dict(bpm=108,key=57,ch=[(0,'m7'),(5,'7'),(0,'m7'),(7,'m7')],lead='pluck',strum='chop',swing=.08,perc='funk',mel=[[(0,12,1),(3,15,1),(6,17,2),(10,19,1),(12,22,2)],[(0,21,2),(6,17,1),(8,15,2),(12,12,2)],[(0,12,1),(3,15,1),(6,17,2),(10,22,2),(14,24,2)],[(2,22,2),(6,19,2),(10,17,2),(12,14,3)]]),
 'sang-xuan':dict(bpm=116,key=62,ch=[(0,''),(7,''),(2,'m'),(9,'m')],lead='tranh',strum='pizz',swing=.0,perc='trong',mel=[[(0,12,2),(2,14,1),(4,16,2),(7,19,3),(12,21,3)],[(0,19,2),(3,16,2),(6,14,2),(8,19,5)],[(0,21,2),(2,24,2),(5,21,2),(8,19,2),(11,16,3)],[(0,14,2),(3,16,2),(6,19,1),(8,12,6)]]),
}
def soan(ten):
    b=BAI[ten];rng=np.random.default_rng(sum(map(ord,ten)));st=60/b['bpm']/4;bars=int(np.ceil(50/(16*st)/4))*4;N=int((bars*16*st+2.5)*R);D=np.zeros((N,2));W=np.zeros((N,2));K=b['key'];gay=[]
    def put(x,step,g,pan=0,wet=.25):
        s=step+(b['swing']*2 if step%2==1 else 0);a=int((s*st+(rng.normal()*.003 if step%4 else 0))*R);a=max(a,0);x=x[:N-a]*g*(1+.08*rng.normal());y=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.41;D[a:a+len(x)]+=y;W[a:a+len(x)]+=y*wet
    lead={'mallet':lambda m,l:mallet(m+12),'bell':lambda m,l:bell(m+12),'keys':lambda m,l:keys(m+12,l*st+.5),'pluck':lambda m,l:pluck(rng,m+12,.9,.7),'tranh':lambda m,l:pluck(rng,m+12,1.5,.95,.998)}[b['lead']]
    for B in range(bars):
        s0=B*16;r,q=b['ch'][B%4];tones=[K+r+i for i in C[q]];tones=[m-12 if m>K+9 else m for m in tones];sec=B//4;cao=sec%3==2 or B>=bars-4
        fill=B%4==3
        # bè trầm
        lo=K+r-24;lo=lo+12 if lo<34 else lo
        for s,l,i in {'clap':[(0,5,0),(6,3,0),(8,5,7),(14,2,0)],'sleigh':[(0,4,0),(4,4,7),(8,4,0),(12,4,7)],'lofi':[(0,7,0),(7,2,0),(10,5,7)],'funk':[(0,2,0),(3,1,0),(6,2,0),(8,1,12),(10,2,7),(13,2,10)],'trong':[(0,6,0),(6,2,7),(8,6,0),(14,2,7)]}[b['perc']]:put(bass(lo+i,l*st),s0+s,.2,0,.03)
        # hợp âm
        if b['strum']=='uke':
            for s,g in [(0,1),(3,.6),(4,.8),(6,.7),(8,1),(11,.6),(12,.8),(14,.7)]:
                for i,m in enumerate(tones+[tones[0]+12]):put(pluck(rng,m+(12 if i<1 else 0),.45,.45,.99),s0+s+i*.05,.2*g,-.35,.2)
        elif b['strum']=='pizz':
            for s in range(0,16,2):put(pluck(rng,tones[(s//2)%len(tones)]+(12 if s%8>=4 else 0),.4,.35,.985),s0+s,.36,-.3 if s%4 else .3,.35)
        elif b['strum']=='keys':
            for s,l in [(0,6),(7,3),(10,6)]:
                for m in tones:put(keys(m,l*st),s0+s,.11,-.15,.35)
        else:
            for s in (2,5,7,10,13,15):
                for m in tones:put(pluck(rng,m+12,.13,.8,.98),s0+s,.22,.35,.15)
        if sec or b['strum']=='keys':
            for m in tones:put(pad(m,16*st),s0,.035,0,.6)
        # trống
        p=b['perc'];on=True
        if on:
            for s in {'clap':(0,8,10),'sleigh':(0,8),'lofi':(0,7,10),'funk':(0,6,10),'trong':(0,8)}[p]:put(kick(),s0+s,.36 if p!='lofi' else .27,0,.02)
            for s in (4,12):put(snap(rng) if p in('lofi','trong') else clap(rng),s0+s,.30 if p!='lofi' else .2,.05,.2)
        for s in range(0,16,2 if p!='funk' else 1):
            if p=='sleigh':put(sleigh(rng),s0+s,.30 if s%4==0 else .18,.4,.2)
            elif on:put(shaker(rng) if p in('clap','trong') else hat(rng,+(s%8==6 and p=='funk')),s0+s,(.2 if s%4==2 else .11),.4,.1)
        if p=='trong' and on:
            for s,m in [(0,45),(3,50),(6,50),(8,45),(11,52),(12,50),(14,52)]:put(drum(m),s0+s,.2,-.4,.3)
        if fill and on:
            for s in (13,14,15):put(clap(rng) if p!='trong' else drum(55),s0+s,.14+.05*(s-13),.2,.2)
        # giai điệu: vào ngay từ đầu, đoạn giữa thưa đi, đoạn cao trào thêm bè đuổi
        if sec%3!=1 or B%2==0:
            for s,n,l in b['mel'][B%4]:
                put(lead(K+n,l),s0+s,.36 if b['lead'] in('keys','mallet','bell') else .6,.12,.5)
                if cao:put(lead(K+n+(12 if n<20 else -12),l),s0+s+.02,.10,-.4,.6);put(lead(K+n,l),s0+s+3,.06,.6,.6)
    for m in [K+i for i in(0,4 if 'm' not in b['ch'][0][1] else 3,7,12)]:put(lead(m,8),bars*16,.2,0,.6)
    d=1.3;t=T(d);h=np.stack([bp(rng.normal(size=len(t)),350,6500)*np.exp(-t*5.2) for _ in(0,1)],1);h/=np.sqrt((h**2).sum(0));x=D+.55*np.stack([fftconvolve(W[:,i],h[:,i])[:N] for i in(0,1)],1)
    x=x+.5*np.stack([sosfilt(butter(1,2200,'highpass',fs=R,output='sos'),x[:,i]) for i in(0,1)],1)   # sáng tiếng
    x=np.stack([sosfilt(butter(2,45,'highpass',fs=R,output='sos'),x[:,i]) for i in(0,1)],1);x=np.tanh(x/np.percentile(abs(x),99.7)*.85);x*=.8/abs(x).max()
    OUT.mkdir(parents=True,exist_ok=True);p=OUT/f'{ten}.mp3';sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-b:a','160k',str(p)],input=x.astype('<f4').tobytes(),check=True);return p
if __name__=='__main__':
    for t in sys.argv[1:] or BAI:print(soan(t))
