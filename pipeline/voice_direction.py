"""Local timing, voice cues and explainable routing for the Studio director."""

import math
import re
import subprocess
import unicodedata
import wave

import numpy as np

from core.workspace import ROOT, read, registry, write
from pipeline.studio_jobs import PY

STYLES = ("papercraft", "realtoon", "science")
RULES = {
    "science": [
        (
            5,
            "Giải thích cơ chế",
            "vì sao|tại sao|cơ chế|nguyên lý|hoạt động như|lý do|cấu tạo|tác động|sinh ra để|ngăn nhiệt",
        ),
        (
            4,
            "Quan sát vật liệu",
            "bề mặt|lỗ chân lông|sợi vải|vi mô|phóng đại|phân tử|mặt cắt|kết cấu|lớp phủ|ma sát|cách nhiệt|truyền nhiệt|khối lượng riêng",
        ),
        (
            2,
            "So sánh và biến đổi",
            "so với|khác nhau|thấm|hấp thụ|bay hơi|nhiệt độ|giữ nhiệt|ngưng tụ|hòa tan",
        ),
    ],
    "realtoon": [
        (
            4,
            "Vấn đề nhìn thấy",
            "vết bẩn|bám bẩn|bẩn|ố vàng|ướt|mùi hôi|khó chịu|bụi|vướng|lem|bết|loang|khe hở|bị kẹt",
        ),
        (
            4,
            "Thao tác sản phẩm",
            "xịt|chà|lau|nhấn|xoa|bóp|vặn|kéo khóa|gấp lại|gắn vào|lắp|phun|mở nắp|cách dùng",
        ),
        (
            2,
            "Kết quả và chi tiết",
            "trước và sau|sạch|mềm mịn|khô ráo|bóng|mịn|đóng lại|chỉ cần|từng bước",
        ),
    ],
    "papercraft": [
        (
            4,
            "Bối cảnh sinh hoạt",
            "đi học|đi làm|mỗi sáng|cả nhà|mẹ|con mình|căn bếp|văn phòng|trường học|tặng|sinh nhật|buổi sáng|ngày tết|hôm qua|hôm nay|ngày xưa",
        ),
        (
            3,
            "Lời kể và nhân vật",
            "mình kể|hồi đó|ngày nào|câu chuyện|lần đầu|bạn nhỏ|cô bé|cậu bé|một hôm|nhớ hồi|mình thường|từ ngày|sáng mai",
        ),
        (
            2,
            "Giới thiệu và quà tặng",
            "mở hộp|quà|dễ thương|xinh|đáng yêu|trang trí|bộ sưu tập|đồ chơi|cùng mình",
        ),
    ],
}
MODES = ("actor", "product", "detail", "alert", "result")
MOVES = ("push", "pull", "slide", "hold")
TONES = ("curious", "concern", "joy", "focus", "surprise")
SOUNDS = ("none", "tap", "chime", "swish", "click", "pop")
FIELDS = {
    "shot": MODES,
    "move": MOVES,
    "mood": TONES,
    "sound": SOUNDS,
    "focus": ("top", "center", "bottom"),
}
TEXT = {"title": 40, "action": 260}
ACTIONS = {
    "actor": "Nhân vật nhìn sang sản phẩm và đưa tay giới thiệu.",
    "alert": "Nhân vật khựng lại. Đánh dấu điểm cần quan sát.",
    "detail": "Máy đến gần để quan sát chi tiết trên ảnh gốc.",
    "product": "Đặt sản phẩm ở trung tâm và giữ rõ nhãn.",
    "result": "Trở về nhân vật, kết bằng phản ứng và sản phẩm.",
}


def normalized(text):
    return " ".join(re.findall(r"\w+", unicodedata.normalize("NFC", text).casefold()))


def rank(words):
    tokens = []
    for word in words:
        tokens.extend((t, word["s"]) for t in normalized(word["w"]).split())
    line = " ".join(v for v, _ in tokens)
    enabled = registry()
    ranks = []
    for style in STYLES:
        if style not in enabled:
            continue
        evidence = []
        score = 0
        for weight, reason, pattern in RULES[style]:
            hits = list(re.finditer(r"\b(?:" + pattern + r")\b", line))
            if not hits:
                continue
            score += weight + min(2, len({m[0] for m in hits}) - 1)
            hit = hits[0]
            evidence.append(
                {"phrase": hit[0], "time": tokens[line[: hit.start()].count(" ")][1], "reason": reason}
            )
        ranks.append({"skill": style, "points": score, "evidence": evidence})
    if not ranks:
        raise ValueError("Chưa bật skill sản xuất nào.")
    ranks.sort(key=lambda r: r["points"], reverse=True)
    return ranks


def validate(timeline, duration):
    words = timeline.get("words") if isinstance(timeline, dict) else None
    if not isinstance(words, list) or not 1 <= len(words) <= 3500:
        raise ValueError("Timeline cần 1–3500 từ có mốc thời gian.")
    prev = -1
    for w in words:
        if (
            not isinstance(w, dict)
            or not isinstance(w.get("w"), str)
            or not w["w"].strip()
            or len(w["w"]) > 100
        ):
            raise ValueError("Từ trong timeline không hợp lệ.")
        s, e = w.get("s"), w.get("e")
        if not all(type(x) in (float, int) and math.isfinite(x) for x in (s, e)) or not (
            0 <= s <= e <= duration + 0.12 and prev <= s < duration
        ):
            raise ValueError("Mốc từ sai thứ tự hoặc vượt thời lượng voice.")
        prev = s
    if (
        type(timeline.get("duration")) not in (int, float)
        or not abs(timeline["duration"] - duration) <= 0.12
    ):
        raise ValueError("Timeline không khớp thời lượng voice. Bỏ JSON để chép lời lại.")
    return words


def segment(words, duration):
    cuts = [0]
    for j in range(1, len(words)):
        t = words[j]["s"]
        elapsed = t - (words[cuts[-1]]["s"] if cuts[-1] else 0)
        gap = t - words[j - 1]["e"]
        boundary = (
            gap >= 0.27
            or words[j - 1]["w"].endswith((".", "!", "?", ","))
            or normalized(words[j]["w"])
            in (
                "nhưng",
                "rồi",
                "nên",
                "thì",
                "giờ",
                "vì",
                "muốn",
                "còn",
                "để",
                "khi",
                "sau",
                "chỉ",
                "bấm",
            )
        )
        if duration - t >= 1.05 and (
            elapsed >= 3.75 or elapsed >= 1.5 and boundary or gap > 0.72 and elapsed >= 1
        ):
            cuts.append(j)
    if len(cuts) > 80:
        raise ValueError("Voice quá dài cho bảng cảnh 80 cảnh. Hãy chia thành nhiều đoạn.")
    result = []
    for n, a in enumerate(cuts):
        b = cuts[n + 1] if n + 1 < len(cuts) else len(words)
        raw = " ".join(w["w"] for w in words[a:b])
        text = normalized(raw)
        shot = (
            "alert"
            if re.search(r"\b(không nên|đừng|bẩn|khó|mùi|ướt|cẩn thận|tránh|ngán)\b", text)
            else "detail"
            if re.search(r"\b(sợi|lớp|mặt|chà|nắp|chi tiết|bên trong|ngăn|chất liệu|xịt|vì sao)\b", text)
            else "result"
            if n and b == len(words)
            else ["actor", "product", "detail", "actor", "product"][n % 5]
        )
        title = ""
        for word in raw.split()[:6]:
            if len(title) + len(word) > 25:
                break
            title = (title + " " + word).strip()
        result.append(
            {
                "id": n,
                "at": a,
                "start": words[a]["s"] if a else 0,
                "end": words[b]["s"] if b < len(words) else duration,
                "speech": raw,
                "title": title or "Sản phẩm",
                "action": ACTIONS[shot],
                "shot": shot,
                "move": ["push", "slide", "pull", "hold"][n % 4],
                "mood": {"alert": "concern", "result": "joy", "detail": "focus"}.get(shot, "curious"),
                "sound": {"alert": "tap", "detail": "click", "result": "chime"}.get(shot, "none"),
                "focus": "center",
            }
        )
    return result


def analyze(folder, files, notify):
    def run(args):
        p = subprocess.run(
            args, check=False, stdin=subprocess.DEVNULL, capture_output=True, cwd=ROOT, timeout=900
        )
        if p.returncode:
            raise ValueError(p.stderr.decode("utf8", "replace")[-460:] or "Không đọc được âm thanh")

    notify(12, "Đo thời lượng và dạng sóng")
    wav = folder / "voice.wav"
    run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-protocol_whitelist",
            "file,pipe",
            "-i",
            files["voice"],
            "-map",
            "0:a:0",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-t",
            "601",
            "-c:a",
            "pcm_s16le",
            wav,
        ]
    )
    with wave.open(str(wav)) as f:
        duration = f.getnframes() / f.getframerate()
        if not 0.5 <= duration <= 600:
            raise ValueError("Chọn voice dài từ 0,5 đến 600 giây.")
        samples = np.abs(np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype(float))
    if samples.max() < 10:
        raise ValueError("Voice gần như im lặng. Hãy kiểm tra lại tệp.")
    peak = samples.max()
    peaks = [round(float(v.max() / peak), 3) for v in np.array_split(samples, 160)]
    if "timeline" in files:
        notify(43, "Đối chiếu mốc từ với độ dài âm thanh")
        if files["timeline"].stat().st_size > 8000000:
            raise ValueError("Timeline vượt 8 MB.")
        tl = read(files["timeline"])
    else:
        notify(34, "Chép lời tiếng Việt trên máy")
        run([*PY, ROOT / "pipeline/transcribe.py", folder, "--summary-only"])
        tl = read(folder / "timeline.json")
    words = validate(tl, duration)
    timeline = {k: v for k, v in tl.items() if k in ("words", "lines", "env", "fps", "duration")}
    timeline["voice"] = "voice.wav"
    write(folder / "timeline.json", timeline)
    notify(78, "Chia cảnh và đối chiếu dấu hiệu trong lời đọc")
    ranks = rank(words)
    gap = ranks[0]["points"] - (ranks[1]["points"] if len(ranks) > 1 else 0)
    out = {
        "duration": round(duration, 3),
        "count": len(words),
        "wpm": round(len(words) * 60 / duration),
        "waveform": peaks,
        "ranks": ranks,
        "recommended": ranks[0]["skill"],
        "uncertain": gap < 2 or ranks[0]["points"] < 4,
        "scenes": segment(words, duration),
        "transcribed": "timeline" not in files,
    }
    return out
