"""Phim vẽ tay theo voice (Science V10).

  new JOB --voice V [--script T] --product anh.png [ten=anh2.png ...] tạo dự án, mốc từng từ, phụ đề
      [--cover-title 'DẪN|NHẤN'] [--cover-sub 'Tên hàng']                bìa theo nội dung phim. JOB chỉ là tên thì dự án nằm trong projects/science
  cast [JOB] [--who nam|nu] [--look MÃ] [--sheet]                      xem lịch sử vai, đổi vai, hoặc vẽ bảng 12 phong cách
  kieu [JOB] [chu=nhan ket=net-muc ...]                                xem hoặc đổi bộ kiểu (khung, chữ, chuyển cảnh, cách kết...)
  texture JOB ten=anh.png [ten2=anh2.webp ...]                         thêm ảnh cận minh họa, tách khỏi ảnh shop
  giong JOB [--all]              so phim với các phim gần nhất: khung người đứng, hình mở, hình kết, bộ kiểu
  words JOB                      làm lại words.js sau khi sửa script.txt hoặc timeline.json
  sheet JOB [giây ...] [--every S] [--range A B] [--guide]            bảng khung hình để soát
  check JOB                      khớp tay, độ giật, độ phóng ảnh, chữ tràn, mũi tên giỏ hàng, lỗi mã
  render JOB [--parts N ...] [--window A B]                           dựng hình
  mix JOB                        trộn tiếng, báo số cue và khoảng trống
  cover JOB [--title 'DẪN|NHẤN'] [--sheet]                              làm bìa theo nội dung, hoặc thử 4 cách bố trí
  motion JOB [tệp.mp4]           đo độ động của phim đã dựng: 5 giây đầu, cả phim, phần đứng yên
  finish JOB [--no-publish]      soát, ghép, kiểm tra tệp cuối, đưa vào thư viện. Phim tĩnh không được giao
"""
import itertools,zlib,argparse,base64,difflib,functools,hashlib,http.server,importlib.util,io,json,math,os,re,shutil,subprocess as sp,sys,tempfile,threading,time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw

SKILL=Path(__file__).resolve().parents[1];FILM=SKILL/'film';FPS=30;PARTS=12;LIMIT_MB=24.5;KITV=[10,3,0]
def find_root():
    for d in [Path(os.environ['FRAMEFOUNDRY_ROOT'])] if os.environ.get('FRAMEFOUNDRY_ROOT') else SKILL.parents:
        if (d/'pipeline/transcribe.py').exists() and (d/'papercraft/kit/fonts').exists():return d
    raise SystemExit('Không thấy gốc framefoundry-studio. Đặt biến FRAMEFOUNDRY_ROOT.')
ROOT=find_root();sys.path.insert(0,str(ROOT))
def run(*a,**k):return sp.run([str(x) for x in a],check=True,**k)
def out(*a):return sp.run([str(x) for x in a],capture_output=True,check=True)
def jobdir(v):
    from core.workspace import home
    return home('science',v)
def film(job):
    if not (job/'film.json').exists():raise SystemExit(f'{job} chưa có film.json. Tạo bằng film.py new.')
    return json.loads((job/'film.json').read_text('utf-8'))
def kit_(f):return f.get('kit') or [0]
def load(path,name):
    s=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m

# ---------- lời đọc
def file_sha256(path):
    h=hashlib.sha256()
    with path.open('rb') as src:
        for chunk in iter(lambda:src.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def voice_sha256(job,f):
    """Kiểm tra bản thu cục bộ, kể cả khi thư mục nguồn đã di chuyển."""
    manifest=job/'sources.json'
    source=json.loads(manifest.read_text('utf-8-sig')).get('voice',{}) if manifest.is_file() else {}
    # Các dự án cũ chép nguyên WAV, nhưng chưa lưu mã băm sau khi giải mã MP3, M4A...
    expected=source.get('localSha256')
    if Path(source.get('path','')).suffix.lower()=='.wav':expected=source.get('sha256') or expected
    if not expected and kit_(f)>=[10,2,1]:
        raise SystemExit('Thiếu mã băm voice gốc. Khôi phục sources.json của dự án đã nhập.')
    if not f.get('voice') and not expected:return None  # bản thử chỉ có hình
    path=job/f.get('voice','voice.wav')
    if not path.is_file():raise SystemExit(f'Thiếu {path}. Khôi phục bản thu của dự án.')
    actual=file_sha256(path)
    if expected and actual!=expected:
        raise SystemExit(f'Voice {path.name} khác bản thu đã nhập. Khôi phục voice.wav và kiểm tra mục voice trong film.json. Dựng lại cảnh theo lời gốc rồi chạy film.py mix.')
    return actual

def verify_mix(job,f):
    voice=voice_sha256(job,f)
    report=job/'mix.json'
    metadata=json.loads(report.read_text('utf-8-sig')) if report.is_file() else {}
    if kit_(f)<[10,2,1] and 'voiceSha256' not in metadata and report.is_file():return
    if (metadata.get('voiceSha256')!=voice or metadata.get('frames')!=f['frames']
            or metadata.get('mixSha256')!=file_sha256(job/'mix.wav')):
        raise SystemExit('Bản trộn không khớp voice gốc hoặc thời lượng phim. Chạy lại film.py mix trước khi giao.')

def plain(w):return re.sub(r'[^\w]','',w.lower())
def pcm(path,rate=16000):return np.frombuffer(out('ffmpeg','-v','error','-i',path,'-ac','1','-ar',rate,'-f','f32le','-').stdout,'<f4')
def pauses(x,rate=16000,least=.12):
    h=rate//100;e=np.array([20*np.log10(np.sqrt((x[i:i+h]**2).mean())+1e-6) for i in range(0,len(x)-h,h)]);quiet=list(e<e.max()-38)+[False];a=None;L=[]
    for i,q in enumerate(quiet):
        if q and a is None:a=i
        if not q and a is not None:
            if i-a>=least*100:L.append([round(a/100,2),round(i/100,2)])
            a=None
    return L
def align(script,heard,end):
    """Chữ lấy từ kịch bản, thời gian lấy từ bản nghe. Trả về [[đầu, cuối, chữ]] và tỉ lệ khớp."""
    toks=[w for w in script.split() if plain(w)];a=[plain(w) for w in toks];b=[plain(w['w']) for w in heard];m=difflib.SequenceMatcher(None,a,b,False);T=[None]*len(a)
    for tag,i,j,k,l in m.get_opcodes():
        if tag=='equal' or tag=='replace' and j-i==l-k:
            for n in range(j-i):T[i+n]=heard[k+n]['s']
        elif tag=='replace':
            for n in range(j-i):T[i+n]=heard[k+int(n*(l-k)/(j-i))]['s'] if n==0 else None
    known=[(i,t) for i,t in enumerate(T) if t is not None]
    if not known:raise SystemExit('Kịch bản không khớp với voice.')
    X,Y=zip(*known);t=[float(v) for v in np.interp(range(len(T)),X,Y)]
    for i in range(known[-1][0]+1,len(T)):t[i]=t[i-1]+.2
    return [[round(s,2),round(min(t[i+1] if i+1<len(t) else end,s+.45),2),w] for i,(s,w) in enumerate(zip(t,toks))],m.ratio()
# Từ hay mở đầu một ý mới: ngắt trước chúng nghe thuận hơn ngắt theo độ dài
JOIN=set('hay hoặc mà với vì nên thì còn để khi xem như rồi bên từ tới lại nhưng và nếu cho bằng trong lên không chứ là'.split())
def captions(words,width=24):
    """Ngắt theo dấu câu, rồi chia đều cụm dài. Không bao giờ để một chữ lẻ ở cuối."""
    phrases,cur=[],[]
    for w in words:
        cur.append(w)
        if re.search(r'[.,!?;:…]["”’)]*$',w[2]):phrases.append(cur);cur=[]
    if cur:phrases.append(cur)
    cap=[]
    for p in phrases:
        size=lambda i,j:sum(len(w[2])+1 for w in p[i:j])-1
        n=len(p);best=[0]+[math.inf]*n;back=[0]*(n+1);goal=size(0,n)/math.ceil(size(0,n)/width)
        for j in range(1,n+1):
            for i in range(j):
                s=size(i,j);gap=p[j][0]-p[j-1][0] if j<n else 0
                c=best[i]+(s-goal)**2+(900 if s>width+3 else 0)+(120 if j-i==1 and n>1 else 0)-min(60,120*max(0,gap-.25))-(45 if j<n and plain(p[j][2]) in JOIN else 0)
                if c<best[j]:best[j]=c;back[j]=i
        cuts=[];j=n
        while j:cuts.append((back[j],j));j=back[j]
        cap+=[[p[i][0],' '.join(w[2] for w in p[i:j])] for i,j in reversed(cuts)]
    return cap
SO=re.compile(r'(?i)(?<!\w)(?:\d[\d.,]*\w*|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mươi|chục|trăm|nghìn|ngàn|triệu|phân nửa)(?!\w)')
def numbers(text):
    """Các con số lời đọc nói tới, kèm một từ trước và hai từ sau, để so với ảnh shop. Bỏ 'một' đứng một mình vì hầu hết là 'một cái, một lần'."""
    w=text.split();L=[];i=0
    while i<len(w):
        j=i
        while j<len(w) and SO.fullmatch(plain(w[j])):
            j+=1
            if re.search(r'[.,!?;:…]$',w[j-1]):break
        if j>i and not (j==i+1 and plain(w[i]) in('một','năm')):
            e=j
            while e<min(len(w),j+2) and not re.search(r'[.,!?;:…]$',w[e-1]):e+=1
            L.append(' '.join(w[max(0,i-1):e]).strip(' ,.!?;:…'))
        i=max(j,i+1)
    return list(dict.fromkeys(L))
def names(script,heard):
    """Tên riêng và số mà máy nghe khác kịch bản: có khi giọng đọc sai thật, có khi máy nghe nhầm, nên chỉ nhắc nghe lại."""
    W=[w for w in script.split() if plain(w)];a=[plain(w) for w in W];b=[plain(w['w']) for w in heard];L=[]
    for tag,i,j,k,l in difflib.SequenceMatcher(None,a,b,False).get_opcodes():
        if tag=='equal':continue
        q=[W[n].strip(',.!?;:…"') for n in range(i,j) if (W[n][:1].isupper() and n and not re.search(r'[.!?…:]["”]?$',W[n-1])) or re.search(r'\d',W[n])]
        if q:L.append((heard[min(k,len(heard)-1)]['s'],' '.join(q),' '.join(b[k:l]) or '(không nghe thấy)'))
    return L
LAYOUTS={'tuong-tac':'nhân vật đi lấy đồ, cầm theo, tác động vào bối cảnh và đặt xuống',
         'rot-nuoc':'đi tới máy nước, giữ cốc dưới vòi, ấn và nhả nút rồi mang cốc đi',
         'hanh-trinh':'toàn thân đi, chạy từ nơi này qua cửa sang nơi khác',
         'chay-xe':'mở phim trên xe máy hoặc xe đạp, dừng lại để thao tác',
         'ban-cao':'cận tay làm việc với món hàng trên mặt bàn',
         'tu-tren':'chuỗi cảnh quay đổi góc theo từng ý: nhìn từ trên xuống bàn tay, cận, ngang, từ trong ra. Không có sân khấu chính'}
XE=r'xe (?:máy|đạp|ga)|chạy xe|lái xe|phóng xe|đi xe|mũ bảo hiểm|chở (?:nhau|người|con|bạn|em|anh)|kẹt xe|đèn đỏ'
RA_NGOAI=r'ra (?:ngoài|đường|phố|quán|biển)|xuống phố|dạo phố|đi (?:làm|học|chơi|chợ|dạo|bộ|biển|ăn|cà phê|cafe|gym|tập|đám cưới|tiệc|du lịch)|chạy bộ|tới (?:quán|công ty|trường|phòng tập)|về (?:nhà|quê)|công viên|du lịch|đường phố'
ROT_NUOC=r'(?:rót|hứng|lấy) (?:một )?(?:(?:ly|cốc) )?nước(?! (?:hoa|tẩy|giặt|rửa|súc|cốt|mắm|lẩu|xả))|(?:cây|máy) nước nóng lạnh|máy lọc nước'
TUONG_TAC=r'(?:kéo|mở|đóng) (?:cửa|rèm|ngăn kéo|tủ)|(?:trên|khỏi|lên) (?:kệ|giá treo)|bật (?:đèn|quạt)|treo lên|tưới cây'
BAN=r'(?:đặt|để|trải|bày|pha|thử|cắt|tháo|lắp|mở)(?: \w+){0,6} (?:trên|lên|xuống) (?:mặt )?bàn|ngồi (?:vào|sau) bàn'
def suggest(text):
    """Chỉ chọn khung khởi đầu. Mỗi lời đọc cần một hành động và bối cảnh riêng."""
    t=re.sub(r'\s+',' ',text.lower())
    for name,pattern in [('chay-xe',XE),('rot-nuoc',ROT_NUOC),('tuong-tac',TUONG_TAC),('hanh-trinh',RA_NGOAI),('ban-cao',BAN)]:
        matches=re.findall(r'\b(?:'+pattern+r')\b',t)
        if matches:return name,matches
    return 'tuong-tac',[]
def starter(ten):return FILM/'starter'/('story.js' if ten=='ban-cao' else f'{ten}/story.js')
def layout(o):
    job=o.job;p=job/'story.js';f=film(job)
    if not o.name:
        t,w=suggest((job/'script.txt').read_text('utf-8') if (job/'script.txt').exists() else '');print('Đang dùng:',f.get('layout','ban-cao'));print('Lời đọc gợi ý:',t,'('+', '.join(dict.fromkeys(w))+')' if w else '')
        return [print(f'  {k:11} {v}') for k,v in LAYOUTS.items()]
    if p.exists() and 'export const DRAFT=true' not in p.read_text('utf-8'):raise SystemExit('story.js đã được vẽ riêng, không chép khung đè lên. Lấy phần cần dùng từ '+str(starter(o.name)))
    if o.name in ('tuong-tac','rot-nuoc') and (not all((job/n).is_file() for n in ('body.js','contact.js','apartment.js' if o.name=='tuong-tac' else 'world.js')) or 'function route(' not in (job/'body.js').read_text('utf-8')):
        raise SystemExit('Dự án thiếu thư viện tương tác 9.9. Dùng new để tạo bản nháp mới từ cùng lời và ảnh. Bản hiện tại được giữ nguyên.')
    imports=set(re.findall(r"""from\s*['"]\./([\w-]+\.js)['"]""",starter(o.name).read_text('utf-8')))
    missing=sorted(n for n in imports if not (job/n).is_file())
    if missing:raise SystemExit('Khung cần '+', '.join(missing)+'. Giữ nguyên bản nháp cũ. Dùng new để tạo bản nháp với thư viện mới.')
    shutil.copy2(starter(o.name),p);(job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8');set_kieu(job,{**KIEU_CU,**f.get('kieu',{}),'khung':o.name});print('Bố cục:',o.name,'-',LAYOUTS[o.name])
# ---------- bộ kiểu của phim: đổi cả bộ khung chứ không chỉ đổi truyện. lib/style.js vẽ theo film.json["kieu"]
KIEU={'khung':['ban-cao','tuong-tac','rot-nuoc','hanh-trinh','chay-xe','tu-tren'],'chu':['vien','nhan','da','khoi'],'phude':['den','giay','vien','khoi'],'chuyen':['lens','lat','gat','day','muc'],'mo':['roi','tung','quet','rut'],'ket':['mui-ten','net-muc','bien'],'mau':['dem','vo','cam','rung','hong','bien']}
KIEU_CU={k:v[0] for k,v in KIEU.items()};KIEU_LUU='.kieu-v9.json';GAN,KHAC=10,4   # so với 10 phim gần nhất, phải khác ít nhất 4 trong 7 mục
def kieu_past(d,but=None):return [h for h in (json.loads((d/KIEU_LUU).read_text('utf-8')) if (d/KIEU_LUU).exists() else []) if h['job']!=but]
def kieu_khac(a,b):return sum(a.get(k,KIEU_CU[k])!=b.get(k,KIEU_CU[k]) for k in KIEU)
def pick_kieu(text,H,seed=0,khung=None):
    """Lấy tổ hợp lâu chưa dùng nhất mà vẫn khác đủ KHAC mục so với GAN phim gần nhất và so với khung cũ. Lời nhắc tới đi đường, chạy xe thì giữ khung hợp lời."""
    L=([h['kieu'] for h in H] or [KIEU_CU]*3)[-GAN:];goi,vi=(khung,1) if khung else suggest(text);chon=dict(KIEU,khung=[goi] if khung else ['tuong-tac','tu-tren'] if not vi else ['ban-cao','tu-tren'] if goi=='ban-cao' else [goi]);diem={}
    for n,(k,V) in enumerate(chon.items()):
        for v in V:cach=next((i for i,x in enumerate(reversed(L)) if x.get(k,KIEU_CU[k])==v),GAN);diem[k,v]=cach+((V.index(v)-seed-n)%len(V))*.01
    T=list(KIEU);so_=[{k:x.get(k,KIEU_CU[k]) for k in T} for x in [*L,KIEU_CU]]
    tot=lambda c:(min(sum(v!=x[k] for k,v in zip(T,c)) for x in so_),)
    return dict(zip(T,max(itertools.product(*chon.values()),key=lambda c:(min(tot(c)[0],KHAC),sum(min(diem[k,v],4.5) for k,v in zip(T,c))))))
def kieu_gan(k,H):return [(h['job'],kieu_khac(k,h['kieu'])) for h in H[-GAN:] if kieu_khac(k,h['kieu'])<KHAC]
def set_kieu(job,k):
    f=film(job);f['kieu']=k;f['layout']=k['khung'];(job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8');H=kieu_past(job.parent,job.name)
    (job.parent/KIEU_LUU).write_text(json.dumps(H+[{'job':job.name,'product':f.get('product',''),'kieu':k}],ensure_ascii=False,indent=1),'utf-8')
def kieu(o):
    if not o.job:
        for h in kieu_past(jobdir('x').parent)[-20:]:print(f"{h['job']:26}",' '.join(h['kieu'].values()))
        return
    f=film(o.job);k={**KIEU_CU,**f.get('kieu',{})}
    for x in o.doi:
        a,_,b=x.partition('=')
        if a not in KIEU or b not in KIEU[a]:raise SystemExit(f'Không có {x}. Có: '+'; '.join(f"{a}={'|'.join(v)}" for a,v in KIEU.items()))
        k[a]=b
    if o.doi:set_kieu(o.job,k)
    print('Bộ kiểu: '+', '.join(f'{a}={b}' for a,b in k.items()))
    for j,n in kieu_gan(k,kieu_past(o.job.parent,o.job.name)):print(f'XEM  chỉ khác {j} {n} trên {len(KIEU)} mục, cần từ {KHAC}.')
def texture(o):
    """Nhập nguyên tệp, không sửa ảnh thật hoặc thay âm thầm ảnh cùng tên."""
    job=o.job;f=film(job)
    if kit_(f)<[10,1] or not (job/'texture.js').exists():
        raise SystemExit('Cần bộ dựng 10.1 có texture.js và page.html tương ứng.')
    plans={}
    for item in o.items:
        key,_,path=item.partition('=')
        if not path or not re.fullmatch('[a-z][a-z0-9_-]*',key) or key in plans:
            raise SystemExit('Mỗi ảnh cần tên riêng dạng can=tep.png. Kiểm tra '+item)
        src=Path(path)
        if not src.is_file():raise SystemExit(f'Không thấy {src}')
        try:
            with Image.open(src) as im:
                ext={'JPEG':'.jpg','PNG':'.png','WEBP':'.webp'}.get(im.format)
                if not ext or getattr(im,'is_animated',False):raise ValueError('cần PNG, JPEG hoặc WebP tĩnh')
                im.verify()
        except (OSError,ValueError,SyntaxError) as e:raise SystemExit(f'Ảnh {src} không hợp lệ ({e})')
        dst=job/f'texture-{key}{ext}'
        prev=f.get('textures',{}).get(key)
        if (prev and prev!=dst.name) or (dst.exists() and dst.read_bytes()!=src.read_bytes()):
            raise SystemExit(f'Đã có ảnh khác cho {key}. Đặt tên mới để giữ lại bản cũ.')
        plans[key]=(src,dst)
    for key,(src,dst) in plans.items():
        if not dst.exists():shutil.copyfile(src,dst)
        f.setdefault('textures',{})[key]=dst.name
        print(f'Ảnh minh họa {key} ở {dst.name}')
    (job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8')

def write_scenes(job,cap,so=()):
    p=job/'canh.md'
    if p.exists():return
    p.write_text('# Bảng cảnh\n\n- Số trong lời đọc: '+('; '.join(so) or 'không có')+'\n- Số trên ảnh shop: \n- Bố cục, chỗ đổi địa điểm (giây): \n- Bối cảnh trước và sau thao tác: \n- Mục tiêu và hành động ngay khung đầu: \n- Điểm xuất phát, điểm dừng, chỗ chạm và nhả vật: \n- Bạn diễn: \n- Cú nhấn (giây, trong khoảng nghỉ): \n\n| Giây | Lời | Mắt, chân và tay làm gì | Đồ vật, bối cảnh, bạn diễn thay đổi ra sao | Máy, cận cảnh | Tiếng |\n| --- | --- | --- | --- | --- | --- |\n'+''.join(f'| {a:.2f} | {v} |  |  |  |  |\n' for a,v in cap),'utf-8')
def write_words(job):
    f=film(job);T=json.loads((job/'timeline.json').read_text('utf-8'));script=job/'script.txt'
    text=script.read_text('utf-8-sig') if script.exists() else ' '.join(w['w'] for w in T['words'])
    words,ratio=align(text,T['words'],T['duration']);cap=captions(words);P=pauses(pcm(job/f['voice']))
    J=lambda v:json.dumps(v,ensure_ascii=False)
    write_scenes(job,cap,numbers(text));(job/'words.js').write_text('// Sinh bởi film.py words: chữ theo script.txt, giây theo timeline.json. Được sửa tay CAP để ngắt câu đẹp hơn.\n'
      f"export const D={f['duration']}\nexport const WORDS={J(words)}\nexport const CAP=[\n"+',\n'.join(' '+J(c) for c in cap)+f'\n]\nexport const PAUSES={J(P)}\n'
      "const plain=w=>w.toLowerCase().replace(/[^\\p{L}\\p{N}]/gu,'')\n"
      "// at('cổ tay') = giây bắt đầu của cụm từ; at('cổ tay',2) = lần thứ hai\n"
      "export function at(v,n=1){const p=v.split(/\\s+/).map(plain);for(let i=0;i<=WORDS.length-p.length;i++)if(p.every((w,j)=>plain(WORDS[i+j][2])===w)&&--n===0)return WORDS[i][0];throw Error('Không có trong lời đọc: '+v)}\n",'utf-8')
    print(f"{f['duration']} s, {len(words)} từ, kịch bản khớp voice {ratio:.0%}"+('  <- thấp, kiểm tra đúng cặp script và voice chưa' if ratio<.8 else ''))
    if not script.exists():print('Chưa có script.txt: phụ đề đang lấy từ máy nghe nên có thể sai tên hàng và thiếu dấu câu. Chép kịch bản vào script.txt rồi chạy lại words.')
    for a,v in cap:print(f'  {a:6.2f}  {v}')
    for t,v,n in names(text,T['words']) if script.exists() else []:print(f'NGHE LẠI  giây {t:.1f}: kịch bản ghi "{v}", máy nghe "{n}". Giọng đọc sai thì báo người dùng.')
    so=numbers(text)
    if so:print('SO VỚI ẢNH SHOP  '+'; '.join(so)+'. Mở từng ảnh, ghi số in trên đó vào dòng "Số trên ảnh shop" của canh.md. Lệch nhau thì hỏi người dùng trước khi vẽ.')
    print('Khoảng nghỉ (chỗ đặt cú nhấn lớn):',' '.join(f'{a}-{b}' for a,b in P if b-a>=.2) or 'không có')
# ---------- ảnh bìa theo nội dung. Giữ mã đã chọn tay để còn dựng lại dự án cũ.
CONTENT='noi-dung'
COVERS=[CONTENT,*'co-ban xuan he thu dong tet valentine 8-3 30-4 1-6 trung-thu 20-10 halloween black-friday noel sale sale-luong-ve flash-sale'.split()]
POSES={'hoi':['suy','ke','nho','ngac','cam'],'ke':['cam','khoe','om','hai','khen','chi','moi'],'khac':['dung']}   # tiêu đề hỏi / tiêu đề kể / chỉ khi chọn tay
def cover_theme(value):
    if (value or '').strip().lower() in ('','auto',CONTENT,'nội dung'):return CONTENT
    from core.covers import theme
    try:return theme(value)
    except ValueError as e:raise SystemExit(str(e))

def cover_opening(job):
    """Ưu tiên câu hỏi hoặc cụm hoàn chỉnh ở đoạn mở đầu. Chỉ lấy chữ có trong lời phim."""
    src=job/'script.txt'
    speech=src.read_text('utf-8-sig') if src.exists() else ''
    if not speech.strip():
        speech=' '.join(x['w'] for x in json.loads((job/'timeline.json').read_text('utf-8'))['words'])
    opening=' '.join(speech.split()[:30])
    sentences=re.split(r'(?<=[.?!…])\s+',opening)
    questions=[s for s in sentences[:2] if 4<=len(s)<=42 and s.endswith('?')]
    if questions:return questions[0]
    first=sentences[0].rstrip('.…')
    if len(first)<=40:return first
    phrases=[s.strip() for s in re.split(r'[,;:]\s+',first) if 9<=len(s.strip())<=40]
    if phrases:return phrases[0]
    return first[:41].rsplit(' ',1)[0].rstrip(' ,;:')

def cover_plan(job,f,theme=None):
    c=f.get('cover') or {};k=cover_theme(theme or c.get('theme'))
    title=c.get('title') or '';note=[]
    if not title.strip():
        title=cover_opening(job)
        if not title:raise SystemExit('Thiếu lời mở đầu. Đặt cover.title trong film.json.')
        note.append('đang dùng lời mở đầu. Kiểm tra câu hỏi trên bìa có được giải đáp trong phim, chỉnh bằng cover --title nếu cần.')
    if re.match('sale|flash|black',k):note.append(f'bìa {k} ghi khuyến mãi, chỉ giữ khi sản phẩm đang giảm giá thật. Không có thì đổi --theme noi-dung.')
    # dáng tay, phía đứng và khung cảnh đổi theo từng phim, các phim của một sản phẩm không trùng nhau
    n=order(job);hoi='?' in title;L=POSES['hoi' if hoi else 'ke']
    side=c.get('side') or (1 if n%2 else -1);da=poses_used(job);ten=stem(job);cung=[p for k_,p in da.items() if stem(Path(k_))==ten]   # dáng ít dùng nhất đi trước, một sản phẩm không lặp dáng
    xep=sorted(range(len(L)),key=lambda i:(cung.count(L[i]),list(da.values()).count(L[i]),(i-n)%len(L)));cu=poses_used(job,True).get(job.name);pose=c.get('pose') or (cu if cu in L else L[xep[0]])   # giao lại phim cũ thì giữ dáng bìa đã duyệt
    if c.get('pose') and c['pose'] in cung:note.append(f"dáng bìa '{c['pose']}' đã dùng cho phim khác cùng sản phẩm; bỏ cover.pose cố định để tự xoay vòng.")
    thu=([] if c.get('side') else [(pose,-side)])+([] if c.get('pose') else [(L[i],z) for i in xep if L[i]!=pose for z in ((side,) if c.get('side') else (side,-side))])
    if pose not in {x for v in POSES.values() for x in v}:raise SystemExit(f'Không có dáng {pose}. Có: '+', '.join(dict.fromkeys(x for v in POSES.values() for x in v)))
    badge=c.get('badge','' if k==CONTENT else None)
    if badge is not None:badge=badge.replace('|','\n')
    photo=c.get('photo') or next(iter(f['photos']));return dict(theme=k,pose=pose,side=side,thu=thu,scene=c['scene'] if 'scene' in c else n%4,title=title.replace('|','\n'),sub=c.get('sub',''),badge=badge,look=c.get('look') or f.get('look') or 'nam-o-nha',photo=photo),note
BIA='.cover-v9.json'                                              # dáng tay của các bìa đã làm, để chia đều
def poses_used(job,ca_no=False):p=job.parent/BIA;d=json.loads(p.read_text('utf-8')) if p.exists() else {};ca_no or d.pop(job.name,0);return d
def keep_pose(job,pose):(job.parent/BIA).write_text(json.dumps({**poses_used(job),job.name:pose},ensure_ascii=False,indent=1),'utf-8')
def make_covers(job,plans):
    f=film(job)
    with tempfile.TemporaryDirectory() as t:                       # vẽ trong thư mục tạm nên dự án làm từ bản cũ cũng có bìa
        d=Path(t);plans=list(plans)
        local=(job/'cover.js').read_text('utf-8') if (job/'cover.js').exists() else ''
        own='choHuyHieu(ve,' in local and (CONTENT in local or all(p['theme']!=CONTENT for p in plans))
        for x in [*(FILM/'lib').glob('*.js'),FILM/'lib/page.html']:shutil.copy2(job/x.name if own and (job/x.name).exists() else x,d/x.name)
        (d/'story.js').write_text("export * from './cover.js'",'utf-8');L={}
        for i,(k,v) in enumerate(f['photos'].items()):L[k]=f'anh{i}'+Path(v).suffix;shutil.copy2(job/v,d/L[k])
        (d/'film.json').write_text(json.dumps({'photos':L,'kit':kit_(f),'tone':f.get('tone','fresh'),'sharpen':f.get('sharpen',True)}),'utf-8')
        with Page(d) as pg:
            for p in plans:
                r=pg.evaluate("p=>{const r=lib.cover(q,{...p,badge:p.badge??undefined,img:photos[p.photo]});return [r,c.toDataURL('image/jpeg',.95)]}",p);yield p,r[0],base64.b64decode(r[1].split(',')[1])
def cover(o):
    f=film(o.job)
    if any(v is not None for v in (o.title,o.sub,o.theme,o.pose,o.side,o.scene,o.badge)):
        c=f.setdefault('cover',{})
        for k in ('title','sub','theme'):
            if getattr(o,k):c[k]=getattr(o,k).replace('|','\n')
        for k in ('pose','side','scene','badge'):
            if getattr(o,k) is not None:c[k]=getattr(o,k)
        cover_plan(o.job,f);(o.job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8')
    p,note=cover_plan(o.job,f);d=o.job/'xem';d.mkdir(exist_ok=True)
    if o.sheet:
        w=360;h=640;S=Image.new('RGB',(4*w,h),'#171226')
        variants=[(p['pose'],p['side']),*p['thu']]
        plans=[{**p,'scene':i,'pose':variants[i%len(variants)][0],'side':variants[i%len(variants)][1]} for i in range(4)]
        for i,(q,r,b) in enumerate(make_covers(o.job,plans)):
            S.paste(Image.open(io.BytesIO(b)).resize((w,h),1),(i*w,0))
            ImageDraw.Draw(S).text((i*w+8,6),f"{q['scene']} · {r['pose']} · {r['side']}",fill='white',stroke_width=2,stroke_fill='black',font_size=19)
        S.save(d/'bia-4-canh.jpg',quality=92);print(d/'bia-4-canh.jpg');return
    (_,r,b),=make_covers(o.job,[p]);(d/'bia.jpg').write_bytes(b);keep_pose(o.job,r['pose']);print(d/'bia.jpg',f"loại {p['theme']}, vai {p['look']}, dáng {r['pose']}")
    if p['badge']!='' and not r['badge']:note.append('không còn chỗ trống cho huy hiệu nên đã bỏ. Muốn có thì rút tiêu đề còn một dòng hoặc đổi --pose.')
    if r['titleSize']<120:note.append('tiêu đề dài nên chữ nhỏ, rút cụm nhấn còn dưới 20 ký tự.')
    for n in note:print('XEM ',n)
# ---------- chọn vai: nam và nữ thay phiên, một sản phẩm không lặp phong cách
CAST=json.loads((FILM/'cast.json').read_text('utf-8'));HISTORY='.cast-v9.json'   # nằm cạnh các dự án
def past(d):return json.loads((d/HISTORY).read_text('utf-8')) if (d/HISTORY).exists() else []
def count(text,words):t=' '.join(re.findall(r'\w+',text.lower().replace('_',' ')));return sum(len(re.findall(rf'(?<!\w){re.escape(w.replace("_"," "))}(?!\w)',t)) for w in words)
def choose(text,product,history,who=None,look=None):
    """Trả về mã phong cách và lý do. Giới tính theo sản phẩm nếu lời nói rõ, còn lại đổi vai so với phim gần nhất."""
    L=CAST['looks']
    if look:
        if look not in L:raise SystemExit(f'Không có phong cách {look}. Có: '+', '.join(L))
        return look,'chỉ định'
    if who:why='chỉ định vai'
    else:
        folder=product.lower().replace('_',' ').replace('viet nam','').replace('việt nam','')   # tên thư mục hay không dấu: Giay_Nu, Sua_Rua_Mat_Nam
        n={k:count(text,v['only'])+5*bool(count(folder,v['folder'])) for k,v in CAST['people'].items()}
        if n['nam']!=n['nu']:who=max(n,key=n.get);why='lời đọc nhắm tới '+('nam' if who=='nam' else 'nữ')
        else:who='nu' if history and history[-1]['look'].startswith('nam') else 'nam';why='đổi vai so với phim gần nhất' if history else 'phim đầu tiên'
    mine=[k for k in L if k.startswith(who+'-')];same=[h['look'] for h in history if h['product']==product];recent=[h['look'] for h in history if h['look'] in mine]
    fit={k:count(text,L[k]['for']) for k in mine};last=lambda k:max((i for i,x in enumerate(recent) if x==k),default=-1)
    return min(mine,key=lambda k:(same.count(k),not fit[k] and not L[k].get('plain'),recent[-1:]==[k],-min(fit[k],3),last(k))),why
def setting(job):
    """Dòng đầu của story.js: bối cảnh, mở đầu, bạn diễn. Phim sau của cùng sản phẩm đọc nó để làm khác đi."""
    p=job/'story.js';v=p.read_text('utf-8').split('\n',1)[0] if p.exists() else ''
    return v[2:].strip() if v.startswith('//') and '<' not in v else ''
def assign(job,product,who=None,look=None):
    if not (job/'cast.js').exists():raise SystemExit('Dự án này làm từ bộ khung cũ, chưa có hai nhân vật. Tạo dự án mới bằng film.py new.')
    H=[h for h in past(job.parent) if h['job']!=job.name];s=job/'script.txt';text=s.read_text('utf-8') if s.exists() else ' '.join(w['w'] for w in json.loads((job/'timeline.json').read_text('utf-8'))['words'])
    pick,why=choose(text+' '+product,product,H,who,look);f=film(job);f.update(look=pick,product=product);(job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8')
    (job.parent/HISTORY).write_text(json.dumps(H+[{'job':job.name,'product':product,'look':pick}],ensure_ascii=False,indent=1),'utf-8');print(f"Vai: {pick} ({CAST['looks'][pick]['name']}), {why}. Đổi bằng: film.py cast JOB --look MÃ")
    before=[h for h in H if h['product']==product]
    if before:print('Cùng sản phẩm đã có, phim này phải khác bối cảnh, cảnh mở đầu và bạn diễn:')
    for h in before:print(f"  {h['job']} ({h['look']})",setting(job.parent/h['job']))
def cast(o):
    if o.sheet:
        with tempfile.TemporaryDirectory() as t:
            d=Path(t)
            for f in [*(FILM/'lib').glob('*.js'),FILM/'lib/page.html']:shutil.copy2(f,d/f.name)
            shutil.copy2(FILM/'looks.js',d/'story.js');(d/'film.json').write_text('{"photos":{}}','utf-8')
            with Page(d) as pg:L=[(k,frame(pg,i+.5)) for i,k in enumerate(pg.evaluate('lib.IDS'))]
        w=330;h=430;S=Image.new('RGB',(6*w,-(-len(L)//6)*h))
        for i,(k,b) in enumerate(L):S.paste(Image.open(io.BytesIO(b)).crop((0,260,1080,1667)).resize((w,h),1),(i%6*w,i//6*h))
        out_=ROOT/'output/comparisons/science-v9-nhan-vat.jpg';out_.parent.mkdir(parents=True,exist_ok=True);S.save(out_,quality=90);print(out_);return
    if o.job:assign(o.job,film(o.job).get('product') or o.job.name,o.who,o.look)
    else:
        for h in past(ROOT/'projects/science')[-20:]:print(f"{h['look']:14} {h['job']}  [{h['product']}]  {setting(ROOT/'projects/science'/h['job'])}")
# ---------- nhạc nền: đổi bài theo từng phim, các phim của một sản phẩm không trùng bài
NHAC=['melodic','energetic','relaxed']                            # vòng xoay tự động = nhạc nền số 1, 2, 3 người dùng đã chọn
NHAC_THEM=['nang-som','buoc-nhay','quan-ca-phe','chuong-tuyet','sang-xuan']   # chưa được duyệt: chỉ dùng khi người dùng gọi đích danh
def song(name):
    if name in('none','khong','off'):return 'none'
    if name in('1','2','3'):name=NHAC[int(name)-1]
    for p in (ROOT/'assets/music',ROOT/'papercraft/kit/music',SKILL/'assets/music'):
        if (p/f'{name}.mp3').exists():return (p/f'{name}.mp3').relative_to(ROOT).as_posix()
    raise SystemExit(f'Không có bài {name}. Có: none, '+', '.join([*NHAC,*NHAC_THEM]))
def stem(job):return re.sub(r'-?\d*$','',job.name)
def order(job):ten,so=re.match(r'(.*?)-?(\d*)$',job.name).groups();return zlib.crc32(ten.encode())+int(so or 0)
def ready():return [n for n in NHAC if any((p/f'{n}.mp3').exists() for p in (ROOT/'assets/music',ROOT/'papercraft/kit/music',SKILL/'assets/music'))]   # relaxed.mp3 là tệp của người dùng, không nằm trong repo
def pick_song(job):co=ready();return song(co[order(job)%len(co)])
def new(o):
    from core.covers import request
    job=o.job;voice=o.voice.resolve()
    card={**request(None,o.cover_title,o.cover_sub),'theme':cover_theme(o.cover)}
    if job.exists() and any(job.iterdir()):raise SystemExit(f'{job} đã có tệp. Chọn tên khác.')
    items=[(m[1],Path(m[2])) if (m:=re.match(r'([a-z][a-z0-9]*)=(.+)',p)) else ('product' if i==0 else f'product{i+1}',Path(p)) for i,p in enumerate(o.product)]
    for f in [voice,*(f for _,f in items),*(x for x in (o.script,o.timeline) if x)]:
        if not f.is_file():raise SystemExit(f'Không thấy {f}')
    job.mkdir(parents=True,exist_ok=True);photos={};src={'voice':voice}
    for f in [*(FILM/'lib').glob('*.js'),FILM/'lib/page.html',FILM/'starter/cues.py']:shutil.copy2(f,job/f.name)
    if voice.suffix.lower()=='.wav':shutil.copy2(voice,job/'voice.wav')
    else:run('ffmpeg','-v','error','-y','-i',voice,'-c:a','pcm_s16le',job/'voice.wav')
    if o.script:src['script']=o.script;(job/'script.txt').write_text(o.script.read_text('utf-8-sig').strip()+'\n','utf-8')
    # Chờ có lời đọc rồi mới chọn hoạt động và bối cảnh, kể cả khi chỉ nhận voice.
    if o.timeline:shutil.copy2(o.timeline,job/'timeline.json')
    else:run(sys.executable,ROOT/'pipeline/transcribe.py',job,'--summary-only')
    loi=(job/'script.txt').read_text('utf-8') if o.script else ' '.join(
        w['w'] for w in json.loads((job/'timeline.json').read_text('utf-8'))['words'])
    vi=suggest(loi)[1]
    bo=pick_kieu(loi,kieu_past(job.parent,job.name),order(job),o.layout)
    ten=bo['khung']
    shutil.copy2(starter(ten),job/'story.js')
    from pipeline.prepare_product import prepare_video_cutout
    for name,path in items:
        src[name]=path;prepare_video_cutout(path,job/f'{name}.png');photos[name]=f'{name}.png'
        big=Image.open(job/f'{name}.png').convert('RGBA').getchannel('A').point(lambda v:255*(v>24)).getbbox();big=max(big[2]-big[0],big[3]-big[1]) if big else 0
        if big<500:print(f'XEM  ảnh {path.name}: món hàng chỉ dài {big} px, phóng to sẽ vỡ. Xin ảnh lớn hơn, hoặc đừng cho lên gần kín khung.')
    x=pcm(job/'voice.wav');n=math.ceil((len(x)/16000+.15)*FPS)
    (job/'film.json').write_text(json.dumps({'version':KITV[0],'kit':KITV,'tone':getattr(o,'tone','fresh'),'layout':ten,'name':job.name,'duration':round(n/FPS,3),'frames':n,'voice':'voice.wav','music':song(o.music) if o.music else pick_song(job),'photos':photos,**({'cover':card} if card else {})},ensure_ascii=False,indent=1),'utf-8')
    sources={k:{'path':str(v),'sha256':file_sha256(Path(v))} for k,v in src.items()}
    sources['voice']['localSha256']=file_sha256(job/'voice.wav')
    (job/'sources.json').write_text(json.dumps(sources,ensure_ascii=False,indent=1),'utf-8')
    write_words(job);assign(job,o.product_id or voice.parent.name,o.who,o.look);set_kieu(job,bo);print('Dự án:',job);print('Bộ kiểu: '+', '.join(f'{a}={b}' for a,b in bo.items())+'. Đổi bằng film.py kieu JOB chu=nhan ...')
    cung=[h['job'] for h in kieu_past(job.parent,job.name) if h['product']==film(job).get('product')]
    if cung:print(f'NHẮC  sản phẩm này đã có {len(cung)} phim ('+', '.join(cung)+'). TikTok tính nhiều video gần giống trong 7 ngày là nội dung lặp: mỗi sản phẩm nên một phim, phim thứ hai phải khác góc kể và khác bộ kiểu.')
    print(f'Bố cục: {ten}, {LAYOUTS[ten]}.'+(' Lời đọc nhắc: '+', '.join(dict.fromkeys(vi))+'.' if vi and not o.layout else '')+' Đổi bằng film.py layout JOB TÊN')
    if ten=='tuong-tac':print('Viết đường đi và chỗ chạm vật riêng theo công dụng món hàng. Kệ và cửa sổ chỉ là bài tập mẫu.')
    if ten=='rot-nuoc':print('Thay máy, cốc, ảnh sản phẩm và động tác theo lời đọc. Hiệu ứng nước trong bản mẫu chỉ để thử hai tay.')
    print('Bìa theo nội dung phim. Chọn câu mở đã được giải đáp bằng film.py cover JOB --title "DẪN|NHẤN".' if card['theme']==CONTENT else f"Bìa đã chọn: {card['theme']}")

# ---------- trình duyệt
class Page:
    def __init__(s,job):
        fonts=ROOT/'papercraft/kit/fonts';extra={'/font.ttf':fonts/'BVPSub.ttf','/title.ttf':fonts/'Baloo2-ExtraBold.ttf'}
        class H(http.server.SimpleHTTPRequestHandler):
            extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}  # Windows registry may say text/plain
            def log_message(self,*a):pass
            def translate_path(self,p):return str(extra.get(p.split('?')[0]) or super().translate_path(p))
        # Chrome tải các mô-đun cảnh, ảnh và font gần như đồng thời khi dựng nhiều phần.
        class Server(http.server.ThreadingHTTPServer):
            request_queue_size=64
        s.srv=Server(('127.0.0.1',0),functools.partial(H,directory=str(job)));threading.Thread(target=s.srv.serve_forever,daemon=True).start()
    def __enter__(s):
        from playwright.sync_api import sync_playwright
        chrome=next((c for c in (os.environ.get('CHROME_PATH'),'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/opt/pw-browsers/chromium') if c and Path(c).exists()),None)
        s.pw=sync_playwright().start();s.b=s.pw.chromium.launch(**({'executable_path':chrome} if chrome else {}));s.p=s.b.new_page();s.errors=[]
        s.p.on('pageerror',lambda e:s.errors.append(str(e)));s.p.goto(f'http://127.0.0.1:{s.srv.server_port}/page.html')
        try:s.p.wait_for_function('window.ready||window.failed',timeout=30000);bad=s.p.evaluate('window.failed')
        except Exception as e:bad=s.errors or e
        if bad:s.__exit__();raise SystemExit(f'story.js không chạy: {bad}')
        return s.p
    def __exit__(s,*a):s.b.close();s.pw.stop();s.srv.shutdown();s.srv.server_close()
def frame(pg,t,mode='draw'):
    call={'draw':'lib.draw(q,t)','clean':'lib.draw(q,t,true)','final':'lib.expose(q,t,4)'}[mode]
    return base64.b64decode(pg.evaluate("t=>{"+call+";return c.toDataURL('image/jpeg',.95)}",t).split(',')[1])
def lanes():return max(1,min(4,(os.cpu_count() or 2)//(1 if (os.cpu_count() or 2)<=4 else 2)))
def _stills(a):
    job,times,mode,w=a
    with Page(job) as pg:
        L=[]
        for t in times:
            b=io.BytesIO();Image.open(io.BytesIO(frame(pg,t,mode))).resize((w,w*16//9),1).save(b,'JPEG',quality=90);L.append((t,b.getvalue()))
        return L
def stills(job,times,mode='draw',w=330):
    n=min(lanes(),max(1,len(times)//4))
    with ProcessPoolExecutor(n) as p:return sorted((x for L in p.map(_stills,[(job,times[i::n],mode,w) for i in range(n)]) for x in L),key=lambda x:times.index(x[0]))
def tile(items,path,w,guide=False):
    cols=min(len(items),max(1,1980//w));h=w*16//9;S=Image.new('RGB',(cols*w,-(-len(items)//cols)*h));k=w/1080
    for i,(t,b) in enumerate(items):
        x,y=i%cols*w,i//cols*h;S.paste(Image.open(io.BytesIO(b)),(x,y));d=ImageDraw.Draw(S,'RGBA')
        if guide:                                                   # vùng TikTok che khi có gắn giỏ hàng (một dòng mô tả)
            for r in ((0,0,1080,252),(0,1108,1080,1920),(840,360,1080,1108)):d.rectangle((x+r[0]*k,y+r[1]*k,x+r[2]*k-1,y+r[3]*k-1),fill=(255,40,60,70))
        d.rectangle((x,y,x+58,y+15),fill=(0,0,0,200));d.text((x+4,y+2),f'{t:.2f}s',fill='white')
    path.parent.mkdir(exist_ok=True);S.save(path,quality=88);print(path)
def sheet(o):
    D=film(o.job)['duration'];a,b=o.range or (0,D);step=o.every or (max(.5,(b-a)/24) if not o.times else 0)
    times=o.times or [round(min(D-.01,a+i*step),3) for i in range(int((b-a)/step+.001)+1)]
    if len(times)>72:raise SystemExit('Tối đa 72 khung một bảng. Chia nhỏ bằng --range.')
    w=o.width or (1080 if len(times)==1 else 495 if len(times)<=4 else 330 if len(times)<=24 else 220)
    tile(stills(o.job,times,'final' if o.blur else 'draw',w),o.job/'xem'/(o.out+'.jpg'),w,o.guide)

# ---------- soát
JUMP,STILL,IDLE,XOE=90,1.2,26,1.1                    # px một khung, giây, px
OWN={p.name for p in (FILM/'lib').glob('*.js')}|{'words.js'}
def shingles(d):
    """Mã cảnh riêng của một dự án, cắt thành các đoạn 40 ký tự để so trùng."""
    s=set()
    for p in d.glob('*.js'):
        if p.name in OWN or p.name in ('kit.js','scenes.js'):continue
        v=re.sub(r'\s+','',re.sub(r'^\s*(import|//|export (?:const )?DRAFT).*$','',p.read_text('utf-8'),flags=re.M));s|={v[i:i+40] for i in range(len(v)-39)}
    return s
PROBE="""async()=>{const F=__F__,fr=[],txt={},cart=[],keys={},cv=document.createElement('canvas');cv.width=cv.height=2;const g=cv.getContext('2d');globalThis.__cart=cart;const flat=a=>Array.isArray(a)?a.flat(9):[a]
 globalThis.__key=a=>{for(let i=0;i<a.length;i++){if(i&&!(a[i][0]>a[i-1][0]))keys[`${+a[i-1][0].toFixed(2)} rồi ${+a[i][0].toFixed(2)}`]??=now;if(flat(a[i][1]).some(v=>typeof v==='number'&&isNaN(v)))keys['giá trị không phải số ở mốc '+a[i][0].toFixed(2)]??=now}}
 const P=CanvasRenderingContext2D.prototype,f=P.fillText;let now=0,on=false,dangVe=false
 // chữ vẽ trong cảnh: chỉ nhớ chữ đang đứng yên mà bị mép khung cắt. Ảnh vẽ đè sau khi đã vẽ mặt: tính phần mặt bị che
 const box=(M,X,Y)=>{const p=[[X[0],Y[0]],[X[1],Y[0]],[X[0],Y[1]],[X[1],Y[1]]].map(([x,y])=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f]);return [Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]}
 const canh={},che=[],lop=[],dau=[],di=[],dI=P.drawImage;let hien=[],trong=[]
 const anh=Object.create(null),names=new Map(Object.entries(globalThis.photos||{}).map(([k,im])=>[im,k]))
 const textures=Object.create(null),textureNames=new Map(),tagged=new Set()
 for(const [k,im] of Object.entries(globalThis.textures||{})){textureNames.set(im,k);textures[k]=new Set()}
 P.drawImage=function(im,...a){
  if(dangVe&&this.globalAlpha>.05&&textureNames.has(im))textures[textureNames.get(im)].add(now)
  if(dangVe&&im instanceof HTMLImageElement&&this.globalAlpha>.6){
   const W=im.naturalWidth,H=im.naturalHeight,[x,y,w=W,h=H]=a.length===8?a.slice(4):a
   const m=this.getTransform(),b=box(m,[x,x+w],[y,y+h]),name=names.get(im)
   if(name&&globalThis.productScale&&b[2]>0&&b[0]<1080&&b[3]>0&&b[1]<1920){
    const k=productScale(this,im,a)
    if(k>(anh[name]?.scale||0)){
     const size=[Math.round(Math.abs(w)*Math.hypot(m.a,m.b)),Math.round(Math.abs(h)*Math.hypot(m.c,m.d))]
     if(size[0]&&size[1])anh[name]={source:[W,H],crop:a.length===8?a.slice(2,4).map(Math.abs):[W,H],display:size,scale:k,at:+now.toFixed(3)}
    }
   }
   for(const M of __mat){const f=box(M,[-125,125],[-45,150]),A=(f[2]-f[0])*(f[3]-f[1]);if(f[2]<60||f[0]>1020||A<9000)continue;const o=Math.max(0,Math.min(b[2],f[2])-Math.max(b[0],f[0]))*Math.max(0,Math.min(b[3],f[3])-Math.max(b[1],f[1]))/A;if(o>.5)che.push([now,+o.toFixed(2)])}
  }
  return dI.call(this,im,...a)
 }
 P.fillText=function(v,x,y,w){if(dangVe&&this.globalAlpha>.6&&String(v).trim().length>2){const M=this.getTransform(),m=this.measureText(v),W=Math.min(w||1e9,m.width),l=this.textAlign==='center'?x-W/2:x,b=box(M,[l,l+W],[y,y]),cao=Math.hypot(M.b,M.d)*parseFloat(this.font.match(/([0-9.]+)px/)?.[1]||0);if(cao>22&&b[1]>120&&b[1]<1800&&b[2]-b[0]>40&&((b[0]<-8&&b[2]>120)||(b[2]>1088&&b[0]<960)))(canh[v]??=[]).push([now,b[0],b[2]]);if(cao>34&&b[0]>-40&&b[2]<1120&&b[1]>120&&b[1]<1800)trong.push(String(v))}
  if(on&&this.globalAlpha>.5&&/minh họa/i.test(String(v)))tagged.add(now)
  if(on&&this.globalAlpha>.5)hien.push(String(v));if(on&&this.globalAlpha>.5){const m=this.getTransform(),M=this.measureText(v),W=Math.min(w||1e9,M.width),l=this.textAlign==='center'?x-W/2:x,X=[m.a*l+m.c*y+m.e,m.a*(l+W)+m.c*y+m.e],Y=m.b*x+m.d*y+m.f,e=txt[v]??={t:now,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};e.x0=Math.min(e.x0,...X);e.x1=Math.max(e.x1,...X);e.y0=Math.min(e.y0,Y);e.y1=Math.max(e.y1,Y)}return f.call(this,v,x,y,w)}
 // Xét riêng từng đoạn theo máy quay. Khung đo 2×2 vẫn dùng hệ tọa độ phim 1080×1920.
 globalThis.__armScreen=(q,x,y,k,j)=>{
  if(q.globalAlpha<=.05)return [false,false]
  const m=q.getTransform()
  const [A,E,W]=[j.A,j.E,j.W].map(([a,b])=>m.transformPoint({x:x+k*a,y:y+k*b}))
  const visible=(a,b)=>Math.max(a.x,b.x)>=0&&Math.min(a.x,b.x)<1080&&Math.max(a.y,b.y)>=0&&Math.min(a.y,b.y)<1920
  return [visible(A,E),visible(E,W)]
 }
 try{for(let i=0;i<F;i++){now=i/30;globalThis.__arm=[];globalThis.__mat=[];globalThis.__leg=[];globalThis.__ride=[];globalThis.__world=[];trong=[];dangVe=true;lib.draw(g,now,true);dangVe=false;if(__arm.length)fr.push([i,__arm]);if(__leg.length)di.push([i,__leg.at(-1),__ride.at(-1)||null,__world.at(-1)??null]);on=true;hien=[];globalThis.__head=[];lib.letters(g,now);on=false;if(__head.length)dau.push(i);if(i%3===0)lop.push([now,[...new Set(hien)],[...new Set(trong)].filter(v=>!hien.includes(v))])}}catch(e){return {error:'giây '+now.toFixed(2)+': '+(e.stack||e)}}finally{P.fillText=f;P.drawImage=dI;globalThis.__mat=undefined;globalThis.__armScreen=undefined;globalThis.__arm=undefined;globalThis.__key=undefined;globalThis.__head=globalThis.__leg=globalThis.__ride=globalThis.__world=undefined}
 // Đọc lặp trên cùng một bộ vẽ CPU. Chrome có thể đổi GPU sang CPU sau hai lần lấy ảnh và làm lệch màu.
 const auditCanvas=document.createElement('canvas');auditCanvas.width=1080;auditCanvas.height=1920
 const stable=auditCanvas.getContext('2d',{alpha:false,willReadFrequently:true})
 const shot=t=>{lib.draw(stable,t);const d=stable.getImageData(0,0,1080,1920).data;let h=0;for(let i=0;i<d.length;i+=97)h=(h*31+d[i])|0;return h},A=[.13,.47,.81].map(u=>u*F/30),a=A.map(shot),b=[...A].reverse().map(shot).reverse()
 const ho=[];for(const [i] of di.filter((_,k)=>k%2===0)){q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.fillStyle='#ff00fe';q.fillRect(0,0,1080,1920);lib.draw(q,i/30,true);let n=0;for(const [x,y,w,h] of [[1,0,1,1920],[1078,0,1,1920],[0,1,1080,1],[0,1918,1080,1]]){const d=q.getImageData(x,y,w,h).data;for(let j=0;j<d.length;j+=4)if(d[j]>250&&d[j+1]<5&&d[j+2]>249)n++}if(n>12)ho.push(i/30)}
 for(const [k,frames] of Object.entries(textures))textures[k]={frames:frames.size,first:[...frames][0],last:[...frames].at(-1),unlabeled:[...frames].filter(t=>!tagged.has(t))}
 return {textures,anh,ho,canh,che,lop,dau,di,fr,txt,cart,keys,same:a.every((h,i)=>h===b[i]),draft:!!lib.DRAFT}}"""
# Chữ trên khung thật: dựng cả khung, vẽ lại riêng từng chữ để biết điểm nào đáng lẽ là chữ, rồi đếm điểm còn thấy và đo tương phản với nền sát mép chữ
READ="""async ([T,C])=>{const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const g=cv.getContext('2d',{willReadFrequently:true}),k=document.createElement('canvas');k.width=1080;k.height=1920;const e=k.getContext('2d',{willReadFrequently:true})
 const P=CanvasRenderingContext2D.prototype,f=P.fillText,out={},lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,lum=(d,i)=>.2126*lin(d[i])+.7152*lin(d[i+1])+.0722*lin(d[i+2]);let L=null
 P.fillText=function(v,x,y,w){if(L&&this.canvas===cv&&this.globalAlpha>.95&&typeof this.fillStyle==='string'&&String(v).trim().length>2){const M=this.getTransform(),cao=Math.hypot(M.b,M.d)*parseFloat(this.font.match(/([0-9.]+)px/)?.[1]||0);if(cao>22)L.push({v:String(v),x,y,w,M,cao,font:this.font,al:this.textAlign,bl:this.textBaseline,c:this.fillStyle,ls:this.letterSpacing})}return w===undefined?f.call(this,v,x,y):f.call(this,v,x,y,w)}
 const dI=P.drawImage,che=[];let nho=null;   // ở các giây C: nhớ điểm ảnh món hàng vẽ lên mặt, cuối khung đếm xem còn thấy bao nhiêu
 P.drawImage=function(im,...a){if(!nho||this.canvas!==cv||!(im instanceof HTMLImageElement)||!globalThis.__mat?.length)return dI.call(this,im,...a);const V=__mat.map(M=>{const p=[[-125,-45],[125,-45],[-125,150],[125,150]].map(([x,y])=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f]),X=p.map(v=>v[0]),Y=p.map(v=>v[1]),x=Math.max(0,Math.round(Math.min(...X))),y=Math.max(0,Math.round(Math.min(...Y))),w=Math.min(1080,Math.round(Math.max(...X)))-x,h=Math.min(1920,Math.round(Math.max(...Y)))-y;return w>60&&h>60?{x,y,w,h,a:g.getImageData(x,y,w,h).data}:null}).filter(Boolean);dI.call(this,im,...a);for(const v of V)nho.push({...v,b:g.getImageData(v.x,v.y,v.w,v.h).data})}
 for(const t of C){nho=[];globalThis.__mat=[];globalThis.__arm=[];lib.draw(g,t,true);const N=nho;nho=null;globalThis.__mat=undefined;const xa=(p,q,i)=>Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2]);let hon=0;for(const v of N){const d=g.getImageData(v.x,v.y,v.w,v.h).data;let n=0;for(let i=0;i<d.length;i+=16)if(xa(v.a,v.b,i)>24&&xa(v.b,d,i)<60)n++;hon=Math.max(hon,n*16/d.length)}che.push([t,+hon.toFixed(2)])}
 try{for(const t of T){L=[];globalThis.__arm=[];lib.draw(g,t);const N=L;L=null
  for(const a of N){e.setTransform(a.M);e.font=a.font;e.textAlign=a.al;e.textBaseline=a.bl;e.letterSpacing=a.ls||'0px';const m=e.measureText(a.v),W=Math.min(a.w||1e9,m.width),l=a.al==='center'?a.x-W/2:a.al==='right'?a.x-W:a.x,h=a.cao/Math.hypot(a.M.b,a.M.d)*.8,C=[[l,a.y-h],[l+W,a.y-h],[l,a.y+h],[l+W,a.y+h]].map(([x,y])=>[a.M.a*x+a.M.c*y+a.M.e,a.M.b*x+a.M.d*y+a.M.f]),X=C.map(p=>p[0]),Y=C.map(p=>p[1]);
   const x0=Math.max(0,Math.floor(Math.min(...X))-8),y0=Math.max(0,Math.floor(Math.min(...Y))-8),x1=Math.min(1080,Math.ceil(Math.max(...X))+8),y1=Math.min(1920,Math.ceil(Math.max(...Y))+8),w=x1-x0,H=y1-y0,rong=Math.max(...X)-Math.min(...X);if(w<30||H<16||w<rong*.5)continue
   e.save();e.setTransform(1,0,0,1,0,0);e.clearRect(x0,y0,w,H);e.restore();e.fillStyle=a.c;a.w===undefined?f.call(e,a.v,a.x,a.y):f.call(e,a.v,a.x,a.y,a.w);const s=e.getImageData(x0,y0,w,H).data,d=g.getImageData(x0,y0,w,H).data
   let n=0,ok=0,ref=0;const ring=[],R=4;for(let y=0;y<H;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3]>250){n++;if(n===1)ref=lum(s,i);if(Math.abs(s[i]-d[i])+Math.abs(s[i+1]-d[i+1])+Math.abs(s[i+2]-d[i+2])<110)ok++}
    else if(s[i+3]===0&&(x+y)%2===0){let gan=false;for(const [u,v] of [[R,0],[-R,0],[0,R],[0,-R]]){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<w&&Y<H&&s[(Y*w+X)*4+3]>250){gan=true;break}}if(gan)ring.push(lum(d,i))}}
   if(n<40||!ring.length)continue;ring.sort((a,b)=>a-b);const b=ring[ring.length>>1],tp=(Math.max(ref,b)+.05)/(Math.min(ref,b)+.05);(out[a.v]??=[]).push([t,+(ok/n).toFixed(2),+tp.toFixed(1),Math.round(a.cao)])}}}finally{P.fillText=f;P.drawImage=dI;globalThis.__mat=undefined}
 return {chu:out,che}}"""
def spans(T,least,gap=.12):
    """Các đoạn liền nhau dài từ `least` giây trong một dãy mốc."""
    L=[]
    for t in sorted(set(T)):
        if L and t-L[-1][1]<=gap:L[-1][1]=t
        else:L.append([t,t])
    return [x for x in L if x[1]-x[0]>=least]
def repeated(lop):
    """Cụm từ hai chữ trở lên có mặt trong ba dòng chữ khác nhau cùng lúc, kéo dài từ 0,4 giây."""
    H={}
    for t,V in lop:
        n={}
        for i,v in enumerate(V):
            w=[plain(x) for x in v.split() if plain(x)]
            for g in {' '.join(w[a:a+2]) for a in range(len(w)-1)}:n.setdefault(g,set()).add(i)
        for g,s in n.items():
            if len(s)>=3:H.setdefault(g,[]).append(t)
    return [(g,a,b) for g,T in H.items() for a,b in spans(T,.4)][:6]
def cut_text(canh,least=.7):
    """Chữ trong cảnh bị cắt mà gần như đứng yên (lệch dưới 60 px, vì máy luôn trôi nhẹ) suốt `least` giây."""
    L=[]
    for v,F in canh.items():
        n=round(least*FPS);T=[]
        for i in range(len(F)-n):
            X=[x[1] for x in F[i:i+n+1]]
            if F[i+n][0]-F[i][0]<least+.05 and max(X)-min(X)<60:T+=[x[0] for x in F[i:i+n+1]]
        L+=[(v,a,b) for a,b in spans(T,least-.01)]
    return L[:6]
def title_gaps(dau,most=.5):
    """Khoảng hở ngắn giữa hai tiêu đề: mắt thấy chữ chớp tắt. Hở dài hơn `most` giây là cố ý bỏ trống."""
    return [(a/FPS,(b-a-1)/FPS) for a,b in zip(dau,dau[1:]) if 1<b-a<=round(most*FPS)]
def middle(a):a=sorted(a);return a[len(a)//2]
def dim_text(chu,least):
    """Chữ thấy trọn mà tương phản với nền sát mép dưới `least`."""
    L=[(v,A[0][0],middle([a[2] for a in A if a[1]>=.9])) for v,A in chu.items() if sum(a[1]>=.9 for a in A)>=2]
    return [x for x in L if x[2]<least]
def hidden_text(chu,least=.75):
    """Chữ có mặt từ khoảng 0,7 giây mà phần lớn thời gian bị người, tay hay đồ vật che."""
    return [(v,A[0][0],middle([a[1] for a in A])) for v,A in chu.items() if len(A)>=3 and middle([a[1] for a in A])<least]
# ---------- phim này có trông giống phim gần đây không
VAN='.van-v9.json';LUC=[(i+.5)/24 for i in range(24)];CHUP=(.02,.97)
def van(job):
    """Dấu vân của một phim: mặt nhân vật đứng đâu, to cỡ nào ở 24 thời điểm, cùng hình mở và hình kết thu nhỏ, không kèm chữ."""
    D=film(job)['duration']
    with Page(job) as pg:
        M=pg.evaluate("""L=>L.map(t=>{globalThis.__mat=[];lib.draw(q,t,true);const m=globalThis.__mat.filter(m=>Math.hypot(m.a,m.b)>.12).at(-1);globalThis.__mat=undefined;return m?[Math.round(m.e),Math.round(m.f),+Math.hypot(m.a,m.b).toFixed(3)]:null})""",[u*D for u in LUC])
        A=[base64.b64encode(np.asarray(Image.open(io.BytesIO(frame(pg,u*D,'clean'))).convert('RGB').resize((36,64),1)).tobytes()).decode() for u in CHUP]
    return {'job':job.name,'mat':M,'anh':A,'kieu':{**KIEU_CU,**film(job).get('kieu',{})}}
def giong_mat(a,b):
    """Phần thời lượng mà người đứng cùng chỗ, cùng cỡ. Hai phim cùng không có mặt ở một lúc thì tính nửa điểm."""
    n=0
    for x,y in zip(a,b):
        if x is None or y is None:n+=.5*(x is None and y is None)
        else:n+=max(0,1-math.hypot(x[0]-y[0],x[1]-y[1])/380-abs(math.log(x[2]/y[2]))/.9)
    return n/len(a)
def giong_anh(a,b):
    I=[np.frombuffer(base64.b64decode(v),np.uint8).reshape(64,36,3)/255 for v in (a,b)];c=1-2.2*np.abs(I[0][::4,::4]-I[1][::4,::4]).mean()
    def canh(v):g=v.mean(-1);return np.stack([np.abs(np.diff(g,axis=1))[:60,:32],np.abs(np.diff(g,axis=0))[:60,:32]],-1).reshape(15,4,8,4,2).mean((1,3)).ravel()
    e,f=(canh(v)-canh(v).mean() for v in I);return .5*max(0,c)+.5*max(0,float(e@f/math.sqrt((e@e)*(f@f)+1e-9)))
def van_past(d,but=None):return [v for v in (json.loads((d/VAN).read_text('utf-8')) if (d/VAN).exists() else []) if v['job']!=but]
def van_cu():p=FILM/'van-cu.json';return json.loads(p.read_text('utf-8')) if p.exists() else []
MAT,ANH=.3,.42                                                     # đo trên 7 phim đã đăng: phim nào cũng có phim khác giống từ .35 (người), .36 (mở), .41 (kết); phim mẫu 9.9 cao nhất .19, .31, .29
def so_van(v,H):return [(h['job'],giong_mat(v['mat'],h['mat']),giong_anh(v['anh'][0],h['anh'][0]),giong_anh(v['anh'][1],h['anh'][1]),kieu_khac(v['kieu'],h['kieu'])) for h in H]
def trung(R):
    L=[]
    for j,m,a,b,k in R:
        ly=[x for x,on in ((f'người đứng cùng chỗ, cùng cỡ {m:.0%} thời lượng',m>MAT),(f'hình mở giống {a:.2f}',a>ANH),(f'hình kết giống {b:.2f}',b>ANH),(f'bộ kiểu chỉ khác {k} trên {len(KIEU)} mục',k<KHAC)) if on]
        if ly:L.append((j,ly))
    return L
def giong(o):
    v=van(o.job);H=van_past(o.job.parent,o.job.name);R=so_van(v,van_cu()+(H if o.all else H[-GAN:]))
    for j,m,a,b,k in sorted(R,key=lambda x:-x[1]):print(f'{j:28} người {m:.2f}  mở {a:.2f}  kết {b:.2f}  kiểu khác {k}/{len(KIEU)}')
    T=trung(R);[print('SỬA ',j+':','; '.join(ly)) for j,ly in T];print('KHÁC HẲN các phim gần nhất' if not T else 'CÒN GIỐNG')
def keep_van(job,v):(job.parent/VAN).write_text(json.dumps((van_past(job.parent,job.name)+[v])[-40:],ensure_ascii=False),'utf-8')
def told(job):
    p=job/'canh.md';m=re.search(r'(?m)^- Số trên ảnh shop:(.*)$',p.read_text('utf-8')) if p.exists() else None
    return not m or bool(m[1].strip())
SLIP,LOW=45,1440             # px mỗi giây bàn chân đang chống được phép lệch so với mặt đất; vạch thấp nhất của đế giày và bánh xe
def when(L):return ', '.join(f'{a:.1f}' if b-a<.05 else f'{a:.1f}-{b:.1f}' for a,b in spans(sorted(set(L)),0)[:6])
def travel(rows):
    """Soát người toàn thân và xe. rows=[[khung,chân,xe,quãng nền đã trôi],...]. Trả về (lỗi, nhắc)."""
    bad,note=[],[];E={k:[] for k in 'truot lech goi thap duoi mu dung tay mot tu'.split()};last=None
    for i,g,x,s in rows:
        t=i/FPS;d=g['legs'][0]['dir'];di=g['mode'] in('walk','run');chan={}
        for l in g['legs']:
            R,K,A=l['R'],l['K'],l['A']
            if di or g['mode']=='ride':
                if ((R[0]+A[0])/2-K[0])*d>3*g['k']:E['goi'].append(t)
            if A[1]+59*g['k']>LOW+1:E['thap'].append(t)
            if l['over']>2:E['duoi'].append(t)
            if di and not l['air']:chan[l['s']]=A[0]+(s or 0)
        if x:
            if x['ground']>LOW:E['thap'].append(t)
            if x['v']>0:
                if x['dung']:E['dung'].append(t)
                elif not x['mu']:E['mu'].append(t)
                elif x.get('tu'):E['tu'].append(t)
                xa=[a>75 for a in x['tay']]
                if all(xa):E['tay'].append(t)
                elif any(xa):E['mot'].append(t)
        if last and last[0]==i-1:
            _,chan0,x0,s0,m0=last
            if m0==g['mode'] and any(abs(chan[k]-chan0[k])*FPS>SLIP for k in chan if k in chan0):E['truot'].append(t)
            if x and x0 and x0['kind']==x['kind'] and x['v']>0:
                nen=(s if s is not None else 0)-(s0 if s0 is not None else 0)+x['x']-x0['x'];lan=x['S']-x0['S']
                if abs(nen-lan)>max(6,.08*abs(lan)):E['lech'].append(t)
        last=(i,chan,x,s,g['mode'])
    dai=lambda k,least=2:len(E[k])>=least
    if dai('truot',3):bad.append(f"Chân trượt trên đất ở giây {when(E['truot'])}. Lấy c và S từ cùng một journey(), nền vẽ bằng world(q,t,S,W); nền đứng yên thì cho x của người đi theo S.")
    if dai('lech',3):bad.append(f"Bánh xe lăn không khớp mặt đường ở giây {when(E['lech'])}. Truyền cùng một S cho ride() và world().")
    if dai('goi'):bad.append(f"Gối gập ngược ở giây {when(E['goi'])}.")
    if dai('duoi'):bad.append(f"Chân với hụt, xương bị kéo dài ở giây {when(E['duoi'])}. Hạ hông hoặc đưa bàn chân lại gần.")
    if dai('thap',1):bad.append(f"Chân hoặc bánh xe xuống dưới y {LOW}, chạm vùng phụ đề, ở giây {when(E['thap'])}. Đặt ground 1280 đến 1340.")
    if dai('mu',1):bad.append(f"Xe chạy mà người lái chưa có mũ bảo hiểm ở giây {when(E['mu'])}.")
    if dai('dung',1):bad.append(f"Ghi dungXe nhưng xe vẫn lăn bánh ở giây {when(E['dung'])}. Xe đỗ thì v và S đứng yên.")
    if dai('tay',3):bad.append(f"Hai tay cùng rời ghi-đông khi xe đang chạy ở giây {when(E['tay'])}.")
    if dai('mot',3):note.append(f"Một tay rời ghi-đông khi xe đang chạy ở giây {when(E['mot'])}. Chỉ nên thoáng qua.")
    if dai('tu',3):note.append(f"Phim tự vẽ mũ (hatOn) lúc xe đang chạy ở giây {when(E['tu'])}. Mở ra xem mũ đã ở trên đầu chưa.")
    return bad,note
def footsteps(rows):
    """Tiếng bước chân, máy xe, phanh, gió lấy từ chính chuyển động đã vẽ: [giây, tên, dB so với giọng, trái phải]"""
    C=[];last=None;no=-9;gio=-9;xich=-9
    for i,g,x,s in rows:
        t=round(i/FPS,2);moi=bool(last and last[0]==i-1)
        if g['mode'] in('walk','run') or (g['mode']=='stand' and moi and last[1]['mode'] in ('walk','run')):
            for l in g['legs']:
                truoc=next((b for b in last[1]['legs'] if b['s']==l['s']),None) if moi else None
                if truoc and truoc['air'] and not l['air']:C.append((t,'step',-2 if g['mode']=='run' else -3,.1*l['s'],1.12 if l['s']>0 else 1))
        if x and x['v']>0:
            if x['kind']=='scooter' and t-no>=.85:C.append((t,'engine',-5,0));no=t
            if x['kind']=='bike' and t-xich>=.5:C.append((t,'chain',-14,0));xich=t
            if x['v']>700 and t-gio>=.8:C.append((round(t+.2,2),'wind',-12,.3));gio=t
        if moi and last[2] and last[2]['v']>0 and not(x and x['v']>0) and last[3]:C.append((max(0,round(t-.3,2)),'phanh',-10,-.2))
        last=(i,g,x,s)
    het=[c[0] for c in C if c[1]=='phanh']
    return [c for c in C if not(c[1] in('engine','chain','wind') and any(-.05<=h-c[0]+.05<.45 or 0<=c[0]-h<.4 for h in het))]   # sắp dừng thì thôi lên ga
def photo_report(job,photos):
    """Độ phóng lớn nhất theo từng ảnh gốc, kể cả cắt ảnh và zoom máy."""
    notes=[]
    for name,p in photos.items():
        p['scale']=round(p['scale'],3)
        if p['scale']<2:continue
        w,h=p['crop'];W,H=p['display']
        notes.append(f"Ảnh {name} phóng {p['scale']:.2f}× ở giây {p['at']:.2f} ({w:g}×{h:g} lên {W}×{H} px). Soát chữ trên bao bì, ưu tiên ảnh lớn hơn hoặc thu nhỏ cảnh cận.")
    (job/'anh.json').write_text(json.dumps(photos,ensure_ascii=False,indent=1),'utf-8')
    return notes
ARM_MIN=.27
ARM_HOLD=.35
ARM_FRAMES=3
# Chiều dài chuẩn trong hệ tọa độ của nhân vật, trước khi thu phóng (film/lib/arm.js).
ARM_LENGTHS={'upper':285,'forearm':262}
def arm_projection(frames,check_lengths=True):
    """Tỉ lệ dài trên hình / dài 3D. Tách các lượt vẽ để không nối nhầm hai nhân vật."""
    tracks={};length_errors={};previous={};flips={}
    for i,arms in frames:
        for idx,arm in enumerate(arms):
            side='left' if arm['s']==-1 else 'right'
            visible=arm.get('screen',(True,True))
            # Measure the elbow relative to the shoulder. Compare consecutive
            # visible poses only, with a near-stationary wrist. This catches
            # switching sides of the bend circle even at full bone length.
            actor=(side,idx//2)
            if check_lengths and all(visible):
                delta=lambda point:tuple(arm[point][k]-arm['A'][k] for k in (0,1))
                e,w=delta('E'),delta('W')
                prev=previous.get(actor)
                if prev and prev[0]==i-1:
                    movement=math.dist(prev[1],e)
                    if movement>.55*ARM_LENGTHS['upper'] and math.dist(prev[2],w)<.28*ARM_LENGTHS['upper']:
                        flips.setdefault(actor,[]).append(i/FPS)
                previous[actor]=(i,e,w)
            for n,(bone,start,end) in enumerate((('upper','A','E'),('forearm','E','W'))):
                if not visible[n]:continue
                a,b=arm[start],arm[end]
                length=math.dist(a,b)
                ratio=math.dist(a[:2],b[:2])/length if length and math.isfinite(length) else 0.
                key=side,bone,idx//2
                tracks.setdefault(key,{})[i]=ratio
                if check_lengths and abs(length-ARM_LENGTHS[bone])>2:
                    length_errors.setdefault(key,{})[i]=length

    issues=[];report={}
    for (side,_),times in flips.items():
        who='trái' if side=='left' else 'phải'
        issues.append(f'Khuỷu tay {who} màn hình nhảy khi cổ tay di chuyển ít ở giây {when(times)}. '
                      'Nối hướng khuỷu giữa hai tư thế.')
    for key,samples in tracks.items():
        side,bone,_=key
        who='tay trái màn hình' if side=='left' else 'tay phải màn hình'
        segment='bắp tay' if bone=='upper' else 'cẳng tay'
        if key in length_errors:
            expected=ARM_LENGTHS[bone]
            errors=length_errors[key]
            i=max(errors,key=lambda frame:abs(errors[frame]-expected))
            issues.append(f'{who}, {segment} sai chiều dài 3D trong {len(errors)} khung. '
                          f'Ở giây {i/FPS:.2f} đo được {errors[i]:.1f} px, chuẩn {expected} px.')
        t=min(samples,key=samples.get)
        part=report.setdefault(side,{}).setdefault(bone,{'frames':0,'minRatio':1.0})
        part['frames']+=len(samples)
        if samples[t]<=part['minRatio']:
            part.update(minRatio=samples[t],at=round(t/FPS,3),frame=t)
        # Không tính chung hai dải cách nhau bởi một khung tốt, khuất hoặc ngoài hình.
        lows=[f for f,v in samples.items() if v<ARM_HOLD]
        failed=[]
        for a,b in spans(lows,0,gap=1):
            if b-a+1>=ARM_FRAMES or min(samples[f] for f in range(a,b+1))<ARM_MIN:
                failed.append(f'{a/FPS:.2f}' if a==b else f'{a/FPS:.2f}–{b/FPS:.2f}')
        if failed:
            issues.append(f'{who}, {segment} co ngắn ở giây {", ".join(failed[:6])}. '
                          f'Ngắn nhất {samples[t]:.1%} chiều dài 3D ở giây {t/FPS:.2f}. '
                          'Chỉnh hướng khuỷu tay hoặc độ sâu bàn tay.')
    for arm in report.values():
        for part in arm.values():part['minRatio']=round(part['minRatio'],4)
    return issues,report
def audit(job):
    f=film(job);F=f['frames']
    try:voice_sha256(job,f)
    except SystemExit as e:return {'fail':[str(e)],'note':[]}
    with Page(job) as pg:r=pg.evaluate(PROBE.replace('__F__',str(F)));xem={} if r.get('error') else pg.evaluate(READ,[[i/FPS for i in range(6,F,10)],[t for a,b in spans([t for t,_ in r['che']],.5) for t in np.arange(a,b+.01,.1).tolist()]])
    bad,note=[],[];late=bad if film(job).get('kit') else note
    if not r.get('error'):(job/'buoc.json').write_text(json.dumps({'ma':code(job),'tieng':footsteps(r['di'])},ensure_ascii=False),'utf-8')
    if r.get('error'):return {'fail':[r['error']],'note':[]}
    if r['draft']:bad.append('story.js còn là bản mẫu (DRAFT). Vẽ cảnh riêng cho lời đọc này rồi xoá dòng DRAFT.')
    if not r['same']:bad.append('Vẽ lại cùng một giây ra hình khác: có trạng thái tích luỹ hoặc Math.random.')
    if r['ho']:(bad if (film(job).get('kit') or [0])>=[9,8] else note).append(f"Nền hở mép khung ở giây {when(r['ho'])}. Nối toàn thân với cảnh bàn bằng matchFace(), hoặc vẽ nền rộng hơn khung.")
    if r['keys']:late.append('Mốc K phải tăng dần: '+'; '.join(f'{k} (thấy ở giây {t:.2f})' for k,t in list(r['keys'].items())[:8]))
    mine=shingles(job);twin=sorted(((len(mine&shingles(d))/max(1,len(mine)),d.name) for d in [*(starter(k).parent for k in LAYOUTS),*(FILM/'examples').glob('*'),*job.parent.iterdir()] if d!=job and (d/'story.js').exists() and not ((d/'tu.txt').exists() and (d/'tu.txt').read_text('utf-8').strip()==job.name)),reverse=True)[:1]
    if twin and twin[0][0]>.55 and not r['draft']:late.append(f'{twin[0][0]:.0%} mã cảnh trùng với {twin[0][1]}. Phim giao đi phải vẽ riêng cho lời đọc của nó.')
    sec=lambda f:round(float(f)/FPS,2);hands=[];kit=film(job).get('kit') or [0]
    if kit>=[10,0]:note.extend(photo_report(job,r['anh']))
    if kit>=[10,1] and r['textures']:
        (job/'textures.json').write_text(json.dumps(r['textures'],ensure_ascii=False,indent=1),'utf-8')
        for k,p in r['textures'].items():
            if not p['frames']:note.append(f'Ảnh minh họa {k} chưa được dùng trong cảnh.')
            if p['unlabeled']:bad.append(f'Ảnh {k} thiếu nhãn “Minh họa” trong letters() ở giây {when(p["unlabeled"])}.')
    arm_issues,projection=arm_projection(r['fr'],check_lengths=kit>=[10,3])
    (bad if kit>=[10,3] else note).extend(arm_issues)
    for s,who in((-1,'tay trái màn hình'),(1,'tay phải màn hình')):
        rows=[(i,[x for x in a if x['s']==s][-1]) for i,a in r['fr'] if any(x['s']==s for x in a)]
        if len(rows)<3:continue
        f=np.array([i for i,_ in rows]);A,E,W=(np.array([x[k] for _,x in rows],float) for k in 'AEW');total=np.linalg.norm(E-A,axis=1)+np.linalg.norm(W-E,axis=1)
        over=np.array([x['over'] or 0 for _,x in rows]);bend=np.abs([x['bend'] or 0 for _,x in rows])
        if np.ptp(total)>2:bad.append(f'{who}: xương đổi độ dài {np.ptp(total):.0f} px')
        if (over>1).any():bad.append(f'{who}: với quá tầm {int((over>1).sum())} khung, ở giây {sorted({sec(i//6*6) for i in f[over>1]})[:8]}')
        miss=[(i,x['miss']) for i,x in rows if x.get('miss',0)>2]
        if miss:(bad if kit>=[9,9] else note).append(f'{who}: lệch điểm chạm tới {max(d for _,d in miss):.1f} px ở giây {when([sec(i) for i,_ in miss])}. Đưa vật lại gần hoặc chỉnh đường đi.')
        hop=np.hypot(*np.diff(W[:,:2],axis=0).T)*(np.diff(f)==1);side=np.maximum(np.r_[0,hop[:-1]],np.r_[hop[1:],0])
        cut=np.flatnonzero((hop>JUMP)&(side<.4*hop))                # một khung nhảy xa mà hai khung bên cạnh gần như đứng: hai đoạn tay không nối nhau
        if len(cut):(late if hop[cut].max()>150 else note).append(f'{who}: nhảy {int(hop[cut].max())} px trong một khung ở giây {[sec(f[i+1]) for i in cut][:6]}. Mốc cuối đoạn trước phải trùng mốc đầu đoạn sau.')
        hands.append((f,W[:,:2]))
        xoe=np.array([x['mode']=='open' for _,x in rows]);n=round(XOE*FPS);o_=[i for i in range(len(f)-n) if xoe[i:i+n].all() and f[i+n-1]-f[i]==n-1 and np.ptp(W[i:i+n,:2],axis=0).max()<70]
        if o_:(bad if kit>=[9,6] else note).append(f'{who}: xòe cứng hơn {XOE} giây từ giây {[sec(f[i]) for i in o_ if i-1 not in o_][:8]}. Tay rảnh thì đặt lên bàn (rest), nắm hờ (relax) hoặc cầm món đồ của cảnh.')
        run3=(np.diff(f,2)==0)&(np.diff(f)[1:]==1);acc=np.hypot(*np.diff(W[:,:2],2,axis=0).T)*run3
        muc=120 if kit>=[9,6] else 200
        if (acc>muc).any() and kit>=[9,5]:bad.append(f'{who}: giật mạnh ở giây {[(sec(f[i+1]),int(acc[i])) for i in np.argsort(-acc)[:8] if acc[i]>muc]}. Tay phải tới nơi trong ít nhất 0,15 giây.')
        elif (acc>60).any():note.append(f'{who}: giật ở giây {[(sec(f[i+1]),int(acc[i])) for i in np.argsort(-acc)[:5] if acc[i]>60]}. Thêm mốc hoặc giãn thời gian.')
        if (bend>1.05).sum()>3:(bad if kit>=[9,6] else note).append(f'{who}: cổ tay gập hơn 60 độ {int((bend>1.05).sum())} khung, từ giây {sec(f[bend>1.05][0])}')
    loi,nhac=travel(r['di']);(bad if kit>=[9,8] else note).extend(loi);note.extend(nhac)
    if kit>=[9,9] and film(job).get('layout') in ('tuong-tac','rot-nuoc'):
        if not any(g['mode'] in ('walk','run') for _,g,_,_ in r['di']):note.append('Chưa thấy nhân vật đi đến chỗ thao tác. Kiểm tra lại đường đi và mục đích của cảnh.')
        if not any('miss' in h for _,arms in r['fr'] for h in arms):note.append('Chưa thấy điểm chạm được theo dõi bằng contact(). Soát tay và phản ứng của đồ vật trên hình.')
    if len(hands)==2 and len(hands[0][0])==len(hands[1][0]):          # nhân vật đứng: cả hai tay gần như không rời chỗ suốt STILL giây
        f=hands[0][0];n=round(STILL*FPS);span=lambda W,i:np.ptp(W[i:i+n],axis=0).max();idle=[i for i in range(0,len(f)-n,5) if f[i+n-1]-f[i]==n-1 and sec(f[i+n-1])<min([c['t'] for c in r['cart']] or [1e9]) and max(span(W,i) for _,W in hands)<IDLE]
        if idle:note.append(f'nhân vật đứng yên hai tay từ giây {[sec(f[i]) for i in idle if i-5 not in idle][:8]}. Cho tay làm việc theo lời đọc.')
    if (job/'canh.md').exists() and re.search(r'\|  \|  \|  \|  \|',(job/'canh.md').read_text('utf-8')):note.append('canh.md còn dòng trống. Viết đủ việc tay làm cho từng ý trước khi vẽ.')
    for v,b in r['txt'].items():
        if b['x0']<24 or b['x1']>1056 or b['y0']<90 or b['y1']>1830:bad.append(f'Chữ "{v}" ra ngoài khung ở giây {b["t"]:.2f}')
    moi=bad if kit>=[9,7] else note
    chinh=repeated([x[:2] for x in r['lop']])
    for v,a,b in chinh:moi.append(f'Cụm "{v}" hiện cùng lúc ở ba chỗ trong giây {a:.1f}-{b:.1f}. Để tiêu đề hoặc nhãn nói ý khác.')
    for v,a,b in repeated([[x[0],x[1]+x[2]] for x in r['lop']]):
        if v not in [x[0] for x in chinh]:note.append(f'Cụm "{v}" có ở cả tiêu đề, phụ đề và nhãn trong cảnh, giây {a:.1f}-{b:.1f}. Nhãn nên nói ý khác.')
    chan=bad if kit>=[9,7,1] else note
    for v,a,b in cut_text(r['canh']):chan.append(f'Chữ "{v}" trong cảnh bị mép khung cắt ở giây {a:.1f}-{b:.1f}. Dời chữ hoặc dời máy cho đọc trọn.')
    L=spans([t for t,u in xem['che'] if u>=.4],.4,.15)
    if L and not film(job).get('deo'):chan.append('Ảnh sản phẩm che mặt nhân vật ở giây '+', '.join(f'{a:.1f}-{b:.1f}' for a,b in L[:6])+'. Dời món hàng khỏi mặt. Món vốn đội, đeo, dán lên mặt thì ghi "deo": true vào film.json.')
    L=title_gaps(r['dau'])
    if L:chan.append('Tiêu đề hở một thoáng rồi mới có câu sau ở giây '+', '.join(f'{a:.2f} (hở {b:.2f})' for a,b in L[:8])+'. Dùng heads() để câu trước hết đúng lúc câu sau tới.')
    lop={v:A for v,A in xem['chu'].items() if v in r['txt']};nen={v:A for v,A in xem['chu'].items() if v not in lop}
    for v,t,c in dim_text(lop,4.5):chan.append(f'Chữ "{v}" (giây {t:.1f}) tương phản {c:.1f}:1 với nền thật, cần từ 4,5:1.')
    L=dim_text(nen,3)
    if L:note.append('Chữ trong cảnh khó đọc trên nền thật, dưới 3:1: '+', '.join(f'"{v}" giây {t:.1f} ({c:.1f}:1)' for v,t,c in L[:8])+'. Đổi màu chữ hoặc màu nhãn.')
    L=hidden_text(nen)
    if L:note.append('Chữ trong cảnh bị che gần hết thời gian: '+', '.join(f'"{v}" giây {t:.1f} (thấy {u:.0%})' for v,t,u in L[:8])+'. Dời nhãn ra chỗ trống hoặc bỏ nhãn.')
    if kit>=[9,7] and not told(job):note.append('canh.md chưa ghi "Số trên ảnh shop". Mở từng ảnh, ghi số in trên đó và so với lời đọc. finish không giao khi còn trống.')
    if not r['cart']:note.append('Không có mũi tên giỏ hàng. Bỏ qua nếu video không gắn giỏ.')
    else:
        low=max(c['tip'] for c in r['cart']);x=r['cart'][0]['x']
        if low>1108 or not 60<=x<=780:bad.append(f'Mũi tên giỏ hàng chạm vùng TikTok che (x {x}, đỉnh y {low:.0f}). Giữ x 112, đỉnh y tối đa 1108.')
    if kit>=[9,10]:
        for j,ly in trung(so_van(van(job),van_cu()+van_past(job.parent,job.name)[-GAN:])):bad.append(f'Còn giống phim {j}: '+'; '.join(ly)+'. Đổi góc máy, hình mở, hình kết hoặc bộ kiểu (film.py kieu).')
    return {'fail':bad,'note':note,'armProjection':projection}
def check(o):
    t=time.time();r=audit(o.job)
    for k in ('fail','note'):
        for m in r[k]:print('SỬA ' if k=='fail' else 'XEM ',m)
    print(f"{'ĐẠT' if not r['fail'] else 'CHƯA ĐẠT'} ({time.time()-t:.0f} giây)");(o.job/'check.json').write_text(json.dumps(r,ensure_ascii=False,indent=1),'utf-8')
    if r['fail']:raise SystemExit(1)

# ---------- độ động: phần khung hình đổi giữa hai lần chụp cách nhau 0,1 giây
# Hơn 40 phim đã duyệt: 27-51% ở 5 giây đầu, không lúc nào đứng. Phim từng bị trả lại vì tĩnh: 3-13%, đứng tới 64%.
def movement(video,start=0):
    a=np.frombuffer(out('ffmpeg','-v','error','-i',video,'-vf','fps=10,scale=108:192,format=gray','-f','rawvideo','-').stdout,np.uint8).reshape(-1,192,108).astype(np.int16)[:,:148]
    if len(a)<3:return None
    c=(np.abs(np.diff(a,axis=0))>12).mean((1,2))*100;s=[round(start+int(i)/10,1) for i in np.flatnonzero(c<1.5)]
    return {'first5s':round(float(c[:50].mean()),1),'whole':round(float(c.mean()),1),'stillPercent':round(float((c<1.5).mean()*100),1),'stillAt':s[:12],'slowest':[round(start+float(i)/10,1) for i in sorted(np.argsort(np.convolve(c,np.ones(5)/5,'valid'))[:3])] if len(c)>5 else []}
def verdict(m):
    bad=[]
    if m['first5s']<22:bad.append(f"5 giây đầu quá tĩnh ({m['first5s']}%, cần từ 22, nên trên 30)")
    if m['whole']<20:bad.append(f"cả phim quá tĩnh ({m['whole']}%, cần từ 20, nên trên 30)")
    if m['stillPercent']>3:bad.append(f"hình đứng yên {m['stillPercent']}% thời lượng, ở giây {m['stillAt']}")
    return bad
def say(m):print(f"Độ động: 5 giây đầu {m['first5s']}%, cả đoạn {m['whole']}%, đứng yên {m['stillPercent']}%, chậm nhất quanh giây {m['slowest']}");[print('SỬA ',v) for v in verdict(m)]
def motion(o):
    p=o.file or next((x for x in (o.job/'picture.mp4',*sorted((ROOT/'output/science'/o.job.name).glob('v*/video.mp4'),reverse=True)) if x.exists()),None)
    if not p:raise SystemExit('Chưa có hình. Chạy film.py render trước.')
    m=movement(p);print(p);say(m)
    if verdict(m):raise SystemExit(1)

# ---------- dựng
def _part(a):
    job,name,x,y=a;t=time.time();tmp=job/'parts'/f'{name}.tmp.mp4'
    ff=sp.Popen(['ffmpeg','-v','error','-y','-f','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-threads','1','-crf','16',str(tmp)],stdin=sp.PIPE)
    with Page(job) as pg:
        for i in range(x,y):ff.stdin.write(frame(pg,i/FPS,'final'))
    ff.stdin.close()
    if ff.wait():raise RuntimeError('ffmpeg lỗi ở phần '+name)
    tmp.replace(job/'parts'/f'{name}.mp4');return f'{name}: {y-x} khung, {time.time()-t:.0f} giây'
def join(job,names,target):
    lst=job/'parts'/'list.txt';lst.write_text(''.join(f"file '{n}.mp4'\n" for n in names),'utf-8');run('ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-c','copy',target)
def digest(job):
    h=hashlib.sha256()
    if kit_(film(job))>=[10,0]:h.update((job/'page.html').read_bytes())
    files={*job.glob('*.js'),*job.glob('*.png'),job/'film.json'}
    files.update(job/name for name in film(job).get('textures',{}).values())
    for f in sorted(files):   # đổi bìa không bắt dựng lại hình
        if f.name=='cover.js':continue
        b=f.read_bytes()
        if f.name=='film.json' and ('cover' in (d:=json.loads(b)) or not d.get('music','').endswith('energetic.mp3')):d.pop('cover',0);d['music']='papercraft/kit/music/energetic.mp3';b=json.dumps(d,ensure_ascii=False,indent=1).encode()   # đổi nhạc cũng không
        h.update(f.name.encode()+b)
    return h.hexdigest()
def render(o):
    job=o.job;F=film(job)['frames'];(job/'parts').mkdir(exist_ok=True);t=time.time();n=o.workers or lanes()
    if o.window:
        a,b=(round(v*FPS) for v in o.window);b=min(b,F);k=min(n,b-a);c=[round(a+(b-a)*i/k) for i in range(k+1)];jobs=[(job,f'thu{i}',c[i],c[i+1]) for i in range(k)]
    else:
        # mười hai phần xen kẽ, để luồng nào cũng có cảnh nhanh và chậm
        c=[round(F*i/PARTS) for i in range(PARTS+1)];state=job/'parts/state.json';done=json.loads(state.read_text()) if state.exists() else {};now=digest(job)
        if o.parts and any(not 0<=k<PARTS for k in o.parts):raise SystemExit(f'Phần từ 0 đến {PARTS-1}, mỗi phần {F/PARTS/FPS:.2f} giây')
        want=o.parts or [k for k in range(PARTS) if done.get(str(k))!=now or not (job/f'parts/{k:02}.mp4').exists()];jobs=[(job,f'{k:02}',c[k],c[k+1]) for k in want]
    with ProcessPoolExecutor(n) as p:
        for m in p.map(_part,jobs):print(m,flush=True)
    if o.window:
        join(job,[j[1] for j in jobs],job/'parts/thu.mp4');m=movement(job/'parts/thu.mp4',a/FPS)
        if m:print(f"Độ động đoạn này: {m['whole']}%, đứng yên {m['stillPercent']}% (phim đạt thường trên 30% và không đứng)")
        mix_file=job/'mix.wav'
        run('ffmpeg','-v','error','-y','-i',job/'parts/thu.mp4','-ss',a/FPS,'-i',mix_file if mix_file.exists() else job/'voice.wav','-t',(b-a)/FPS,'-c:v','copy','-c:a','aac','-b:a','192k',job/'xem'/'thu.mp4' if (job/'xem').exists() else job/'thu.mp4')
    else:
        done.update({str(k):now for k in want});state.write_text(json.dumps(done));miss=[k for k in range(PARTS) if not (job/f'parts/{k:02}.mp4').exists()]
        if miss:raise SystemExit(f'Còn thiếu phần {miss}')
        join(job,[f'{k:02}' for k in range(PARTS)],job/'picture.mp4');say(movement(job/'picture.mp4'))
    print(f'Xong trong {time.time()-t:.0f} giây')
def out_of_range(r):   # mức đã chốt cho phim từ bộ khung 9.6
    w=[]
    if r['fxVsVoiceP90']>-8:w.append(f"tiếng động còn lấn lời: mức cao {r['fxVsVoiceP90']} dB so với giọng, đích -9 đến -12.")
    if not -19<=r['fxVsVoiceMedian']<=-10.5:w.append(f"tiếng động ở {r['fxVsVoiceMedian']} dB so với giọng, đích -11 đến -18.")
    if not 0<=r.get('heroVsVoice',2)<=4:w.append(f"cú nhấn ở {r['heroVsVoice']} dB so với giọng, đích 1 đến 3.")
    return w
def code(job):return hashlib.sha256(b''.join(p.name.encode()+p.read_bytes() for p in sorted([*job.glob('*.js')]) if p.name!='cover.js')).hexdigest()
def own_steps(job,C,on=True):
    """Ghép tiếng bước chân, máy xe, gió tự sinh vào cues.py. Chỗ nào đã tự viết cùng tên tiếng trong 0,15 giây thì giữ bản tự viết. BUOC=False trong cues.py để tắt."""
    if not on or (film(job).get('kit') or [0])<[9,8]:return C
    p=job/'buoc.json';d=json.loads(p.read_text('utf-8')) if p.exists() else {}
    if d.get('ma')!=code(job):audit(job);d=json.loads(p.read_text('utf-8'))
    them=[tuple(c) for c in d['tieng'] if not any(c[1]==x[1] and abs(c[0]-x[0])<.15 for x in C)]
    if them:print(f"Tự thêm {len(them)} tiếng theo chuyển động: "+', '.join(f'{k} {sum(c[1]==k for c in them)}' for k in dict.fromkeys(c[1] for c in them)))
    return sorted([*C,*them],key=lambda c:c[0])
def mix(o):
    job=o.job;f=film(job)
    voice=voice_sha256(job,f)
    if kit_(f)>=[10,2,1] and len(pcm(job/f['voice']))*FPS>f['frames']*16000:
        raise SystemExit('Phim ngắn hơn voice gốc. Kéo dài cảnh cho đủ toàn bộ lời đọc trước khi trộn.')
    if o.music:f['music']=song(o.music);(job/'film.json').write_text(json.dumps(f,ensure_ascii=False,indent=1),'utf-8')
    S=load(FILM/'lib/sound.py','science_sound');S.SFX=ROOT/'assets/sfx';C=load(job/'cues.py','cues')
    music_path=None if f.get('music')=='none' else ROOT/f['music']
    seed=zlib.crc32(job.name.encode())&0xFFFFFFFF
    r=S.mix(job/f['voice'],music_path,own_steps(job,C.C,getattr(C,'BUOC',True)),f['frames']/FPS,C.HERO,job/'mix.wav',em:=(f.get('kit') or [0])>=[9,6],seed=seed)
    r.update(voiceSha256=voice,mixSha256=file_sha256(job/'mix.wav'),frames=f['frames'])
    (job/'mix.json').write_text(json.dumps(r,indent=1));print(json.dumps(r,ensure_ascii=False))
    n=len(C.C)/(f['frames']/FPS)
    if em:
        w=out_of_range(r)
        for x in w:print('XEM ',x)
        return r
    if n<4.5:print(f'XEM  mới có {n:.1f} tiếng mỗi giây, phim đạt có 5 đến 11. Hành động nào nhìn thấy mà chưa có tiếng?')
    if not -11<=r['fxVsVoiceMedian']<=-7.5:print(f"XEM  tiếng động ở {r['fxVsVoiceMedian']} dB so với giọng, đích -8 đến -10. Chỉnh số cộng chung ở cuối cues.py.")
    if C.HERO is None:print('XEM  chưa đặt HERO, cú nhấn lớn chưa có khoảng nín của nhạc.')
    elif not 6<=r.get('heroVsVoice',8)<=10.5:print(f"XEM  cú nhấn ở {r['heroVsVoice']} dB so với giọng, đích 7 đến 9,5.")
    return r

# ---------- giao
def dedup(o):
    from pipeline.editor import dedup_against_output
    job=o.job;vid=o.file
    if not vid:
        vs=sorted(p for p in (ROOT/'output/science'/job.name).glob('v*') if p.is_dir() and p.name[1:].isdigit())
        if not vs:raise SystemExit(f'Chưa có video đã giao cho {job.name}. Truyền đường dẫn MP4 cần soát.')
        vid=vs[-1]/'video.mp4'
    cov=o.cover or (vid.parent/'cover.jpg' if (vid.parent/'cover.jpg').is_file() else None)
    r=dedup_against_output(vid,cov,exclude_name=job.name,skill='science')
    print(json.dumps(r,ensure_ascii=False,indent=1))
    for w in r['warnings']:print('XEM ',w)
    return r
def ear(paths):
    from pipeline import transcribe as T
    d=T.ensure_model();return [' '.join(w['w'] for w in T.recognize(T.load_16k(p),d)).lower().split() for p in paths]
def finish(o):
    job=o.job;f=film(job);F=f['frames'];D=F/FPS
    for need,cmd in(('picture.mp4','render'),('mix.wav','mix')):
        if not (job/need).exists():raise SystemExit(f'Chưa có {need}. Chạy film.py {cmd} trước.')
    verify_mix(job,f)
    state=json.loads((job/'parts/state.json').read_text());now=digest(job);old=[k for k in range(PARTS) if state.get(str(k))!=now]
    if old and not o.stale:raise SystemExit(f'Mã cảnh đã đổi sau khi dựng các phần {old}. Chạy lại render, hoặc thêm --stale nếu chắc các phần đó không đổi hình.')
    if (job/'cues.py').stat().st_mtime>(job/'mix.wav').stat().st_mtime:raise SystemExit('cues.py mới hơn mix.wav. Chạy lại mix.')
    a=audit(job)
    if a['fail']:raise SystemExit('Chưa đạt phần soát:\n'+'\n'.join(a['fail']))
    if (f.get('kit') or [0])>=[9,7] and not told(job):raise SystemExit('canh.md chưa ghi "Số trên ảnh shop". Mở từng ảnh, ghi số in trên đó và so với lời đọc rồi mới giao.')
    n=1+max([int(d.name[4:]) for d in job.glob('ban-*') if d.name[4:].isdigit()]+[0]);d=job/f'ban-{n:02}';d.mkdir();mp4=d/'science.mp4';rate=min(8000,int((LIMIT_MB*8000/D-256)*.97))
    run('ffmpeg','-v','error','-y','-i',job/'picture.mp4','-i',job/'mix.wav','-c:v','libx264','-preset','medium','-crf','20','-maxrate',f'{rate}k','-bufsize',f'{rate*2}k','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-t',f'{D:.4f}','-movflags','+faststart',mp4)
    info=json.loads(out('ffprobe','-v','error','-count_packets','-show_streams','-show_format','-of','json',mp4).stdout);v=next(s for s in info['streams'] if s['codec_type']=='video')
    e=sp.run(['ffmpeg','-hide_banner','-i',str(mp4),'-af','ebur128=peak=true','-f','null','-'],capture_output=True).stderr.decode('utf-8','replace');lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]);peak=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',e)[-1])
    voice,mixed=ear([job/f['voice'],mp4]);m=difflib.SequenceMatcher(None,voice,mixed,False);lost=[(' '.join(voice[i:j]),' '.join(mixed[k:l])) for t,i,j,k,l in m.get_opcodes() if t!='equal']
    q={'size':[v['width'],v['height']],'frames':int(v['nb_read_packets']),'expected':F,'seconds':round(float(info['format']['duration']),2),'MB':round(mp4.stat().st_size/1e6,1),'lufs':lufs,'peak':peak,'voiceStillReadable':round(m.ratio(),3),'misheard':lost[:12],'note':a['note'],'motion':movement(mp4),'sound':json.loads((job/'mix.json').read_text())}
    wrong=[t for t,ok in (('kích thước',q['size']==[1080,1920]),('số khung',q['frames']==F),('độ to',abs(lufs+14)<=1),('đỉnh tiếng',peak<=-1),('dung lượng',q['MB']<=25.5),('độ rõ lời',m.ratio()>=.85)) if not ok]+(verdict(q['motion']) if f.get('kit') else [])+(out_of_range(q['sound']) if (f.get('kit') or [0])>=[9,6] else []);q['passed']=not wrong;q['wrong']=wrong
    if 'armProjection' in a:q['armProjection']=a['armProjection']
    if kit_(f)>=[10,0]:q['photos']=json.loads((job/'anh.json').read_text('utf-8'))
    if kit_(f)>=[10,1] and f.get('textures'):q['textures']=json.loads((job/'textures.json').read_text('utf-8'))
    (d/'qa.json').write_text(json.dumps(q,ensure_ascii=False,indent=1),'utf-8')
    times=[round(D*(i+.5)/24,2) for i in range(24)];L=[]
    for t in times:L.append((t,out('ffmpeg','-v','error','-ss',t,'-i',mp4,'-frames:v','1','-vf','scale=330:-2','-c:v','mjpeg','-q:v','3','-f','image2pipe','-').stdout))
    tile([(t,b) for t,b in L],d/'review-final.jpg',330)
    old=f.get('poster') or {}                                      # cách cũ: bìa Chibi của Papercraft, hoặc một khung hình trong phim
    if old:
        with Page(job) as pg:jpg=frame(pg,float(pg.evaluate('lib.COVER??1')),'draw' if old.get('style')=='frame' else 'clean')
    if old and old.get('style')!='frame':
        first=next(iter(f['photos'].values()));load(SKILL/'scripts/poster.py','science_poster').compose(d/'anh-bia.jpg',jpg,{'version':f.get('version',9),'poster':f['poster'],'title':f['poster'].get('title')},job/first,ROOT)
    elif old:(d/'anh-bia.jpg').write_bytes(jpg)
    else:
        p,note=cover_plan(job,f);(_,r,b),=make_covers(job,[p]);(d/'anh-bia.jpg').write_bytes(b);keep_pose(job,r['pose']);q['cover']={**{k:v for k,v in p.items() if k!='thu'},'pose':r['pose'],'side':r['side'],'badgeAt':r['badge'],'note':note};(d/'qa.json').write_text(json.dumps(q,ensure_ascii=False,indent=1),'utf-8')
        for n in note:print('BÌA ',n)
    print(json.dumps(q,ensure_ascii=False,indent=1))
    from pipeline.editor import dedup_against_output
    dd=dedup_against_output(mp4,d/'anh-bia.jpg',exclude_name=job.name,skill='science');q['dedup']=dd
    (d/'qa.json').write_text(json.dumps(q,ensure_ascii=False,indent=1),'utf-8')
    for w in dd['warnings']:print('XEM ',w)
    if wrong:raise SystemExit('CHƯA ĐẠT: '+', '.join(wrong))
    if kit_(f)>=[9,9]:keep_van(job,van(job))
    if not o.no_publish:
        from core.workspace import deliver
        deliver('science',job.name,d)
    else:print('ĐẠT:',mp4)

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace');p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);s=p.add_subparsers(dest='cmd',required=True);job=jobdir
    def cmd(name,fn):c=s.add_parser(name);c.add_argument('job',type=job);c.set_defaults(fn=fn);return c
    c=cmd('new',new);c.add_argument('--voice',type=Path,required=True);c.add_argument('--script',type=Path);c.add_argument('--product',nargs='+',required=True);c.add_argument('--timeline',type=Path);c.add_argument('--who',choices=['nam','nu']);c.add_argument('--look');c.add_argument('--product-id');c.add_argument('--cover','--theme');c.add_argument('--cover-title');c.add_argument('--cover-sub');c.add_argument('--music',help='nhạc nền số 1, 2, 3 hoặc tên bài; bỏ trống thì tự xoay vòng');c.add_argument('--layout',choices=list(LAYOUTS),help='bố cục mở phim; bỏ trống thì chọn theo lời đọc')
    c.add_argument('--tone',choices=['fresh','original'],default='fresh',help='bảng màu sáng hoặc bảng màu V10.0')
    c=cmd('texture',texture);c.add_argument('items',nargs='+',metavar='ten=anh.png')
    c=cmd('layout',layout);c.add_argument('name',nargs='?',choices=list(LAYOUTS))
    c=s.add_parser('cast');c.add_argument('job',type=job,nargs='?');c.set_defaults(fn=cast);c.add_argument('--who',choices=['nam','nu']);c.add_argument('--look');c.add_argument('--sheet',action='store_true')
    c=s.add_parser('kieu');c.add_argument('job',type=job,nargs='?');c.add_argument('doi',nargs='*');c.set_defaults(fn=kieu);c=cmd('giong',giong);c.add_argument('--all',action='store_true')
    cmd('words',lambda o:write_words(o.job))
    c=cmd('sheet',sheet);c.add_argument('times',nargs='*',type=float);c.add_argument('--every',type=float);c.add_argument('--range',nargs=2,type=float);c.add_argument('--out',default='bang');c.add_argument('--width',type=int);c.add_argument('--guide',action='store_true');c.add_argument('--blur',action='store_true')
    cmd('check',check);c=cmd('render',render);c.add_argument('--parts',nargs='+',type=int);c.add_argument('--window',nargs=2,type=float);c.add_argument('--workers',type=int)
    c=cmd('cover',cover);c.add_argument('--theme',help='mặc định noi-dung');c.add_argument('--title');c.add_argument('--sub');c.add_argument('--pose',help='dáng tay: '+', '.join(dict.fromkeys(x for v in POSES.values() for x in v)));c.add_argument('--scene',type=int,choices=range(4),help='khung cảnh 0-3');c.add_argument('--badge',help='nhãn ngắn liên quan đến nội dung, mặc định để trống');c.add_argument('--side',type=int,choices=[-1,1],help='1: hàng bên phải');c.add_argument('--sheet',action='store_true')
    c=cmd('mix',mix);c.add_argument('--music');c=cmd('finish',finish);c.add_argument('--no-publish',action='store_true');c.add_argument('--stale',action='store_true')
    c=cmd('motion',motion);c.add_argument('file',nargs='?',type=Path)
    c=cmd('dedup',dedup);c.add_argument('file',nargs='?',type=Path);c.add_argument('--cover',type=Path)
    o=p.parse_args();o.fn(o)
