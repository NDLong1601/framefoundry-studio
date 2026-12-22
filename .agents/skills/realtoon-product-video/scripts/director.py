"""Vietnamese editorial rules. Each shot references a word, never a hard-coded second."""
import re, unicodedata
def clean(s):
    return re.sub(r'[^\w.,%]+',' ',unicodedata.normalize('NFC',s).casefold()).strip(' ,.')
RULES=[
    ('warning',r'hạn chế|không (?:nên|được|dùng|phù hợp)|đừng (?:dùng|thử|xịt)|không (?:phải thuốc|xịt|thoa)|chống chỉ định|tránh (?:xa|dùng|bôi)|lưu ý|cẩn thận','Lưu ý','tap'),
    ('price',r'(?<![a-z])đồng\b(?! (?:hồ|thời|đều|ý|bộ|phục|hành|nghiệp))|giá (?:chỉ|bán|là)|\d+\s?(?:k\b|đ\b)|nghìn (?:đồng|thôi|rưỡi|bốn phẩy|một trăm)|(?:trăm|mươi|chín|tám|bảy|sáu|năm|bốn|ba|hai|một) nghìn(?! (?:lượt|đánh|người|đơn))','Giá tham khảo','coin'),
    ('rating',r'(?:(?:một|hai|ba|bốn|năm) phẩy \w+|phẩy \w+|\d(?:[.,]\d)?) sao|đánh giá','Đánh giá','spark'),
    ('cta',r'giỏ hàng|đặt hàng|bấm mua|chốt đơn|nhấn mua','Xem giỏ hàng','click'),
    ('bundle',r'mua .{1,15}(?:được|tặng)|combo|mua kèm|tặng kèm','Trọn bộ','snap'),
    ('count',r'^(?:một|hai|ba|bốn|\d+)\s+(?:túi|chai|hộp|bàn chải|lọ|tuýp|gói)\b','Trong bộ','pop'),
    ('wipe',r'lau (?:bọt|nhẹ|lại|sạch|khô|bằng)|khăn mềm','Lau nhẹ','wipe'),
    ('scrub',r'chà (?:chậm|nhẹ|bằng|đều)|kỳ cọ','Chà nhẹ','rub'),
    ('water',r'làm ướt|làm ẩm|nhúng|giọt nước','Làm ẩm','drip'),
    ('wash',r'ngâm|xả nước','Làm ướt','water'),
    ('foam',r'xịt bọt|tạo bọt|dạng bọt|bọt (?:kem|mịn|xốp|trắng)|lớp bọt','Dạng bọt','fizz'),
    ('fabric',r'giày vải|vải (?:dệt|bông|mềm)|sợi vải|lớp vải|lông cừu|lông nhung','Bề mặt vải','swish'),
    ('leather',r'da trơn|da tổng hợp|bề mặt nhẵn|da giày','Mặt da','swish'),
    ('serum',r'giọt serum|lỏng nhẹ|dạng gel|dạng lỏng|sánh mịn|kết cấu|chất kem','Kết cấu','drip'),
    ('mist',r'phun sương|dạng sương|xịt (?:nhẹ|đều|một|ra|vào)|tia xịt','Tia xịt','spray'),
    ('ingredient',r'thành phần|chiết xuất|tinh chất|có chứa|vitamin|nước cất|tinh dầu','Thành phần','snap'),
    ('step',r'bước (?:một|hai|ba|\d+)|đầu tiên|tiếp theo','Cách dùng','tap'),
    ('time',r'phơi|không kịp khô|chờ (?:một|\d+)|mấy hôm','Thời gian','tick'),
    ('detail',r'chỗ bẩn|mũi (?:và|với) đế|vết bẩn|vết ố','Chi tiết','pop')]
TEXTURES={'foam','water','fabric','leather','serum','mist'}
def resolve(phrase):
    s=clean(phrase)
    for kind,rx,label,sfx in RULES:
        m=re.search(r'\b(?:'+rx+r')',s)
        if m and kind=='price' and re.search(r'nghìn (lượt|đánh|người|đơn)',s):continue
        if m:return kind,label,sfx,m.group()
    return None

def split(words):
    # Bias starts to the first word of a product phrase, even across ASR line breaks.
    cuts={0}
    for i,w in enumerate(words):
        if i and w['s']-words[i-1]['e']>.39:cuts.add(i)
        phrase=clean(' '.join(x['w'] for x in words[i:i+6]))
        for _,rx,_,_ in RULES:
            if re.match(rx,phrase) and i-max(cuts)>=2:
                cuts.add(i);break
        if i-max(cuts)>=6 or (i>max(cuts)+2 and words[i-1]['w'].endswith(('.', '?', '!', ','))):cuts.add(i)
    order=sorted(cuts|{len(words)})
    return [[i,' '.join(x['w'] for x in words[i:j])] for i,j in zip(order,order[1:])]

def direct(words,plan):
    captions=plan['captions'];shots=[]
    edits=plan.get('direction',{})
    if set(edits)-{str(i) for i,_ in captions}:raise ValueError('direction keys must match caption starts')
    for j,(i,line) in enumerate(captions):
        end=captions[j+1][0] if j+1<len(captions) else len(words)
        raw=' '.join(w['w'] for w in words[i:end])
        match=resolve(line) or resolve(raw)
        # Resolve ambiguous numbers and negatives across caption boundaries.
        near=clean(' '.join(w['w'] for w in words[i:end+4]))
        if match and match[0]=='price' and re.search(r'nghìn (lượt|đánh|người|đơn)',near):
            match=None
        if match and match[0]=='price' and 'đồng hồ' in near:
            match=None
        override=edits.get(str(i),{})
        if not match and i and not override and shots and words[i]['s']-shots[-1]['start']<3.2:continue
        kind,label,fx,why=match or (('hook','','thump','opening') if not i else ('story','',None,'context'))
        if j==0 and kind=='story':kind='hook'
        shot=dict(word=i,start=words[i]['s'] if i else 0,kind=kind,label=label,sound=fx,trigger=why)
        shot.update({k:v for k,v in override.items() if k in ('kind','label','sound','texture','value','photo','camera')})
        key=shot['kind']
        if key in TEXTURES:shot.setdefault('texture',key)
        shot.setdefault('camera','macro' if shot.get('texture') else 'pack' if key in ('bundle','count','price','rating','cta','hero') else 'medium')
        if key in ('count','price','rating','bundle'):
            value=line.strip(' .,')
            if key in ('price','rating') and not re.fullmatch(r'\d+[\d.,]*\s*(đồng|đ|sao)',value,re.I):value=''
            shot.setdefault('value',value)
        if shots and not override and key==shots[-1]['kind'] and key not in ('count','step','story'):continue
        shots.append(shot)
    for j,shot in enumerate(shots):
        nxt=shots[j+1] if j+1<len(shots) else None
        idx=nxt['word'] if nxt else len(words)
        shot['end']=nxt['start'] if nxt else words[-1]['e']+plan.get('tail',.4)
        shot['speech']=' '.join(w['w'] for w in words[shot['word']:idx])
    return shots
