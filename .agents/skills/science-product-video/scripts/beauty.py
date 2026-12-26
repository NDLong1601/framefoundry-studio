"""Phrase-driven cosmetic scenes. Illustrative colours only, never inferred swatches."""
import math
import re
from sequence import norm

# Camera, intent, visual action, sound and its normalized contact instant.
ACTIONS = {
    "dry": ("insert","problem","Vết khô chạy dọc rãnh môi","tick",.43),
    "matte": ("pov","action","Cọ kéo lớp màu lì qua môi","stroke",.25),
    "fracture": ("insert","problem","Phóng vào rãnh đọng son, lớp màu tách ra","thump",.36),
    "worry": ("reaction","problem","Nhíu mày, nhìn xuống rồi mím môi","cloth",.45),
    "lick": ("reaction","caution","Chạm môi rồi cau mày","tap",.38),
    "tube": ("hero","pack","Đưa nhãn sản phẩm về phía sáng","swish",.19),
    "apply": ("pov","action","Chất son dàn theo đầu cọ","stroke",.25),
    "silk": ("insert","macro","Dải sáng chạy theo đường cong, giữ lại vân môi","spark",.48),
    "press": ("reaction","problem","Mím rồi hé môi theo nhịp nói","tap",.44),
    "ready": ("wide","context","Ngồi chuẩn bị, ngước nhìn màu vừa chọn","cloth",.34),
    "present": ("wide","context","Đưa son lên rồi chỉ vào sản phẩm","cloth",.47),
    "walk": ("tracking","context","Bước ra phố mang theo son",None,0),
    "smile": ("medium","result","Ngước mắt và mỉm cười","chime",.53),
    "match": ("pov","problem","So màu kỳ vọng trên điện thoại với gương mặt","tick",.44),
    "phone": ("medium","context","Đưa máy lên, mắt dõi theo phản hồi","tap",.42),
    "pink": ("split","compare","So hai mẫu, nhấn bên hồng","stroke",.25),
    "peach": ("split","compare","Đổi trọng tâm sang màu ấm","stroke",.25),
    "veil": ("insert","compare","Đặt hai vệt lì và bóng dưới cùng ánh sáng","swish",.28),
    "rim": ("insert","locate","Lấy nét vào dấu son trên vành ly","ping",.35),
    "mask": ("imagine","problem","Hình dung son in lên khẩu trang","cloth",.42),
    "sip": ("medium","action","Nâng ly, môi chạm vành, hạ ly","tap",.52),
    "layers": ("cutaway","section","Giảm dần phản quang, giữ lớp màu trong hình vẽ","swish",.62),
    "tone": ("reaction","compare","Quan sát màu trên chân dung cùng ánh sáng","spark",.57),
    "fan": ("hero","offer","Trở về cận môi, mím nhẹ rồi mở quạt màu","chime",.39),
    "duo": ("split","offer","Quét màu trên cùng gương mặt, giữ hai tông và nhãn","chime",.39),
    "cafe": ("low","offer","Chuyển từ dấu trên ly tới son cạnh cửa sổ","chime",.39),
}

def direct(plan, words, duration, variant):
    tokens, owner = [], []
    for i,w in enumerate(words):
        for x in norm(w["w"]):
            tokens.append(x)
            owner.append(i)
    line = " ".join(tokens)
    if not re.search(r"\bson\b", line) or not re.search(r"\b(môi|tint|son lì|son bóng|son tin|mua son online|thỏi son|mã s0[24])\b",line):
        return False
    compare = bool(re.search(r"\bmã (s|màu)|\bs0[24]\b|chọn màu|lệch (màu|hẳn)",line))
    transfer = bool(re.search(r"thành (ly|cốc)|trà sữa|khẩu trang|dây ra",line))
    route = "compare" if compare else "transfer" if transfer else "finish"
    opening = {"compare":"match","transfer":"rim","finish":"dry" if re.search("khô|nẻ|bong",line) else "apply"}[route]
    end = {"compare":"duo","transfer":"cafe","finish":"fan"}[route]
    plan.setdefault("poster",{}).update(title={
        "finish":"Chuyện đôi môi\nSon tint bóng",
        "compare":"Hai tông son\nChọn màu nào?",
        "transfer":"Sau một ngụm\nCòn màu không?"
    }[route],sub="Son tint")
    hits = {0:opening}
    rules = [
        (r"cũng (quẹt|quen)|thoa son lì","matte"),
        (r"tới trưa|đọng thành","fracture"),
        (r"nhìn phát chán|lại la làng|vẫn ngại","worry"),
        (r"càng (liếm|lím)|liếm môi","lick"),
        (r"thay vì","veil"),
        (r"dòng son|thử đổi|nhưng tao thấy","tube"),
        (r"chất son lỏng|thoa lên|quẹt lên","apply"),
        (r"vừa cấp ẩm|căng mọng|che mờ","silk"),
        (r"nhiều bà|nặng dính","press"),
        (r"nhưng dòng|với (lại )?chất son|nền màu","smile"),
        (r"hợp (đánh|trang)|đi học|đi làm|giá học sinh|học sinh|hoặc trang điểm|đang tìm","walk"),
        (r"phản hồi|tao soi|hội chị em|xin review","phone"),
        (r"mã (s ?0?2|s không hai)|s02","pink"),
        (r"(?:còn )?mã (s ?0?4|s không bốn)|s04","peach"),
        (r"chứ không đậm|so với son lì","veil"),
        (r"hay bị dính|khẩu trang","mask"),
        (r"thực ra|thật ra|uống thử","sip" if transfer else "smile"),
        (r"dây nhẹ|dính (ly|cốc)","rim"),
        (r"(?:là )?lớp (tin|tint)|lớp màu bên dưới","layers"),
        (r"mấy bạn môi|da ngăm|trà ô long|trà lông|hay hoa hồng","tone"),
        (r"(?:thì )?bấm (?:giỏ|dở)|giỏ hàng|đặt hàng",end)
    ]
    for pattern,event in rules:
        for m in re.finditer(r"\b(?:"+pattern+r")\b",line):
            hits.setdefault(owner[line[:m.start()].count(" ")],event)
    cuts=[]
    for i,event in sorted(hits.items()):
        start = words[i]["s"] if i else 0
        if cuts and start-cuts[-1][2]<.85 and event in ("pink","peach","veil",end) and len(cuts)>1 and cuts[-1][1]!=event:
            cuts.pop()
        if cuts and (start-cuts[-1][2]<.85 or duration-start<.8 or
                     (event==cuts[-1][1] and event!="tone")):
            continue
        cuts.append((i,event,start))
    # Last shot also spans the tail and the final fractional frame.
    duration=math.ceil((duration+plan["tail"])*30)/30
    scenes=[]
    plan.update(autoReframe=True,material="lip", route=route, cues=[], scenes=scenes, variant=variant%3)
    for n,(i,event,start) in enumerate(cuts):
        stop = cuts[n+1][2] if n+1<len(cuts) else duration
        if event=="walk":
            event={"compare":"ready","transfer":"present"}.get(route,event)
        camera,view,action,sound,impact = ACTIONS[event]
        if event in ("apply","matte"):
            impact = round(min(.18,.27/(stop-start)),4)
        place = ("park" if transfer else "home" if compare else "street") if event=="walk" else "home" if camera in ("medium","reaction") else "studio"
        if event=="ready":
            place="home"
        if event=="present":
            place="park"
        if event=="phone" and transfer:
            camera="pov"
        scene=dict(at=i,event=event,view=view,camera=camera,basis="model",change=action,
                   focus=action,pose="walk" if event=="walk" else "present",place=place,
                   side="right",move="push" if n%2==0 else "pull",transition="cut",
                   contact=impact, toneIndex=sum(s["event"]=="tone" for s in scenes))
        if event in ("walk","ready","present"):
            # The blocking rig puts the product opposite the side of entry.
            scene["side"]="left"
            scene["pose"]={"walk":"walk","ready":"sit","present":"resolve"}[event]
            scene["lipShade"] = {"compare":"#df694f","finish":"#c03b66","transfer":"#c03b66"}[route]
        if view=="action":
            scene["stage"]="actor" if event=="sip" else "macro"
        scenes.append(scene)
        if event=="walk":
            scene["cadence"]=.93
            for j in range(int((stop-start)*1.86)):
                plan["cues"].append([i,"step",round(j/1.86,3),.45])
        elif sound:
            plan["cues"].append([i,sound,round((stop-start)*impact,3),.48])
    hero=next((a for a in cuts if a[1]=="tube"),cuts[0])
    plan["cover"]=round(min(duration-.05,hero[2]+.63),3)
    return True



def check_contacts(shots, trace, fps=30):
    """Verify actual collected draw events against the word-relative schedule."""
    checks = []
    for shot in shots:
        event = shot.get("event")
        if event not in ("matte", "apply", "sip") or shot.get("take"):
            continue
        first = math.ceil(shot["start"] * fps - 1e-7)
        stop = math.ceil(shot["end"] * fps - 1e-7)
        kind = "sip" if event == "sip" else "lip"
        samples = []
        for frame in range(first, stop):
            entries = trace.get(frame, trace.get(str(frame), []))
            marks = [a for a in entries if a.get("kind") == kind]
            if len(marks) != 1:
                raise ValueError(f"Missing {kind} trace at frame {frame}")
            samples.append(marks[0])
        if kind == "sip":
            touched = [i for i,a in enumerate(samples) if a["amount"] >= .999999]
            if not touched or any(a["mark"] > 0 for a in samples[:touched[0]]):
                raise ValueError("Missing sip or early stain")
            if max(math.dist(samples[i]["mouth"], samples[i]["rim"]) for i in touched) > 2:
                raise ValueError("Cup misses mouth")
            if samples[-1]["mark"] < .95:
                raise ValueError("Missing stain after sip")
        else:
            touched = [i for i,a in enumerate(samples) if a["down"]]
            sides = [samples[i]["side"] for i in touched]
            if set(sides) != {1,-1} or sides != sorted(sides,reverse=True):
                raise ValueError("Wrong lip stroke order")
        expected = (shot["start"] + (shot["end"]-shot["start"]) * shot["contact"]) * fps
        contact = first+touched[0]
        if abs(contact-expected) > 2:
            raise ValueError(f"Late or early {event} at frame {contact}")
        checks.append(dict(event=event,frame=contact,offsetFrames=round(contact-expected,3)))
    return checks
