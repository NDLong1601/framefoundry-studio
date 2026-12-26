"""Voice beats, blocking, framing and visual history for the 2.5D renderer."""

import re
from collections import Counter

from sequence import draft, norm, suggest

# Match word boundaries before deciding camera cuts. Multiple words can share an ASR token.
BEATS = [
    (r"khỏi phải|đâu cần", "resolve"),
    (r"đừng|không nên|tránh dùng|không được|không cần|chớ|không phải|không (?:xịt|chà|lau)", "stop"),
    (r"theo (?:hãng|nhà bán|nhà sản xuất)", "claim"),
    (r"(?:bấm |nhấn )?giỏ hàng|đặt hàng|chốt đơn", "order"),
    (r"nghĩ bụng|tưởng tượng|cứ tưởng|cứ nghĩ|giả sử|nếu như", "dream"),
    (r"muốn uống lạnh|thêm đá|bỏ đá|cho đá|thả đá", "ice"),
    (r"muốn uống nóng|pha nóng|đậy nắp", "hot"),
    (r"(?:rồi )?(?:cho|đặt|cất|bỏ|để)(?: \w+){0,3} (?:tủ lạnh|ngăn mát)", "store"),
    (r"(?:sáng ra )?mở nắp|vặn nắp|bật nắp", "open"),
    (r"(?:mình )?pha cà phê|rót cà phê|rót nước", "pour"),
    (r"lạnh hổng ra lạnh|tại mình thôi|hóa ra|thì ra|ôi trời|trời ơi", "realize"),
    (r"(?:cốc|bình) giữ nhiệt (?:sinh ra|giúp|có tác dụng)|ngăn (?:nóng|nhiệt)|trao đổi nhiệt", "heat"),
    (r"(?:nên cái )?tủ lạnh có cố|ngăn mát cũng", "resist"),
    (r"(?:mang |xách |đem )?đi (?:làm|chơi|học|ra|bộ)|ra ngoài|xuống phố|trên đường", "walk"),
    (r"(?:về nhà )?(?:ngồi giặt|cúi xuống|ngồi xổm|buộc dây|cởi giày)", "bend"),
    (r"(?:về nhà )?(?:ngồi|nghỉ tay|thư giãn|nghỉ trưa)", "sit"),
    (r"về nhà|vào bếp|tới văn phòng|đến công viên", "context"),
    (r"vết bẩn|dính bùn|lấm lem|ố vàng|lấm bẩn|ướt nhẹp|bám bụi|khó chịu", "problem"),
    (r"xịt|nhấn vòi|ấn vòi|bóp|lấy một|thoa|rửa mặt", "use"),
    (r"chà|lau|miết|kỳ cọ|xoa đều", "detail"),
    (r"dung tích|kích thước|trọng lượng|thể tích", "spec"),
    (r"nhỏ gọn|vừa tay|cầm trên tay|gọn nhẹ", "hold"),
    (r"hai loại|hai phiên bản|so với|khác nhau", "compare"),
    (r"sạch rồi|là xong|thế là|sẵn sàng|xong rồi", "resolve"),
]
PATTERNS = [(re.compile(r"^(?:" + p + r")\b"), k) for p, k in BEATS]
DRINKS = {"pour", "ice", "hot", "heat", "resist"}
VIEWS = dict(
    stop="caution",
    claim="pack",
    order="offer",
    dream="context",
    ice="action",
    hot="action",
    store="action",
    open="locate",
    pour="action",
    realize="problem",
    heat="section",
    resist="context",
    walk="context",
    bend="context",
    sit="context",
    problem="problem",
    use="action",
    detail="macro",
    spec="pack",
    hold="pack",
    compare="compare",
    resolve="result",
)
OPTIONS = dict(
    stop="reaction medium",
    claim="hero pov",
    order="hero medium low",
    dream="imagine",
    ice="overhead",
    hot="insert",
    store="inside",
    open="reaction shoulder",
    pour="overhead",
    realize="wide medium reaction",
    heat="cutaway",
    resist="inside",
    walk="tracking wide",
    bend="wide tracking",
    sit="wide medium",
    problem="reaction wide shoulder",
    use="pov shoulder",
    detail="insert shoulder",
    spec="hero insert",
    hold="pov medium",
    compare="shoulder pov medium",
    resolve="wide tracking medium",
    context="wide medium tracking shoulder pov low",
    pack="hero low pov",
    macro="insert shoulder",
    action="pov shoulder",
    caution="reaction medium",
    offer="hero low medium",
    result="wide tracking",
    locate="insert shoulder",
    section="insert shoulder",
)
ACTORS = {"wide", "tracking", "medium", "reaction", "shoulder"}
CAMERAS = ACTORS | {"inside", "imagine", "overhead", "insert", "pov", "cutaway", "hero", "low", "split"}
MOVES = ("push", "pan", "hold", "pull")
PLACES = ("home", "street", "park", "bath", "studio")
ACTIONS = dict(
    walk="Bước đi mang theo sản phẩm",
    bend="Hạ trọng tâm, nhìn xuống",
    sit="Ngồi nghỉ trên ghế",
    stop="Giơ tay ngăn lại",
    realize="Khựng lại, đổi hướng nhìn",
    problem="Phản ứng trước vấn đề",
    resolve="Nâng sản phẩm, vẫy tay",
    store="Hạ sản phẩm vào ngăn mát",
    pour="Rót từ phía trên",
    heat="Theo dòng nhiệt qua thành cốc",
    resist="Không khí lạnh lướt quanh cốc",
    ice="Viên đá rơi qua miệng cốc",
    hot="Đậy nắp sau khi pha",
    dream="Chuyển qua hình dung",
    open="Nhìn kỹ phần nắp",
    hold="Nâng vật lên ngang tầm nhìn",
)


def beats(words, duration, drink, variant):
    tokens = [" ".join(norm(w["w"])) for w in words]
    marks = [(0, None)]
    until = 0
    for i, w in enumerate(words):
        if i < until:
            continue
        time = w["s"]
        line = " ".join(tokens[i : i + 10])
        previous, kind = marks[-1]
        gap = time - (words[previous]["s"] if previous else 0)
        found, span = None, 0
        for pattern, event in PATTERNS:
            m = pattern.match(line)
            if m and (drink or event not in DRINKS):
                found, span = event, len(m.group().split())
                break
        if found:
            until = i + 1
            while until < len(words) and len(" ".join(tokens[i:until]).split()) < span:
                until += 1
            if kind == "resolve" and found in ("store", "bend") and gap < 2.4:
                continue
            if (
                kind == "stop"
                and found in ("use", "detail", "store", "hot", "ice", "pour", "open")
                and gap < 2.2
            ):
                continue
            if found == kind and gap < 3.2:
                continue
            if gap < 0.86 or duration - time < 0.72:
                if found == "stop" or kind is None:
                    marks[-1] = (previous, found)
                continue
            marks.append((i, found))
    out = []
    for (a, event), (b, _) in zip(marks, marks[1:] + [(len(words), None)]):
        out.append((a, event))
        end = duration if b == len(words) else words[b]["s"]
        while end - words[a]["s"] > 3.55 + 0.21 * (variant % 3):
            target = words[a]["s"] + 2.18 + 0.22 * (variant % 3)
            choices = [
                j
                for j in range(a + 1, b)
                if words[j]["s"] - words[a]["s"] >= 1.35 and end - words[j]["s"] >= 1.14
            ]
            if not choices:
                break
            a = min(
                choices,
                key=lambda j: abs(words[j]["s"] - target) - min(0.6, words[j]["s"] - words[j - 1]["e"]),
            )
            out.append((a, event if event in ("claim", "stop") else None))
    return out


def script(words, duration, profile, index, trial=0):
    plan = draft(words)
    variant = index + trial
    plan.update(version=8, poster={"style":"chibi","theme":"auto"}, character={"id": profile["id"]}, scenes=[])
    plan["music"]["track"] = "melodic" if index % 3 == 2 else "energetic"
    from art_direction import design
    from beauty import direct
    if direct(plan, words, duration, variant):
        return design(plan,words)
    full = " ".join(norm(" ".join(w["w"] for w in words)))
    drink = bool(re.search(r"\b(cốc|bình|ly) giữ nhiệt\b", full))
    # A short excerpt may start after the product name. Require both vessel and drink cues.
    vessel = bool(re.search(r"\b(cốc|ly|bình)\b", full))
    iced = bool(re.search(r"\b(?:thả|bỏ|thêm|cho) đá\b", full))
    thermal = drink or (vessel and iced and "ngăn nóng lạnh" in full)
    drink = drink or (vessel and iced and "uống" in full)
    coffee = drink and "cà phê" in full
    plan["drink"] = "coffee" if coffee else "water" if drink else ""
    cuts = beats(words, duration, drink, variant)
    # The measured lid, fridge and pouring presets use a right-handed grip.
    left_handed = bool(variant % 2) and not any(e in ("open", "store", "pour", "hot") for _, e in cuts)
    seen = Counter()
    place = "bath" if "rửa mặt" in full else "home"
    for i, (a, event) in enumerate(cuts):
        b = cuts[i + 1][0] if i + 1 < len(cuts) else len(words)
        text = " ".join(w["w"] for w in words[a:b])
        line = " ".join(norm(text))
        view = VIEWS.get(event) or suggest(re.sub(r"\blạnh\b", "", line))
        if view == "caution":
            event = "stop"
        if not event and view == "section":
            view = "macro"
        event = event or view
        if event == "walk":
            place = "street" if variant % 2 == 0 else "park"
        if "ngồi giặt" in line or re.search(r"\b(phòng tắm|nhà tắm|bồn rửa)\b", line):
            place = "bath"
        if event in ("store", "open", "pour", "resist", "hot", "ice") or line.startswith(
            ("về nhà", "vào bếp")
        ):
            place = "home"
        if "công viên" in line:
            place = "park"
        if "văn phòng" in line:
            place = "studio"
        if "tủ lạnh" in line and event == "resolve":
            place = "home"
        choices = OPTIONS[event].split()
        # Do not infer a hot liquid, lid shape or iced coffee from an unrelated pack shot.
        if event == "context" and i + 1 < len(cuts) and cuts[i + 1][1] == "walk":
            choices = ["pov", "low", "hero"]
        if event == "pour":
            choices = ["overhead", "shoulder", "medium"] if coffee else ["pov", "shoulder"]
            if coffee and (words[b]["s"] if b < len(words) else duration) - words[a]["s"] < 1.1:
                choices = ["overhead"]
        if (
            event == "store"
            and (variant // 3) % 2 == 1
            and (words[b]["s"] if b < len(words) else duration) - words[a]["s"] >= 0.95
        ):
            choices = ["wide"]
        if event == "heat" and not thermal:
            choices = ["insert", "pov"]
        if event == "dream" and not (coffee and "đá" in line):
            choices = ["imagine", "reaction"]
        if event == "hot" and not coffee:
            choices = ["insert", "pov"]
        if event == "context" and len(cuts) > 1 and i == len(cuts) - 1:
            choices = ["wide", "medium", "tracking"]
        if (
            duration >= 8
            and event in ("context", "resolve", "realize", "problem", "walk")
            and not any(s["camera"] in ("wide", "tracking") for s in plan["scenes"])
        ):
            choices = [k for k in choices if k in ("wide", "tracking")] or ["wide"]
        if event == "realize" and i and cuts[i - 1][1] == "open" and duration < 8:
            choices = ["wide", "medium"]
        if (
            i == len(cuts) - 1
            and not any(s["stage"] == "actor" for s in plan["scenes"])
            and event in ("detail", "use", "macro", "locate", "pack")
        ):
            choices = ["shoulder", "medium"]
        last = plan["scenes"][-1]["camera"] if i else None
        pick = variant // 6 if event == "open" else variant // 12 if event == "realize" else variant
        offset = (pick + seen[event]) % len(choices)
        order = choices[offset:] + choices[:offset]
        camera = min(order, key=lambda k: (k == last, seen["cam:" + k]))
        seen["cam:" + camera] += 1
        seen[event] += 1
        stage = (
            "actor"
            if camera in ACTORS
            else "macro"
            if camera in ("overhead", "insert")
            else "section"
            if camera == "cutaway"
            else "compare"
            if camera == "split"
            else "pack"
        )
        pose = (
            event
            if event in ("sit", "walk", "bend", "stop", "resolve", "problem", "realize")
            else "walk"
            if camera == "tracking"
            else "present"
        )
        basis = (
            "seller"
            if event == "claim"
            else "hypothesis"
            if event == "dream" or re.search(r"\b(nếu|giả sử)\b", line)
            else "quote"
            if view == "offer" or event == "spec"
            else "model"
        )
        scene = dict(
            at=a,
            view=view,
            stage=stage,
            camera=camera,
            event=event,
            pose=pose,
            place=place,
            # A front-facing character's right hand appears on screen left.
            # Reverse the screen convention for POV and over-the-shoulder shots.
            side="left" if (camera in ("pov", "shoulder")) != left_handed else "right",
            move=MOVES[(variant + i + variant // 4) % 4],
            transition="flash" if event == "dream" or (i and cuts[i - 1][1] == "dream") else "cut",
            mood="surprise"
            if event == "realize"
            else "joy"
            if event in ("walk", "resolve", "order", "hold")
            else "stop"
            if event == "stop"
            else "concern"
            if view == "problem"
            else "focus",
            focus=text,
            change=ACTIONS.get(event, "Đổi cỡ cảnh, hướng mắt đến chi tiết trên ảnh gốc"),
            fraction=0.82 if re.search(r"\b(nắp|vòi|đầu)\b", line) else 0.18 if "đáy" in line else 0.5,
            basis=basis,
            source=f"Voice {words[a]['s']} s" if basis in ("seller", "quote") else "",
        )
        if event == "dream" and coffee and "đá" in line:
            scene["iced"] = True
        if event == "pour" and coffee and camera != "overhead":
            scene["leadIn"] = True
        if event == "store" and camera == "wide":
            scene["leadIn"] = True
        if event in ("open", "hot", "use", "detail", "compare", "problem", "bend"):
            scene["checkAction"] = True
        if event == "heat" and camera != "cutaway":
            scene["view"] = "macro"
        if event == "hot" and not coffee:
            scene["event"] = "locate"
        plan["scenes"].append(scene)
        sound = dict(
            store="swish",
            dream="spark",
            ice="splash",
            open="click",
            hot=None if coffee and camera == "insert" else "tap",
            heat="scan",
            order="click",
            resolve="chime",
            problem="thump",
            stop="tap",
            realize="pop",
            spec="ping",
            use="swish",
            detail="lens",
        ).get(event)
        if pose == "walk":
            scene["cadence"] = round(0.92 * profile["tempo"], 4)
            duration_s = (words[b]["s"] if b < len(words) else duration) - words[a]["s"]
            step_duration = 0.5 / scene["cadence"]
            j = 0
            while j * step_duration < duration_s - 0.075:
                plan["cues"].append([a, "step", round(j * step_duration, 4), 0.76])
                j += 1
        elif sound:
            plan["cues"].append([a, sound])
    plan["cover"] = round(min(0.86, duration * 0.54), 3)
    return design(plan,words)


def rhythm(plan):
    return [
        "/".join(s.get(k, "") for k in ("camera", "pose", "transition", "event")) for s in plan["scenes"]
    ]


def review(shots):
    length = shots[-1]["end"]
    table = sum(s["end"] - s["start"] for s in shots if s.get("table") or s.get("stage") == "bench")
    cameras = [s.get("camera", "custom") for s in shots]
    warnings = []
    if table > length * 0.15:
        warnings.append("table")
    if length >= 28 and len(set(cameras)) < 5:
        warnings.append("framing")
    if length >= 28 and len({s.get("place") for s in shots}) < 2:
        warnings.append("location")
    if length >= 8 and not set(cameras) & {"wide", "tracking"}:
        warnings.append("full-body")
    if any(s.get("checkAction") for s in shots):
        warnings.append("check-action")
    if any(a == b == c for a, b, c in zip(cameras, cameras[1:], cameras[2:])):
        warnings.append("repeated-shot")
    return dict(cameras=cameras, tableSeconds=round(table, 3), warnings=warnings)
