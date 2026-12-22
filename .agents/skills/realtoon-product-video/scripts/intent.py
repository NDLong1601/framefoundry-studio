"""V3 scene decisions and timing. Semantic corrections precede macro selection."""
from director import clean,direct,split
import re
def classify(text):
    s=clean(text)
    if re.search(r'(không phải|không còn|chưa tới|sai giá|không được).{0,26}(đồng|[0-9]|nghìn|sao)',s):
        return 'review','Đối chiếu số liệu','none'
    if re.search(r'không (?:có tác dụng|thể|giúp|tạo bọt|làm sạch|gây (?:đau|ngứa|nóng)|còn (?:đau|ngứa|mùi))|chẳng (?:giúp|giải quyết)|vô ích',s):
        return 'negative','','cross'
    if re.search(r'không kịp khô|chưa khô|vẫn ướt|còn ẩm|ướt sũng',s):
        return 'damp','Chưa khô','wet'
    if re.search(r'\b(hạn chế|khuyên tránh|không hợp|không phù hợp|không nên|tránh|đừng|không dùng|không xịt|không bôi|không thoa|chống chỉ định|cẩn thận)\b',s):
        return 'warning','Lưu ý','caution'
    if 'da trơn' in s and 'giày vải' in s:
        return 'compare','Da trơn / Giày vải','compare'
    for rx,kind,label,fx in [
        (r'đau nhói|đau bụng|đau rát|quặn|đau buốt','pain','Khó chịu','pulse'),
        (r'ngứa|châm chích|kích ứng','irritation','Khó chịu','itch'),
        (r'mùi hôi|bốc mùi|hôi chân','smell','Mùi khó chịu','odor'),
        (r'nóng rát|nóng hầm|nóng bức','heat','Nóng','heat'),
        (r'lạnh cóng|lạnh buốt|lạnh chân','cold','Lạnh','cold'),
        (r'kiệt sức|mệt mỏi|ngán lắm|mệt quá','stress','','stress'),
        (r'vết (bẩn|ố)|chỗ bẩn|bẩn chút','detail','Vết bẩn','spot'),
        (r'giỏ hàng|bấm mua|chọn đúng loại','cta','Chọn đúng bộ' if 'loại' in s else 'Xem giỏ hàng','cart')]:
        if re.search(rx,s):return kind,label,fx
    return None

def locate(words,anchors):
    line=[];indices=[]
    for i,w in enumerate(words):
        for tok in clean(w['w']).strip().split():
            line.append(tok.strip('.,!?'));indices.append(i)
    marks={}
    for name,phrase in anchors.items():
        toks=[x.strip('.,!?') for x in clean(phrase).split()]
        hits=[indices[k] for k in range(len(line)) if line[k:k+len(toks)]==toks]
        if len(hits)!=1:raise ValueError(f'{name}: need one unambiguous phrase, found {len(hits)} for {phrase}')
        marks[name]=hits[0]
    return marks

def compile_plan(plan,words):
    ids=locate(words,plan.get('anchors',{}))
    plan['marks']=ids
    def idx(k):return k if isinstance(k,int) else int(k) if str(k).isdigit() else ids[k]
    plan['captions']=[[idx(i),line] for i,line in plan['captions']]
    plan['cues']=[[idx(i),*v] for i,*v in plan.get('cues',[])]
    edits={str(idx(k)):v for k,v in plan.get('direction',{}).items()}
    plan['direction']=edits
    goals={}
    for j,(i,line) in enumerate(plan['captions']):
        end=plan['captions'][j+1][0] if j+1<len(plan['captions']) else len(words)
        raw=' '.join(w['w'] for w in words[i:end])
        choice=classify(raw) or classify(line)
        edit=edits.get(str(i),{})
        if choice:
            kind,label,fx=choice
            if kind in ('review','negative','warning') and edit.get('kind',kind) not in ('warning','negative','review'):
                raise ValueError(f'Conflicting warning or denied claim at {i}')
            if kind=='review' and not (edit.get('reviewed') is True and edit.get('kind')=='negative'):
                edit={'kind':'review'}
            sound={'pulse':'pressure','stress':'pressure','wet':'drip','spot':'click','caution':'tap','cart':'click','itch':'rub','cold':'swish','heat':'fizz'}.get(fx)
            edit={'kind':kind,'label':label,'texture':None,'sound':sound,'value':'','fx':fx,**edit}
            if kind in ('negative','review'):
                edit.update(value='',texture=None,photo=None,label='',sound=None,fx='none' if kind=='review' else 'cross')
            edits[str(i)]=edit
        if edit:goals[i]=edit
    shots=direct(words,plan)
    for shot in shots:
        i=shot['word'];extra=goals.get(i,{})
        choice=classify(shot['speech'])
        if choice and i in goals:shot['trigger']='intent: '+choice[0]
        shot['effect']=extra.get('fx',{'time':'clock','warning':'caution','detail':'spot','scrub':'friction','wipe':'reveal','cta':'cart'}.get(shot['kind'],'none'))
        shot['target']=extra.get('target') or ('brow' if shot['effect']=='stress' else None)
        shot['action']=extra.get('action','')
        shot['result']=extra.get('result','')
        shot['mode']=extra.get('mode','present')
        shot['needsReview']=shot['kind']=='review' or (shot['effect'] not in ('none','cart','clock') and not shot['target'])
        if shot['kind']=='cta':
            shot['side']='left' if 'trái' in shot['speech'].lower() else 'right' if 'phải' in shot['speech'].lower() else plan.get('cartSide')
            if not shot['side']:shot['needsReview']=True
            if plan.get('cartSide') and shot['side']!=plan['cartSide']:raise ValueError('Voice and cart direction disagree')
    plan['shots']=shots
    return shots

def segment(words):
    cuts={i for i,_ in split(words)}
    for j in range(len(words)):
        text=clean(' '.join(w['w'] for w in words[j:j+9]))
        if re.match(r'không (?:có tác dụng|phải [\d]|kịp khô)|tuyệt đối tránh|hạn chế|chưa khô|đau nhói|đừng dùng|da trơn và giày vải',text):
            cuts.add(j)
            for k in range(j+1,min(len(words),j+5)):cuts.discard(k)
    keys=sorted(cuts|{len(words)})
    return [[k,' '.join(w['w'] for w in words[k:l])] for k,l in zip(keys,keys[1:])]
