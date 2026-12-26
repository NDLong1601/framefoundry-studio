"""Build a cue sheet from voice words. A visual inference must be explicit."""
import re,unicodedata,json
from pathlib import Path

def library():
    profiles=json.loads((Path(__file__).resolve().parents[1]/'assets/cast.json').read_bytes())
    for field in ('id','hair','suit','style'):
        if not profiles or len({p[field] for p in profiles})!=len(profiles):
            raise ValueError(f'Empty or duplicated character {field}')
    return {p['id']:p for p in profiles}


def norm(s):
    return re.findall(r'\w+',unicodedata.normalize('NFC',s).casefold())

def locate(words,anchors):
    tokens=[];indices=[];starts=set()
    for i,w in enumerate(words):
        starts.add(len(tokens))
        for x in norm(w['w']):tokens.append(x);indices.append(i)
    found={}
    for name,s in anchors.items():
        q=norm(s)
        hits=[i for i in range(len(tokens)) if q and tokens[i:i+len(q)]==q]
        if len(hits)!=1:raise ValueError(f'Anchor {name} matched {len(hits)} times. Use a unique spoken phrase.')
        if hits[0] not in starts:raise ValueError(f'Anchor {name} splits a timed word')
        found[name]=indices[hits[0]]
    return found

def suggest(line):
    line=' '.join(norm(line))
    for kind,p in [
        ('caution',r'xịt nhầm|dùng nhầm|không nên|hạn chế|đừng|cảnh báo|không phù hợp|tránh dùng|không phải|không có tác dụng'),
        ('result',r'đã xong|là xong|sẵn sàng|sạch rồi|hoàn tất'),
        ('offer',r'giá|đồng|nghìn|ngàn|giỏ hàng|mua \w+ được|sao|đang giảm|lượt bán|phí ship'),
        ('pack',r'bên trong có|thành phần|tinh dầu|vitamin'),
        ('section',r'lớp bên trong|cấu tạo|mặt cắt|khe xỏ|bên dưới|bên trong'),
        ('compare',r'hai loại|so với|khác nhau|khác gì|hai bản|hai phiên bản|lựa chọn|ml.+ml'),
        ('locate',r'chân tóc|đường ngôi|đầu vòi|vị trí|đúng chỗ|đầu lông'),
        ('action',r'chà|lau|nhấn|xịt|nhúng|xỏ|lắp|kéo|xoay|miết|gấp|thoa'),
        ('macro',r'bề mặt|kết cấu|chất liệu|sợi vải|da trơn|vết bẩn|dạng bọt|hạt bụi|lỗ nhỏ'),
        ('problem',r'bẩn|ướt|khô\b|vướng|khó\b|lạnh|chưa kịp|bong tróc|lấm'),
        ('pack',r'chai|sản phẩm|gói|combo|tên gọi')]:
        if re.search(r'\b(?:'+p+r')\b',line):return kind
    return 'context'

# Semantic purpose and visual staging are independent. Resolve overrides on compile
# so changing a draft's view never leaves stale auto-generated direction behind.
direction={
    'problem':('actor','concern'), 'context':('actor','curious'),
    'locate':('actor','focus'), 'action':('bench','focus'),
    'macro':('macro','focus'), 'section':('section','focus'),
    'compare':('compare','curious'), 'pack':('pack','joy'),
    'caution':('actor','stop'), 'offer':('pack','joy'), 'result':('actor','joy')
}
stages={stage for stage,_ in direction.values()}|{'room'}
moods={mood for _,mood in direction.values()}|{'surprise'}

def direct_stage(scene):
    stage,mood=direction[scene['view']]
    scene.update(stage=scene.get('stage',stage),mood=scene.get('mood',mood))
    if scene['stage'] not in stages or scene['mood'] not in moods:
        raise ValueError(f"Invalid stage or mood at {scene['at']}")
    if scene.get('light','day') not in ('day','night'):
        raise ValueError(f"Invalid lighting at {scene['at']}")

# Shared framing with the default Papercraft pill on a 1080 x 1920 stage.
CAPTION_Y = round(1920 * .76)

def draft(words):
    # Find a low-cost sequence of boundaries, preserving negation and directional phrases.
    n=len(words);best=[(float('inf'),None)]*n+[(0,None)]
    blocked=set();begins=set()
    for i in range(n):
        line=' '.join(w['w'] for w in words[i:i+9]).casefold()
        m=re.match(r'la làng|rần rần|trà ô long|hoa hồng|mã s(?: không (?:hai|bốn)|[0-9]+)|học sinh|sinh viên|mỹ phẩm không phải thuốc|không phải thuốc|xịt nhầm chỗ|chỉ cần làm ướt|(?:bấm )?giỏ hàng(?: góc (?:trái|phải))?|đường chân tóc|chân tóc|không (?:nên|phải|kịp|dùng|được)|(?:một|hai|ba|bốn|năm|[0-9]+) (?:tới|đến) (?:hai|ba|bốn|năm|[0-9]+) lần(?: một (?:ngày|tuần|tháng))?|hạn chế|đừng (?:dùng|xịt|thử)|da trơn|bề mặt|bàn chải|điện thoại|vitamin [a-z][0-9]*|mi li lít|xem kỹ',line)
        if m:
            begins.add(i)
            if 'giỏ hàng' in m.group():begins.add(i+len(m.group().split()))
            size=0
            for idx in range(i,min(i+9,n)):
                size+=len(words[idx]['w'])+(idx>i)
                if size>=len(m.group()):break
                blocked.add(idx+1)
    for i in reversed(range(n)):
        for j in range(i+1,min(n,i+9)+1):
            if j in blocked:continue
            cost=best[j][0]+(j-i-5.6)**2+22*(j-i==1)
            if j<n:
                after=words[j]['w'];before=words[j-1]['w']
                pause=words[j]['s']-words[j-1]['e']
                if before.endswith(('.','?','!')) or pause>.31:cost-=17
                if len(after)>1 and after[0].isupper() and after[1].islower() and not before[0].isupper():cost-=12
                if before.lower() in ('và','thì','cho','là','chỉ','để','của','đúng','ở','với'):cost+=6
                if j in begins:cost-=6
            if cost<best[i][0]:best[i]=(cost,j)
    cap=[];k=0
    while k<n:
        j=best[k][1] or min(n,k+8)
        cap.append([k,' '.join(x['w'] for x in words[k:j])]);k=j
    shots=[]
    for i,s in cap:
        context=' '.join(w['w'] for w in words[max(0,i-6):i])
        role='review'
        if re.search(r'(?i)giả sử|nếu|phải ngồi giặt',s):role='hypothesis'
        elif re.search(r'(?i)là xong|hoàn tất',context) and re.search(r'(?i)chỉ cần|bàn chải|lưu ý',s):role='reminder'
        elif suggest(s)=='caution':role='warning'
        shots.append(dict(at=i,view=suggest(s),intent=role,focus='',change='',basis='review'))
    return dict(version=6,character=dict(id='mai'),grain=True,captionY=CAPTION_Y,anchors={},captions=cap,scenes=shots,tail=.42,cover=round(words[-1]['e']*.42,3),
                music=dict(track='energetic',db=-11),cues=[],fxGain=.38)

views={'problem','locate','action','macro','section','compare','context','caution','pack','offer','result'}
evidence_bases={'model','hypothesis','seller','quote','review','source'}
def compile_plan(plan,words,seconds,final=False):
    # Lift old 1506/1512 layouts in memory. Preserve higher editorial placements.
    plan['captionY']=min(CAPTION_Y,plan.get('captionY') or CAPTION_Y)
    # Legacy plans may include badges. Keep evidence in shot metadata only.
    plan.pop('disclosureY',None)
    v2=plan.get("version",1)>=2
    if v2:
        cast=plan.setdefault('character',dict(coat='amber',style='tuft'))
        if not isinstance(cast,dict) or cast.get('coat','amber') not in ('amber','marine','berry') or cast.get('style','tuft') not in ('tuft','clip'):
            raise ValueError("Unknown character palette or hairstyle")
        if plan.get('version')>=5:
            profiles=library()
            cid=cast.get('id')
            if cid is not None and cid not in profiles:raise ValueError('Unknown cast id')
            if cid is not None:cast['profile']=profiles[cid]
            else:cast.pop('profile',None)
    if plan.get("version",1)>=6 and "lid" in plan and not 0<plan["lid"]<1:
        raise ValueError("Measure the lid fraction from the top of the cutout")
    marks=plan['marks']=locate(words,plan.get('anchors',{}))
    def ix(i):
        if isinstance(i,str):i=marks[i]
        if type(i)!=int or not 0<=i<len(words):raise ValueError(f'Invalid index {i}')
        return i
    def check(a):
        if not a or a[0]!=0 or any(words[i]['s']>=words[j]['s'] for i,j in zip(a,a[1:])):
            raise ValueError('Use increasing anchors from the first word')
    caps=plan['captions']=[[ix(i),v] for i,v in plan['captions']]
    check([i for i,v in caps])
    if any(not v.strip() for i,v in caps):raise ValueError('Empty caption')
    plan['cues']=[[ix(i),*a] for i,*a in plan.get('cues',[])]
    for i,kind,*a in plan['cues']:
        if not 0<=words[i]['s']+(a[0] if a else 0)<seconds:raise ValueError('Sound outside movie')
    scenes=plan['scenes'];indices=[ix(x['at']) for x in scenes];check(indices)
    for k,(scene,i,j) in enumerate(zip(scenes,indices,indices[1:]+[len(words)])):
        basis=scene['basis'];view=scene['view'];note=scene.get('source','').strip()
        if view not in views or basis not in evidence_bases:raise ValueError(f'Invalid scene {k}')
        if v2:direct_stage(scene)
        if plan.get("version",1)>=6 and "camera" in scene:
            from choreography import CAMERAS, MOVES, PLACES
            if not plan["character"].get("profile"):
                raise ValueError("V6 camera presets require a character id")
            if plan.get("material")!="lip" and scene["camera"] in ("cutaway","overhead") and plan.get("drink") not in ("coffee","water"):
                raise ValueError("Use a custom shot for this product instead of the drink preset")
            if plan.get("material")!="lip" and scene["camera"]=="split" and not (scene.get("times") or scene.get("photo")):
                raise ValueError("Provide a second reference or reviewed comparison labels")
            if scene.get("times") and (len(scene["times"])!=2 or basis not in ("seller","quote","source")):
                raise ValueError("Name a source for both time claims")
            if scene.get("side") not in ("left","right") or scene.get("transition") not in ("flash","cut"):
                raise ValueError("Invalid side or transition")
            if "cadence" in scene and not (isinstance(scene["cadence"],(int,float)) and 0<scene["cadence"]<=3):
                raise ValueError("Invalid walking cycle rate")
            if scene["camera"] not in CAMERAS or scene.get("place") not in PLACES or scene.get("move") not in MOVES:
                raise ValueError(f"Invalid V6 direction at {scene['at']}")
        if final:
            if basis=='review' or any(not scene.get(v,'').strip() for v in ('focus','change')):
                raise ValueError(f'Direct scene {k} and choose its evidence basis')
            if basis in ('source','quote','seller') and not note:raise ValueError(f'Name evidence for scene {k}')
            if view in ('section','macro') and basis=='source' and not scene.get('observed'):
                raise ValueError(f'Scene {k}: use model for a simulated view, observed for real imagery only')
            if view=='section' and basis not in ('model','hypothesis','source'):raise ValueError('Disclose the schematic')
        raw=' '.join(w['w'] for w in words[i:j])
        start=words[i]['s'] if i else 0
        end=words[j]['s'] if j<len(words) else seconds
        if end<=start:raise ValueError('Invalid scene time')
        scene.pop('disclosure',None)
        scene.update(word=i,start=start,end=end,speech=raw,suggested=suggest(raw))
    plan['shots']=scenes
    plan.setdefault('review',[round(s['start']+.54*(s['end']-s['start']),3) for s in scenes])
    if any(not 0<=x<seconds for x in [*plan['review'],plan['cover']]):raise ValueError('Review time outside movie')
    return scenes
