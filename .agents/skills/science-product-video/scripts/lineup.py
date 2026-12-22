"""Persistent round robin, voice-aware scene plans and duplication checks."""

import hashlib
import re
from difflib import SequenceMatcher

from sequence import draft, library, norm, suggest

PLACES = ("home", "workshop", "terrace", "gallery", "evening")
MOVES = ("push", "slide", "pull", "hold")


def fingerprint(*parts):
    return hashlib.sha256(repr(parts).encode()).hexdigest()


def assign(history, text, product=None):
    profiles = library()
    recent = [it["actor"] for it in history if it.get("product") == product and it["actor"] in profiles]
    blocked = set(recent[-(len(profiles) - 1) :]) if len(profiles) > 1 else set()
    choices = [p for p in profiles.values() if p["id"] not in blocked]
    # Prioritize the product rotation, then the least recently used cast across products.
    last = {it["actor"]: i for i, it in enumerate(history)}
    tokens = " " + " ".join(norm(text)) + " "
    return max(
        choices, key=lambda p: (-last.get(p["id"], -1), sum((" " + k + " ") in tokens for k in p["match"]))
    )


def script(words, duration, profile, index, trial=0):
    plan = draft(words)
    plan["character"] = {"id": profile["id"]}
    plan["music"]["track"] = "melodic" if index % 3 == 2 else "energetic"
    cuts = [0]
    for at, _ in plan["captions"][1:]:
        t = words[at]["s"]
        elapsed = t - (words[cuts[-1]]["s"] if cuts[-1] else 0)
        if (
            duration - t > 0.78
            and elapsed >= 1.28
            and (
                elapsed >= 2.3
                or (len(cuts) == 1 and duration >= 3.6 and duration - t <= 2.75)
                or words[at - 1]["e"] + 0.18 < t
                or suggest(" ".join(w["w"] for w in words[at : at + 5])) != "context"
            )
        ):
            cuts.append(at)
    plan["scenes"] = []
    settings = index + trial + index // 10
    place = PLACES[settings % len(PLACES)]
    for i, (a, b) in enumerate(zip(cuts, cuts[1:] + [len(words)])):
        text = " ".join(w["w"] for w in words[a:b])
        v = suggest(text)
        # Temperature words alone are not evidence of discomfort.
        if v == "problem" and re.search(r"\blạnh\b", text.casefold()):
            v = suggest(re.sub(r"\blạnh\b", "", text.casefold()))
        if v == "context" and re.search(r"\b(nắp|vòi|lớp|đường may)\b", text.casefold()):
            v = "locate"
        alert = v in ("problem", "caution")
        macro = v in ("macro", "section", "locate", "action")
        if i == 0 or i == len(cuts) - 1 or alert:
            stage = "actor"
        elif macro:
            stage = "macro"
        elif v in ("pack", "offer"):
            stage = "pack"
        else:
            stage = ("actor", "pack", "macro", "pack")[(i + settings) % 4]
        if i and stage == plan["scenes"][-1]["stage"] and v != "caution":
            stage = {"actor": "pack", "pack": "actor", "macro": "pack"}[stage]
        fraction = (
            0.78
            if re.search(r"\b(nắp|đầu|vòi)\b", text.lower())
            else 0.22
            if "đáy" in text.lower()
            else 0.5
        )
        # Never infer an invisible mechanism from a pack shot.
        if v == "section":
            v = "macro"
        basis = (
            "hypothesis"
            if re.search(r"\b(giả sử|nếu)\b", text.lower())
            else "quote"
            if v == "offer"
            else "model"
        )
        move = MOVES[(i + settings) % 4]
        side = "right" if (settings + i // 3) % 2 else "left"
        change = {
            "actor": "Nhân vật phản ứng và hướng mắt về sản phẩm",
            "macro": "Đưa kính đến chi tiết trên ảnh gốc",
            "pack": "Tập trung vào bao bì và nhãn",
        }[stage]
        # Titles are editorial cues, not clipped subtitle fragments.
        label = {
            "caution": "Lưu ý khi dùng",
            "problem": "Chuyện gì xảy ra?",
            "offer": "Thông tin sản phẩm",
            "compare": "Điểm khác biệt",
            "result": "Kết quả",
            "action": "Cách sử dụng",
        }.get(v, "")
        if stage == "macro":
            label = "Xem kỹ chi tiết"
        if i == 0 and not label:
            label = "Cùng tìm hiểu"
        for pattern, topic in [
            (r"\bgiữ nhiệt\b", "Giữ nhiệt"),
            (r"\b(mở|đóng) nắp\b", "Phần nắp"),
            (r"\bcà phê\b", "Chuyện ly cà phê"),
            (r"\bvết bẩn\b", "Vết bẩn"),
            (r"\b(bàn chải|lông chải)\b", "Đầu bàn chải"),
            (r"\bgiỏ hàng\b", "Giỏ hàng"),
        ]:
            if re.search(pattern, text.lower()):
                label = topic
                break
        if any(scene["title"] == label for scene in plan["scenes"]):
            label = ""
        scene = {
            "at": a,
            "view": v,
            "stage": stage,
            "basis": basis,
            "focus": text,
            "change": change,
            "place": place,
            "source": "Voice " + str(words[a]["s"]) + " s" if basis == "quote" else "",
            "title": label,
            "move": move,
            "side": side,
            "fraction": fraction,
        }
        if i and stage == "actor" and not alert:
            scene["mood"] = "focus"
        if i == len(cuts) - 1 and not alert:
            scene["mood"] = "joy"
        plan["scenes"].append(scene)
        if move != "hold" or alert:
            sound = (
                "tap"
                if alert
                else "lens"
                if stage == "macro"
                else "chime"
                if i == len(cuts) - 1
                else "swish"
                if move == "slide"
                else "pop"
            )
            plan["cues"].append([a, sound])
    plan["cover"] = round(min(0.86, duration * 0.54), 3)
    return plan


def signature(plan):
    return fingerprint(
        [
            tuple(s.get(k) for k in ("stage", "place", "side", "move", "fraction", "mood", "view"))
            for s in plan["scenes"]
        ]
    )


def direction(words, duration, history, product=None):
    text = " ".join(norm(" ".join(w["w"] for w in words)))
    profile = assign(history, text, product)
    matches = []
    for past in history:
        before = past.get("text", "")
        if before:
            ratio = SequenceMatcher(None, before.split(), text.split(), autojunk=False)
            if ratio.real_quick_ratio() >= 0.86 and ratio.quick_ratio() >= 0.86 and ratio.ratio() >= 0.86:
                matches.append(past["name"])
    seen = {row.get("layout") for row in history[-10:]}
    for trial in range(20):
        plan = script(words, duration, profile, len(history), trial)
        if signature(plan) not in seen:
            break
    else:
        raise ValueError("Không tìm được bố cục mới. Kiểm tra danh sách cảnh.")
    return (
        plan,
        profile,
        {
            "actor": profile["id"],
            "text": text,
            "similar": matches,
            "layout": signature(plan),
            "product": product,
            "cycle": 1 + sum(row.get("product") == product for row in history) // len(library()),
        },
    )
