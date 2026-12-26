"""Plan V8 art and emphasis on the actual ASR word clock, before rendering."""
import re
from sequence import norm

# Background, midtone, warm focus, type accent, secondary light
PALETTES = {
    "compare": ["#080b25","#261654","#df5487","#ff96b8","#73ffdd"],
    "finish": ["#180e29","#6c1c42","#e8a598","#ffc9ae","#a5d6bf"],
    "transfer": ["#10162b","#4a2f27","#c08a5b","#ffb58e","#67e6d6"],
    "coffee": ["#142135","#633543","#f2a674","#ffd89e","#81eed5"],
    "water": ["#0b153b","#17519e","#42b3c9","#90f1fc","#ffbe73"],
    "care": ["#132034","#126575","#47c5b5","#8affdf","#ffd093"],
    "studio": ["#130f33","#453588","#cd6293","#ffacc0","#80eadf"],
}

def design(plan, words, brand=None):
    scenes=plan["scenes"]
    route=plan.get("route")
    line=" ".join(w["w"].lower() for w in words)
    key=route or plan.get("drink") or ("care" if re.search(r"giày|da mặt|vết bẩn|rửa",line) else "studio")
    palette=PALETTES[key]
    art=plan["art"]=dict(theme=key,palette=palette,accent=palette[3])
    if brand:
        art["brand"]=brand
    if route=="compare":
        art["colors"]=["#311938","#914464","#48389b","#171437","#8981e2","#372060","#fc9c97"]
    cards=plan["titles"]=[]
    for n,s in enumerate(scenes):
        a=s["at"]
        b=scenes[n+1]["at"] if n+1<len(scenes) else None
        event=s["event"]
        part=words[a:b]
        tokens=[" ".join(norm(w["w"])) for w in part]
        text=" ".join(tokens)

        def find(token):
            return next((a+i for i,t in enumerate(tokens) if token in t.split()),a)

        def cue(label,style="card",x=505,y=310,*,start=a,stop=b,priority=2,**opts):
            cards.append(dict(text=label,style=style,at=start,until=stop,
                              priority=priority,x=x,y=y,**opts))

        if event=="match":
            cue("MUA SON" if "online" in text else "CHỌN SON","hook",501,300,
                accent="ONLINE?" if "online" in text else "MÀU NÀO?",priority=5)
            s["raiseAt"]=find("online")
        elif event=="worry" and route=="compare" and "lệch" in text:
            s["rackAt"]=find("lệch")
            cue("LỆCH MÀU?","hit",508,325,start=s["rackAt"],stop=s["rackAt"]+10 if s["rackAt"]+10 < (b or len(words)) else b,priority=4)
        elif event=="tube":
            cue(brand or ("SON TINT" if "tint" in line or "tin " in line else "THỎI SON"),
                "brand",505,365,priority=5)
            measure=re.search(r"\b(\d{1,3}|hai|ba|năm)\s*(?:gam|g)\b"," ".join(w["w"].lower() for w in part))
            if measure and re.search(r"(?:[.,]\s*|phẩy\s+|\d+\s+)$"," ".join(w["w"].lower() for w in part)[:measure.start()]):
                measure=None
            if measure:
                number=measure[1]
                s["measure"]=dict(at=next((a+i for i,t in enumerate(tokens) if t in (number,number+"g",number+"gam")),a),label={"hai":"2","ba":"3","năm":"5"}.get(number,number)+" g")
        elif event in ("pink","peach"):
            side=event=="pink"
            label="S02" if side else "S04"
            end=b
            if side and b is not None and scenes[n+1]["event"]=="peach":
                end=scenes[n+2]["at"] if n+2<len(scenes) else None
            s["focusAt"]=find("mã")
            cue(label,"shade",284 if side else 758,320,start=s["focusAt"],stop=end,
                group=f"shade-{n if side else n-1}",priority=7)
        elif event=="duo":
            if {"pink","peach"}<={q["event"] for q in scenes}:
                cue("S02","choice",490,347,accent="S04",priority=5)
            else:
                cue("CHỌN MÀU","brand",priority=5)
        elif event=="dry":
            cue("MÔI ĐANG","hook",500,298,accent="KHÔ NẺ?",priority=6)
        elif event=="matte":
            cue("SON LÌ","tag",365,330,to=[482,704],width=387)
        elif event=="fracture":
            cue("RÃNH MÔI","hit",y=316)
        elif event=="apply":
            cue("LƯỚT MỘT LỚP","card",y=290,width=680,size=74)
        elif event=="silk":
            cue("BỀ MẶT MÔI","tag",375,345,to=[558,737],width=522)
        elif event=="press":
            cue("NẶNG DÍNH?","hit",y=224)
        elif event=="fan":
            cue("BẢNG MÀU" if "màu" in text else "CHỌN SON","brand",y=271,priority=5)
        elif event=="rim":
            if not n:
                cue("DẤU SON?","hit",y=254,priority=6)
            else:
                cue("VÀNH LY","tag",364,280,to=[448,754],width=405,priority=5)
        elif event=="mask":
            cue("KHẨU TRANG?","card",y=312)
        elif event=="worry" and route=="transfer" and "trôi" in text:
            cue("TRÔI MÀU?","hit",y=222,start=find("trôi"))
        elif event=="layers":
            cue("LỚP TINT","tag",318,280,to=[486,524],width=410,priority=4)
        elif event=="tone" and "trà" in text:
            cue("TRÀ Ô LONG" if re.search("trà (ô )?long",text) else "TÔNG TRÀ","card",y=252)
        elif event=="cafe":
            cue("CÒN MÀU?","card",x=459,y=299,color=palette[4],width=590,priority=5)
        elif event=="veil" and ("lì" in text or "son liệt" in text) and route=="compare":
            cue("TINT BÓNG","finish",404,364,group=f"surface-{n}",priority=5)
            cue("SON LÌ","finish",652,928,start=find("như") if "như" in tokens else find("lì"),
                group=f"surface-{n}",priority=5)
        elif not route and not s.get("times") and not s.get("title") and s["camera"]!="cutaway":
            # Only highlight terms present in this phrase. Avoid making a claim
            # from a negation, a seller quote or a hypothesis.
            if s.get("basis") in ("seller","hypothesis") or re.search(r"\b(không|đừng|chưa|chẳng)\b",text):
                continue
            options=("giữ nhiệt","tủ lạnh","trao đổi nhiệt","cà phê","thêm đá","mở nắp",
                     "nước nóng","nước lạnh","vết bẩn","bám bụi","dính bùn","rửa mặt",
                     "dung tích","kích thước","trọng lượng","so sánh","giỏ hàng")
            term=next((w for w in options if re.search(r"\b"+w+r"\b",text)),None)
            if term:
                cue(term.upper(),y=218 if s["camera"] not in ("wide","tracking") else 1204,
                    start=find(term.split()[0]),height=116,size=70,color=palette[3])
    return plan
