"""Local jobs shared by the CLI and the web panel."""

import filecmp
import os
import subprocess
import sys
import uuid
from pathlib import Path

from PIL import Image

from core import covers
from core.quality import probe
from core.workspace import (
    INPUTS,
    OUTPUT,
    ROOT,
    SKILLS,
    TEMP,
    config,
    copy,
    key,
    project,
    publish,
    read,
    record,
    registry,
    slug,
    tidy,
    write,
)

TYPES = {
    "voice": {".wav", ".mp3", ".m4a", ".flac"},
    "image": {".png", ".jpg", ".jpeg", ".webp"},
    "timeline": {".json"},
    "video": {".mp4", ".mov", ".mkv", ".webm"},
}
PAPER = ROOT / "papercraft"
PY = [sys.executable, "-B", "-X", "utf8"]


def classify(files, i):
    data = {}
    for filename, obj in files:
        role = next((k for k, v in TYPES.items() if Path(filename).suffix.lower() in v), None)
        if not role or role in data:
            raise ValueError("Chọn một tệp cho mỗi loại nguồn được hỗ trợ.")
        data[role] = obj
    if registry()[i]["adapter"] == "audit":
        if set(data) != {"video"}:
            raise ValueError("Cần một video mẫu.")
    elif set(data) - {"timeline"} != {"voice", "image"}:
        raise ValueError("Cần một ảnh và một voice. Có thể kèm timeline JSON.")
    return data


def available(i, name):
    p = project(i, name)
    if not (p / "project.json").exists():
        return []
    m = registry()[i]
    ops = []
    if list((OUTPUT / i / name).glob("v*/video.mp4")):
        ops.append("qa")
    if m["adapter"] == "canvas" and (p / "story.js").exists():
        ops.append("stills")
        starter = SKILLS / m["name"] / "assets/starter.js"
        if (p / "story.js").read_text("utf-8-sig").strip() != starter.read_text("utf-8-sig").strip():
            ops.append("render")
            if "pilot" in m["capabilities"]:
                ops.append("pilot")
    if m["adapter"] == "paper" and (PAPER / "films" / name / "film.json").is_file():
        ops.extend(["check", "render"])
    if "render" in ops and read(p / "project.json").get("director"):
        from pipeline.boards import board_path, ready

        if not board_path(p).exists() or not ready(p, read(board_path(p))):
            ops.remove("render")
    return ops


def execute(i, name, op, update, files=None, interval=None, *, board_id=None, cover=None):
    m = registry()[i]
    adapter = m["adapter"]
    folder = SKILLS / m["name"] / "scripts"
    run_id = "run-" + uuid.uuid4().hex[:10]
    scratch = TEMP / run_id
    scratch.mkdir(parents=True)
    log = scratch / "process.log"

    def run(*cmd):
        with log.open("ab") as out:
            r = subprocess.run(
                cmd,
                check=False,
                cwd=ROOT,
                stdout=out,
                stderr=subprocess.STDOUT,
                stdin=subprocess.DEVNULL,
                env={**os.environ, "PYTHONUTF8": "1", "PYTHONUNBUFFERED": "1", "FRAMEFOUNDRY_PUBLISH": "0"},
            )
        if r.returncode:
            raise RuntimeError(
                str(log.relative_to(ROOT))
                + " · "
                + log.read_bytes()[-500:].decode("utf-8", "replace").strip()
            )

    if op == "prepare":
        cover = covers.request(**(cover or {}))
        base = key(slug(name))
        seq = 1
        while True:
            name = f"{base}-{seq:02}"
            p = project(i, name)
            d = INPUTS / "products" / base
            old = ROOT / "projects" / name
            film = PAPER / "films" / name
            matching = list((d / "voices").glob(f"{seq:02}.*"))
            if matching and adapter != "audit":
                candidates = [
                    *list((d / "images/original").glob(f"{seq:02}.*")),
                    *list((d / "images/cutout").glob(f"{seq:02}.*")),
                ]
                same = any(filecmp.cmp(f, files["voice"], shallow=False) for f in matching)
                same &= any(filecmp.cmp(f, files["image"], shallow=False) for f in candidates)
                if same and "timeline" in files and (d / "transcripts" / f"{seq:02}.json").exists():
                    same = read(d / "transcripts" / f"{seq:02}.json") == read(files["timeline"])
                if same:
                    matching = []
            if not (p.exists() or matching or (adapter == "paper" and (old.exists() or film.exists()))):
                break
            seq += 1
        num = f"{seq:02}"
        update(8, "Kiểm tra nguồn", name)
        if adapter == "audit":
            exe = Path.home() / ".codex/tools/rea-video/venv/Scripts/python.exe"
            if not exe.exists():
                raise FileNotFoundError("Chưa cài môi trường rea-video")
            movie = files["video"]
            dest = ROOT / "references" / name / ("reference" + movie.suffix.lower())
            dest.parent.mkdir(parents=True)
            copy(movie, dest)
            update(25, "Phân tích cảnh, nhịp dựng và chuyển động", name)
            out = scratch / "audit"
            run(exe, "-B", folder / "audit.py", dest, "-o", out, "--peaks", "3")
            record(i, name, source=str(dest.relative_to(ROOT)))
            return publish(i, name, out)
        img, voice = files["image"], files["voice"]
        with Image.open(img) as image:
            if image.width * image.height > 40000000 or image.format not in {"JPEG", "PNG", "WEBP"}:
                raise ValueError("Ảnh nguồn cần dưới 40 megapixel.")
            image.verify()
        update(18, "Chuẩn hóa giọng đọc", name)
        wav = scratch / "voice.wav"
        run(
            "ffmpeg",
            "-v",
            "error",
            "-protocol_whitelist",
            "file,pipe",
            "-i",
            voice,
            "-map",
            "0:a:0",
            "-c:a",
            config("audio")["voice_codec"],
            wav,
        )
        tl = scratch / "timeline.json"
        if "timeline" in files:
            if files["timeline"].stat().st_size > 8000000:
                raise ValueError("Timeline quá lớn")
            t = read(files["timeline"])
            if not t.get("words") or not t.get("duration"):
                raise ValueError("Timeline cần words và duration")
            write(tl, t)
        else:
            update(30, "Chép lời và căn thời gian", name)
            run(*PY, ROOT / "pipeline/transcribe.py", scratch, "--summary-only")
        update(53, "Xử lý nền ảnh", name)
        from pipeline.prepare_product import prepare_video_cutout

        cut = scratch / "product.png"
        prepare_video_cutout(img, cut)
        update(67, "Khởi tạo dự án", name)
        if adapter == "canvas":
            run(*PY, folder / "studio.py", "new", p, "--voice", wav, "--product", cut, "--timeline", tl)
        elif adapter == "paper":
            film.mkdir(parents=True)
            copy(PAPER / "kit/film-page.html", film / "index.html")
            copy(cut, film / "product-cut.png")
            copy(tl, film / "timeline.json")
            for f in (wav, tl, cut):
                copy(f, p / f.name)
            write(p / "sources.json", {"film": str(film.relative_to(ROOT))})
        else:
            raise ValueError("Chưa có bộ điều hợp cho skill")
        if cover and adapter == "canvas":
            plan = read(p / "plan.json")
            write(p / "plan.json", dict(plan, poster={**plan.get("poster", {}), **cover}))
        extra = {"director": board_id} if board_id else {}
        if cover:
            extra["cover"] = cover
        record(i, name, product=base, take=num, **extra)
        for sub in [
            "voices",
            "transcripts",
            "images/original",
            "images/cutout",
            "images/texture",
            "documents",
        ]:
            (d / sub).mkdir(parents=True, exist_ok=True)
        if not (d / "product.json").exists():
            write(d / "product.json", {"name": base})
        for f, dst in [
            (voice, "voices"),
            (img, "images/original"),
            (tl, "transcripts"),
            (cut, "images/cutout"),
        ]:
            copy(f, d / dst / (num + f.suffix.lower()))
        if adapter == "paper" or board_id:
            return p
        update(81, "Phân cảnh theo lời đọc", name)
        run(*PY, folder / "studio.py", "direct", p, "--out", "storyboard")
        op = "stills"
    else:
        p = project(i, name)
        if op not in available(i, name):
            raise ValueError("Dự án chưa sẵn sàng cho thao tác này.")
    if op == "qa":
        movie = max((OUTPUT / i / name).glob("v*/video.mp4"), key=lambda f: int(f.parent.name[1:]))
        update(40, "Kiểm tra kích thước, FPS và đồng bộ âm thanh", name)
        info = probe(movie)
        report = movie.parent / "review/technical.json"
        write(report, info)
        if not info["passed"]:
            raise ValueError("Chưa đạt chuẩn kỹ thuật · " + str(report.relative_to(ROOT)))
        return report
    if adapter == "canvas":
        cmd = [*PY, folder / "studio.py"]
        if op == "stills":
            update(90 if files else 35, "Đang dựng bảng cảnh", name)
            run(*cmd, "stills", p, "--out", run_id, "--width", str(config("render")["draft_width"]))
            result = p / run_id / "review.jpg"
            if not result.is_file():
                raise ValueError("Chưa tạo được bảng cảnh")
            copy(result, p / "storyboard" / (run_id + ".jpg"))
            return result
        out = p / run_id
        args = []
        if op == "pilot":
            a, b = map(float, interval.split(":"))
            if not 0 <= a < b <= float(read(p / "timeline.json")["duration"]):
                raise ValueError("Khoảng dựng thử nằm ngoài voice")
            args = ["--window", f"{a},{b}"]
        update(26, "Đang dựng cảnh, trộn âm và kiểm tra", name)
        run(*cmd, "render", p, "--out", run_id, *args)
        if op == "render":
            update(86, "Xác minh bản dựng bằng skill", name)
            run(*cmd, "qa", p, "--out", run_id)
        if (
            i == "science"
            and read(p / "plan.json").get("proof")
            and (op == "render" or (out / "surface.json").exists())
        ):
            update(91, "Đối chứng hiệu ứng trên khung hình", name)
            run(*PY, folder.parent / "tests/faults.py", out)
    else:
        fd = PAPER / "films" / name
        film = fd / "film.json"
        scripts = PAPER / "scripts"
        timeline = p / "timeline.json"
        update(12, "Kiểm tra mô hình và kịch bản", name)
        run(*PY, scripts / "validate_film.py", film, "--timeline", timeline, "--require-world")
        if op == "check":
            return log
        update(28, "Dựng hoạt cảnh giấy", name)
        run(
            *PY,
            scripts / "fast.py",
            fd,
            p / "voice.wav",
            scratch / "film.mp4",
            "--fps",
            str(config("render")["fps"]),
            "--no-paper-audio",
            "--subtitles",
            timeline,
        )
        update(71, "Phối hiệu ứng và nhạc", name)
        run(*PY, scripts / "sfx.py", film, scratch / "film.mp4", scratch / "sfx.mp4")
        run(*PY, scripts / "music.py", scratch / "sfx.mp4", scratch / "mix.mp4")
        update(85, "Đóng gói và xuất ảnh bìa", name)
        out = scratch / "delivery"
        run(*PY, scripts / "deliver.py", film, scratch / "mix.mp4", timeline, out)
    if op == "render":
        movie = out / (
            {"science": "science.mp4", "realtoon": "realtoon.mp4", "papercraft": "video-giay.mp4"}.get(
                i, i + ".mp4"
            )
        )
        technical = probe(movie)
        write(out / "technical.json", technical)
        if not technical["passed"]:
            raise ValueError("Chưa đạt chuẩn kỹ thuật · " + str(out.relative_to(ROOT)))
    update(95, "Ghi phiên bản mới", name)
    result = publish(i, name, out, pilot=op == "pilot")
    tidy(out, result)
    return result
