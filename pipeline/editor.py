"""Real multi-track hybrid video timeline editor backed by FFmpeg and Pillow.

Projects live under projects/science/<name>/editor/ so we obey the studio layout
without creating new top-level directories. Finished exports are published via
core.workspace.deliver("science", name, stage) into output/science/<name>/vNNN/.
"""

from __future__ import annotations

import json
import math
import re
import shutil
import subprocess
import uuid
from datetime import datetime
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from core.quality import probe as probe_output
from core.workspace import OUTPUT, PROJECTS, ROOT, TEMP, deliver, key, read, record, slug, write

VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp"}
AUDIO_EXT = {".wav", ".mp3", ".m4a", ".flac"}
ALL_EXT = VIDEO_EXT | IMAGE_EXT | AUDIO_EXT

MUSIC_DIRS = (
    ROOT / "assets/music",
    ROOT / "papercraft/kit/music",
    ROOT / ".agents/skills/science-product-video/assets/music",
)
FONTS_DIR = ROOT / "papercraft/kit/fonts"
FONT_SUB = FONTS_DIR / "BVPSub.ttf"
FONT_DISPLAY = FONTS_DIR / "Baloo2-ExtraBold.ttf"

SAMPLE_RATE = 48000
TARGET_W, TARGET_H, TARGET_FPS = 1080, 1920, 30
MAX_CLIPS = 200
VALID_TAGS = {"real", "science", "overlay", "photo", "voice", "music"}
VALID_FITS = {"cover", "contain"}
VALID_LAYOUTS = {"full", "pip-tr", "pip-tl", "split-top", "split-bottom"}
VALID_TEXT_STYLES = {"clean", "pill", "gold", "badge", "headline"}


def _now() -> str:
    return datetime.now().isoformat(timespec="seconds")


def _uid() -> str:
    return uuid.uuid4().hex[:10]


def _num(value, low: float, high: float, default: float) -> float:
    try:
        v = float(value)
    except (TypeError, ValueError):
        return default
    if not math.isfinite(v):
        return default
    return max(low, min(high, v))


def project_dir(name: str) -> Path:
    return PROJECTS / "science" / key(name) / "editor"


def project_file(name: str) -> Path:
    return project_dir(name) / "project.json"


def media_dir(name: str) -> Path:
    return project_dir(name) / "media"


def thumb_dir(name: str) -> Path:
    return project_dir(name) / "thumbs"


def _ensure_dirs(name: str) -> Path:
    d = project_dir(name)
    (d / "media").mkdir(parents=True, exist_ok=True)
    (d / "thumbs").mkdir(parents=True, exist_ok=True)
    return d


def _kind_for_ext(ext: str) -> str:
    ext = ext.lower()
    if ext in VIDEO_EXT:
        return "video"
    if ext in IMAGE_EXT:
        return "image"
    if ext in AUDIO_EXT:
        return "audio"
    raise ValueError(f"Định dạng không được hỗ trợ: {ext}")


def _font(path: Path, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    try:
        return ImageFont.truetype(str(path), max(12, int(size)))
    except OSError:
        return ImageFont.load_default()


def _run_ff(cmd: list[str], timeout: int = 180) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg lỗi: {(proc.stderr or proc.stdout)[-800:]}")
    return proc


def probe_media(path: Path, kind: str | None = None) -> dict:
    """Return duration, dimensions, hasAudio, and normalized kind for a media file."""
    kind = kind or _kind_for_ext(path.suffix)
    if kind == "image":
        with Image.open(path) as im:
            w, h = im.size
        return {"kind": "image", "duration": 3.0, "width": int(w), "height": int(h), "hasAudio": False}
    raw = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        timeout=30,
    )
    info = json.loads(raw)
    streams = info.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    dur_raw = info.get("format", {}).get("duration") or (v or a or {}).get("duration") or 0
    dur = max(0.1, round(float(dur_raw), 3))
    w, h = (int(v.get("width", 0)), int(v.get("height", 0))) if v else (0, 0)
    if v:
        tags = v.get("tags") or {}
        rot = int(tags.get("rotate", 0) or 0)
        if not rot:
            for sd in v.get("side_data_list") or []:
                if "rotation" in sd:
                    rot = int(sd["rotation"])
                    break
        if abs(rot) in (90, 270):
            w, h = h, w
    return {"kind": kind, "duration": dur, "width": w, "height": h, "hasAudio": bool(a)}


def make_thumb(src: Path, dst: Path, kind: str, duration: float = 0.0) -> bool:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if kind == "audio":
        return False
    if kind == "image":
        with Image.open(src) as im:
            im = im.convert("RGB")
            im.thumbnail((360, 640), Image.Resampling.LANCZOS)
            im.save(dst, "JPEG", quality=85)
        return True
    seek = min(0.4, max(0.0, duration * 0.25))
    proc = subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-ss", f"{seek:.2f}", "-i", str(src),
            "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", str(dst),
        ],
        capture_output=True,
        timeout=30,
    )
    return proc.returncode == 0 and dst.is_file()


def _normalize_tracks(raw_tracks: dict | None, asset_map: dict[str, dict]) -> dict:
    raw_tracks = raw_tracks if isinstance(raw_tracks, dict) else {}
    out: dict[str, list[dict]] = {"v1": [], "v2": [], "t1": [], "a1": [], "a2": []}

    for track_id in ("v1", "v2"):
        for c in (raw_tracks.get(track_id) or [])[:MAX_CLIPS]:
            if not isinstance(c, dict):
                continue
            aid = str(c.get("assetId", ""))
            asset = asset_map.get(aid)
            if not asset or asset["kind"] not in ("video", "image"):
                continue
            max_dur = 60.0 if asset["kind"] == "image" else max(0.1, float(asset["duration"]))
            in_pt = _num(c.get("in", 0), 0.0, max_dur - 0.1, 0.0)
            default_out = 3.0 if asset["kind"] == "image" else max_dur
            out_pt = _num(c.get("out", default_out), in_pt + 0.1, max_dur, min(max_dur, in_pt + 3.0))
            fit = c.get("fit") if c.get("fit") in VALID_FITS else ("contain" if track_id == "v2" else "cover")
            tag = c.get("tag") if c.get("tag") in VALID_TAGS else asset.get("tag", "real")
            item = {
                "id": str(c.get("id") or _uid())[:24],
                "assetId": aid,
                "start": round(_num(c.get("start", 0), 0.0, 600.0, 0.0), 3),
                "in": round(in_pt, 3),
                "out": round(out_pt, 3),
                "fit": fit,
                "volume": round(_num(c.get("volume", 1.0 if track_id == "v1" else 0.0), 0.0, 2.0, 1.0), 2),
                "muted": bool(c.get("muted", track_id == "v2")),
                "tag": tag,
                "badge": str(c.get("badge", ""))[:32].strip(),
            }
            if track_id == "v2":
                item["layout"] = c.get("layout") if c.get("layout") in VALID_LAYOUTS else "pip-tr"
                item["scale"] = round(_num(c.get("scale", 0.42), 0.2, 1.0, 0.42), 2)
                item["opacity"] = round(_num(c.get("opacity", 1.0), 0.15, 1.0, 1.0), 2)
            out[track_id].append(item)
        out[track_id].sort(key=lambda x: (x["start"], x["id"]))

    for c in (raw_tracks.get("t1") or [])[:MAX_CLIPS]:
        if not isinstance(c, dict):
            continue
        text = str(c.get("text", "")).strip()[:200]
        if not text:
            continue
        start = _num(c.get("start", 0), 0.0, 600.0, 0.0)
        end = _num(c.get("end", start + 2.5), start + 0.2, 600.0, start + 2.5)
        out["t1"].append(
            {
                "id": str(c.get("id") or _uid())[:24],
                "start": round(start, 3),
                "end": round(end, 3),
                "text": text,
                "style": c.get("style") if c.get("style") in VALID_TEXT_STYLES else "pill",
                "y": round(_num(c.get("y", 0.78), 0.08, 0.92, 0.78), 3),
                "size": int(_num(c.get("size", 50), 24, 120, 50)),
            }
        )
    out["t1"].sort(key=lambda x: (x["start"], x["id"]))

    for track_id in ("a1", "a2"):
        for c in (raw_tracks.get(track_id) or [])[:MAX_CLIPS]:
            if not isinstance(c, dict):
                continue
            aid = str(c.get("assetId", ""))
            asset = asset_map.get(aid)
            if not asset or asset["kind"] not in ("audio", "video"):
                continue
            max_dur = max(0.1, float(asset["duration"]))
            in_pt = _num(c.get("in", 0), 0.0, max_dur - 0.1, 0.0)
            loop = bool(c.get("loop", track_id == "a2"))
            cap_out = 600.0 if loop else max_dur
            out_pt = _num(c.get("out", max_dur), in_pt + 0.1, cap_out, max_dur)
            out[track_id].append(
                {
                    "id": str(c.get("id") or _uid())[:24],
                    "assetId": aid,
                    "start": round(_num(c.get("start", 0), 0.0, 600.0, 0.0), 3),
                    "in": round(in_pt, 3),
                    "out": round(out_pt, 3),
                    "volume": round(_num(c.get("volume", 1.0 if track_id == "a1" else 0.16), 0.0, 2.0, 1.0), 2),
                    "muted": bool(c.get("muted", False)),
                    "loop": loop,
                    "fadeOut": round(_num(c.get("fadeOut", 1.2 if track_id == "a2" else 0.15), 0.0, 5.0, 0.0), 2),
                }
            )
        out[track_id].sort(key=lambda x: (x["start"], x["id"]))

    return out


def compute_stats(proj: dict) -> dict:
    """Measure true timeline composition directly from V1/V2 clips."""
    tracks = proj.get("tracks") or {}
    end_t = 0.0
    for k in ("v1", "v2", "a1", "a2"):
        for c in tracks.get(k) or []:
            end_t = max(end_t, float(c["start"]) + (float(c["out"]) - float(c["in"])))
    for c in tracks.get("t1") or []:
        end_t = max(end_t, float(c["end"]))
    duration = round(end_t, 3)

    # Sample at 10 Hz to evaluate what viewer actually sees on screen without double-counting overlaps
    real_s = sci_s = other_s = gap_s = 0.0
    if duration > 0:
        dt = 0.1
        n = max(1, int(math.ceil(duration / dt)))
        v1 = tracks.get("v1") or []
        v2 = tracks.get("v2") or []
        for i in range(n):
            t = (i + 0.5) * dt
            if t > duration:
                break
            top_full = next(
                (c for c in reversed(v2) if c["start"] <= t < c["start"] + (c["out"] - c["in"]) and c.get("layout") == "full"),
                None,
            )
            base = next(
                (c for c in reversed(v1) if c["start"] <= t < c["start"] + (c["out"] - c["in"])),
                None,
            )
            active = top_full or base
            if not active:
                gap_s += dt
            elif active.get("tag") == "real":
                real_s += dt
            elif active.get("tag") == "science":
                sci_s += dt
            else:
                other_s += dt
    denom = max(0.001, duration)
    real_pct = round(real_s / denom * 100, 1) if duration else 0.0
    sci_pct = round(sci_s / denom * 100, 1) if duration else 0.0
    gap_pct = round(gap_s / denom * 100, 1) if duration else 0.0
    warnings = []
    if duration <= 0:
        warnings.append("Timeline chưa có clip nào. Kéo/thêm video thật vào track V1 trước.")
    elif duration < 8:
        warnings.append(f"Thời lượng ngắn ({duration:.1f}s). Nên dựng 15–45 giây có mở đầu, minh chứng và kết rõ.")
    if duration > 0 and real_pct < 40:
        warnings.append(f"Tỉ lệ cảnh quay thật mới đạt {real_pct:.0f}% (khuyến nghị ≥ 40% để tránh lỗi nội dung AI/lặp lại).")
    if duration > 0 and gap_pct > 5:
        warnings.append(f"Còn {gap_s:.1f}s nền đen trống trên track V1.")
    if sci_pct > 0 and not proj.get("aiDisclosure", True):
        warnings.append("Đang có cảnh Science 2D nhưng đã tắt nhãn minh họa/AI.")
    return {
        "duration": duration,
        "realSeconds": round(real_s, 1),
        "scienceSeconds": round(sci_s, 1),
        "otherSeconds": round(other_s, 1),
        "gapSeconds": round(gap_s, 1),
        "realPct": real_pct,
        "sciencePct": sci_pct,
        "gapPct": gap_pct,
        "warnings": warnings,
    }


def create_project(raw_name: str, title: str = "") -> dict:
    name = key(slug(raw_name))
    if not name:
        raise ValueError("Tên dự án không hợp lệ.")
    d = _ensure_dirs(name)
    pf = d / "project.json"
    if pf.is_file():
        return load_project(name)
    proj = {
        "version": 1,
        "name": name,
        "title": (title or raw_name).strip()[:80],
        "width": TARGET_W,
        "height": TARGET_H,
        "fps": TARGET_FPS,
        "updated": _now(),
        "coverTime": 0.5,
        "aiDisclosure": True,
        "assets": [],
        "tracks": {"v1": [], "v2": [], "t1": [], "a1": [], "a2": []},
    }
    write(pf, proj)
    parent = PROJECTS / "science" / name / "project.json"
    if not parent.exists():
        record("science", name, editor=True, title=proj["title"])
    proj["stats"] = compute_stats(proj)
    return proj


def load_project(name: str) -> dict:
    pf = project_file(name)
    if not pf.is_file():
        raise ValueError(f"Không tìm thấy dự án editor: {name}")
    proj = read(pf)
    proj["stats"] = compute_stats(proj)
    last_export = project_dir(name) / "last-export.json"
    if last_export.is_file():
        proj["lastExport"] = read(last_export)
    return proj


def save_project(name: str, payload: dict) -> dict:
    current = load_project(name)
    asset_map = {a["id"]: a for a in current.get("assets", [])}
    # Allow updating tag/label of existing assets without rewriting file references
    incoming_tags = {
        str(a.get("id")): a.get("tag")
        for a in (payload.get("assets") or [])
        if isinstance(a, dict) and a.get("tag") in VALID_TAGS
    }
    for a in current["assets"]:
        if a["id"] in incoming_tags:
            a["tag"] = incoming_tags[a["id"]]
    tracks = _normalize_tracks(payload.get("tracks"), asset_map)
    current["title"] = str(payload.get("title", current.get("title", name))).strip()[:80] or name
    current["aiDisclosure"] = bool(payload.get("aiDisclosure", True))
    current["tracks"] = tracks
    current["updated"] = _now()
    stats = compute_stats(current)
    max_t = max(0.0, stats["duration"] - 0.05)
    current["coverTime"] = round(_num(payload.get("coverTime", current.get("coverTime", 0.5)), 0.0, max(0.0, max_t), 0.0), 3)
    write(project_file(name), {k: v for k, v in current.items() if k not in ("stats", "lastExport")})
    current["stats"] = stats
    return current


def list_projects() -> list[dict]:
    items = []
    base = PROJECTS / "science"
    if not base.exists():
        return items
    for pf in sorted(base.glob("*/editor/project.json"), key=lambda p: p.stat().st_mtime, reverse=True):
        try:
            p = read(pf)
            stats = compute_stats(p)
            items.append(
                {
                    "name": p["name"],
                    "title": p.get("title", p["name"]),
                    "updated": p.get("updated", ""),
                    "assets": len(p.get("assets", [])),
                    "clips": sum(len(v) for v in (p.get("tracks") or {}).values()),
                    "duration": stats["duration"],
                    "realPct": stats["realPct"],
                }
            )
        except (ValueError, OSError, KeyError):
            continue
    return items


def list_library_sources() -> dict:
    videos = []
    for skill in ("science", "realtoon", "papercraft"):
        root = OUTPUT / skill
        if not root.exists():
            continue
        for mp4 in sorted(root.glob("*/v*/video.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)[:40]:
            vdir = mp4.parent
            if not (vdir.name.startswith("v") and vdir.name[1:].isdigit()):
                continue
            videos.append(
                {
                    "skill": skill,
                    "name": vdir.parent.name,
                    "version": vdir.name,
                    "hasCover": (vdir / "cover.jpg").is_file(),
                    "sizeMB": round(mp4.stat().st_size / 1e6, 1),
                }
            )
    music = []
    seen = set()
    for d in MUSIC_DIRS:
        if not d.exists():
            continue
        for f in sorted(d.glob("*.mp3")):
            if f.stem in seen:
                continue
            seen.add(f.stem)
            music.append({"id": f.stem, "name": f.stem.replace("-", " ").title(), "sizeKB": round(f.stat().st_size / 1024)})
    return {"videos": videos, "music": music}


def _register_file(name: str, src_path: Path, label: str, tag: str, origin: str) -> dict:
    kind = _kind_for_ext(src_path.suffix)
    info = probe_media(src_path, kind)
    aid = _uid()
    ext = src_path.suffix.lower()
    dest = media_dir(name) / f"{aid}{ext}"
    shutil.copy2(src_path, dest)
    thumb_name = ""
    if kind in ("video", "image"):
        tp = thumb_dir(name) / f"{aid}.jpg"
        if make_thumb(dest, tp, kind, info["duration"]):
            thumb_name = tp.name
    if tag not in VALID_TAGS:
        tag = "voice" if kind == "audio" else ("photo" if kind == "image" else "real")
    asset = {
        "id": aid,
        "name": label[:80],
        "file": dest.name,
        "thumb": thumb_name,
        "kind": kind,
        "tag": tag,
        "duration": info["duration"],
        "width": info["width"],
        "height": info["height"],
        "hasAudio": info["hasAudio"],
        "origin": origin,
    }
    proj = read(project_file(name))
    proj["assets"].append(asset)
    proj["updated"] = _now()
    write(project_file(name), proj)
    return asset


def add_uploaded_asset(name: str, filename: str, stream, tag: str = "real") -> dict:
    _ensure_dirs(name)
    TEMP.mkdir(parents=True, exist_ok=True)
    if not project_file(name).is_file():
        raise ValueError("Dự án không tồn tại.")
    ext = Path(filename).suffix.lower()
    _kind_for_ext(ext)
    with TEMP.joinpath("up-" + _uid() + ext).open("wb") as fh:
        tmp_path = Path(fh.name)
        shutil.copyfileobj(stream, fh)
    try:
        return _register_file(name, tmp_path, Path(filename).name, tag, "upload")
    finally:
        tmp_path.unlink(missing_ok=True)


def import_library_asset(name: str, skill: str, proj_name: str, version: str, tag: str = "science") -> dict:
    if skill not in ("science", "realtoon", "papercraft"):
        raise ValueError("Skill không hợp lệ.")
    if not (version.startswith("v") and version[1:].isdigit()):
        raise ValueError("Phiên bản không hợp lệ.")
    src = (OUTPUT / skill / key(proj_name) / version / "video.mp4").resolve()
    if not src.is_relative_to(OUTPUT.resolve()) or not src.is_file():
        raise ValueError("Không tìm thấy video trong thư viện.")
    label = f"{proj_name} ({version})"
    return _register_file(name, src, label, tag, f"output:{skill}/{proj_name}/{version}")


def import_music_asset(name: str, music_id: str) -> dict:
    mid = key(music_id)
    src = next((d / f"{mid}.mp3" for d in MUSIC_DIRS if (d / f"{mid}.mp3").is_file()), None)
    if not src:
        raise ValueError(f"Không tìm thấy nhạc nền: {mid}")
    return _register_file(name, src, f"Nhạc: {mid}", "music", f"music:{mid}")


def delete_asset(name: str, asset_id: str) -> dict:
    proj = read(project_file(name))
    asset = next((a for a in proj["assets"] if a["id"] == asset_id), None)
    if not asset:
        raise ValueError("Không tìm thấy tư liệu.")
    proj["assets"] = [a for a in proj["assets"] if a["id"] != asset_id]
    for tid in ("v1", "v2", "a1", "a2"):
        proj["tracks"][tid] = [c for c in proj["tracks"].get(tid, []) if c.get("assetId") != asset_id]
    (media_dir(name) / asset["file"]).unlink(missing_ok=True)
    if asset.get("thumb"):
        (thumb_dir(name) / asset["thumb"]).unlink(missing_ok=True)
    proj["updated"] = _now()
    write(project_file(name), proj)
    proj["stats"] = compute_stats(proj)
    return proj


def _parse_srt_time(s: str) -> float:
    h, m, rest = s.strip().replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest)


def parse_subtitles(raw_text: str) -> list[dict]:
    """Parse SRT, timeline.json (lines/words), or science words.js CAP array into t1 text clips."""
    text = raw_text.strip()
    clips: list[dict] = []
    if not text:
        return clips
    if text.startswith("{"):
        data = json.loads(text)
        words = data.get("words") or []
        lines = data.get("lines") or []
        if lines and words:
            for ln in lines:
                s = float(ln.get("s", 0))
                e = float(ln.get("e", s + 1.5))
                idxs = ln.get("words") or []
                body = " ".join(words[i]["w"] for i in idxs if 0 <= i < len(words)).strip()
                if body:
                    clips.append({"id": _uid(), "start": round(s, 3), "end": round(max(s + 0.3, e), 3), "text": body, "style": "pill", "y": 0.78, "size": 48})
        elif words:
            chunk = []
            for w in words:
                chunk.append(w)
                if len(" ".join(x["w"] for x in chunk)) >= 24 or re.search(r"[.,!?;:]$", w["w"]):
                    s, e = float(chunk[0]["s"]), float(chunk[-1]["e"])
                    clips.append({"id": _uid(), "start": round(s, 3), "end": round(max(s + 0.35, e), 3), "text": " ".join(x["w"] for x in chunk), "style": "pill", "y": 0.78, "size": 48})
                    chunk = []
            if chunk:
                s, e = float(chunk[0]["s"]), float(chunk[-1]["e"])
                clips.append({"id": _uid(), "start": round(s, 3), "end": round(max(s + 0.35, e), 3), "text": " ".join(x["w"] for x in chunk), "style": "pill", "y": 0.78, "size": 48})
        return clips
    cap_match = re.search(r"export\s+const\s+CAP\s*=\s*\[", text)
    if cap_match:
        start_idx = cap_match.end() - 1
        sanitized = re.sub(r",\s*\]", "]", text[start_idx:])
        rows, _ = json.JSONDecoder().raw_decode(sanitized)
        for idx, (s, body) in enumerate(rows):
            s = float(s)
            e = float(rows[idx + 1][0]) if idx + 1 < len(rows) else s + 2.2
            clips.append({"id": _uid(), "start": round(s, 3), "end": round(max(s + 0.3, e), 3), "text": str(body).strip(), "style": "pill", "y": 0.78, "size": 48})
        return clips
    # SRT blocks
    for block in re.split(r"\r?\n\r?\n", text):
        parts = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if len(parts) < 2:
            continue
        tline = parts[1] if "-->" in parts[1] else (parts[0] if "-->" in parts[0] else "")
        if not tline:
            continue
        a, b = tline.split("-->")
        body_lines = parts[2:] if tline == parts[1] else parts[1:]
        body = " ".join(body_lines).strip()
        if body:
            s, e = _parse_srt_time(a), _parse_srt_time(b)
            clips.append({"id": _uid(), "start": round(s, 3), "end": round(max(s + 0.3, e), 3), "text": body, "style": "pill", "y": 0.78, "size": 48})
    return clips


def _wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_w: int) -> list[str]:
    words = text.split()
    if not words:
        return []
    lines = [words[0]]
    for w in words[1:]:
        cand = lines[-1] + " " + w
        if draw.textlength(cand, font=font) <= max_w:
            lines[-1] = cand
        else:
            lines.append(w)
    return lines


def render_text_png(text: str, style: str, size: int, y_ratio: float, out_path: Path, W: int = TARGET_W, H: int = TARGET_H) -> None:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    is_display = style in ("headline", "gold")
    font = _font(FONT_DISPLAY if is_display else FONT_SUB, size)
    max_w = int(W * (0.42 if style == "badge" else 0.84))
    lines = _wrap_text(draw, text, font, max_w)
    if not lines:
        img.save(out_path, "PNG")
        return
    line_h = int(size * 1.24)
    total_h = line_h * len(lines)
    widths = [draw.textlength(ln, font=font) for ln in lines]
    max_lw = max(widths)
    cy = int(H * y_ratio)
    top_y = cy - total_h // 2

    if style == "badge":
        px, py = 22, 11
        bx0, by0 = 42, max(48, top_y - py)
        bx1, by1 = int(bx0 + max_lw + 2 * px), by0 + total_h + 2 * py
        draw.rounded_rectangle((bx0, by0, bx1, by1), radius=18, fill=(14, 16, 30, 195), outline=(255, 255, 255, 70), width=2)
        for i, ln in enumerate(lines):
            draw.text((bx0 + px, by0 + py + i * line_h), ln, font=font, fill=(248, 250, 255, 245))
    elif style == "pill":
        px, py = 30, 16
        bx0, by0 = int((W - max_lw) / 2 - px), top_y - py
        bx1, by1 = int((W + max_lw) / 2 + px), top_y + total_h + py
        draw.rounded_rectangle((bx0, by0, bx1, by1), radius=26, fill=(12, 14, 30, 212))
        for i, ln in enumerate(lines):
            lx = int((W - widths[i]) / 2)
            draw.text((lx, top_y + i * line_h), ln, font=font, fill=(255, 255, 255, 255))
    elif style == "gold":
        px, py = 32, 16
        bx0, by0 = int((W - max_lw) / 2 - px), top_y - py
        bx1, by1 = int((W + max_lw) / 2 + px), top_y + total_h + py
        draw.rounded_rectangle((bx0, by0, bx1, by1), radius=22, fill=(255, 211, 106, 245), outline=(27, 15, 77, 255), width=4)
        for i, ln in enumerate(lines):
            lx = int((W - widths[i]) / 2)
            draw.text((lx, top_y + i * line_h), ln, font=font, fill=(27, 15, 77, 255))
    elif style == "headline":
        sw = max(4, size // 8)
        for i, ln in enumerate(lines):
            lx = int((W - widths[i]) / 2)
            draw.text((lx, top_y + i * line_h), ln, font=font, fill=(255, 240, 106, 255), stroke_width=sw, stroke_fill=(20, 14, 42, 255))
    else:  # clean
        sw = max(2, size // 12)
        for i, ln in enumerate(lines):
            lx = int((W - widths[i]) / 2)
            draw.text((lx + 2, top_y + i * line_h + 3), ln, font=font, fill=(0, 0, 0, 160))
            draw.text((lx, top_y + i * line_h), ln, font=font, fill=(255, 255, 255, 255), stroke_width=sw, stroke_fill=(18, 20, 32, 210))
    img.save(out_path, "PNG")


def _edge_map(img: np.ndarray) -> np.ndarray:
    g = img.mean(axis=2)
    dx = np.abs(np.diff(g, axis=1, prepend=g[:, :1]))
    dy = np.abs(np.diff(g, axis=0, prepend=g[:1, :]))
    return dx + dy


def _ncc(a: np.ndarray, b: np.ndarray) -> float:
    x = a.ravel() - a.mean()
    y = b.ravel() - b.mean()
    return float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))


def _cos(a: np.ndarray, b: np.ndarray) -> float:
    x, y = a.ravel(), b.ravel()
    return float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))


def _frame_array(mp4: Path, t: float) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-ss", f"{max(0.0, t):.2f}", "-i", str(mp4), "-frames:v", "1", "-vf", "scale=108:192", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        timeout=30,
    )
    return np.frombuffer(raw, dtype=np.uint8).reshape(192, 108, 3).astype(np.float32)


def dedup_against_output(video_path: Path, cover_path: Path | None = None, *, exclude_name: str | None = None, skill: str = "science") -> dict:
    """Compare a candidate video & cover against the latest delivered videos in output/<skill>/."""
    root = OUTPUT / skill
    if not root.exists():
        return {"compared": 0, "maxCoverCosine": 0.0, "closestCover": "", "maxEndingEdgeNcc": 0.0, "closestEnding": "", "warnings": []}
    try:
        dur = probe_output(video_path)["seconds"]
    except (ValueError, subprocess.SubprocessError):
        dur = float(
            subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(video_path)],
                timeout=30,
            ).decode().strip() or 1.0
        )
    cand_end = _edge_map(_frame_array(video_path, max(0.0, dur - 1.2)))
    cand_cov = None
    if cover_path and cover_path.is_file():
        with Image.open(cover_path) as im:
            cand_cov = np.asarray(im.convert("RGB").resize((54, 96)), dtype=np.float32)

    max_cov, close_cov = 0.0, ""
    max_end, close_end = 0.0, ""
    compared = 0
    for d in sorted(root.iterdir()):
        if not d.is_dir() or d.name == exclude_name:
            continue
        vs = sorted(p for p in d.glob("v*") if p.is_dir() and p.name[1:].isdigit())
        if not vs:
            continue
        latest = vs[-1]
        mp4 = latest / "video.mp4"
        if not mp4.is_file() or mp4.resolve() == video_path.resolve():
            continue
        compared += 1
        try:
            odur = float(
                subprocess.check_output(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(mp4)],
                    timeout=30,
                ).decode().strip() or 1.0
            )
            score = _ncc(cand_end, _edge_map(_frame_array(mp4, max(0.0, odur - 1.2))))
            if score > max_end:
                max_end, close_end = score, f"{d.name}/{latest.name}"
        except (subprocess.SubprocessError, ValueError):
            pass
        oc = latest / "cover.jpg"
        if cand_cov is not None and oc.is_file():
            try:
                with Image.open(oc) as im:
                    arr = np.asarray(im.convert("RGB").resize((54, 96)), dtype=np.float32)
                sc = _cos(cand_cov, arr)
                if sc > max_cov:
                    max_cov, close_cov = sc, f"{d.name}/{latest.name}"
            except OSError:
                pass
    warnings = []
    if max_cov > 0.85:
        warnings.append(f"Ảnh bìa rất giống {close_cov} (cosine {max_cov:.2f} > 0.85). Đổi khung bìa hoặc bố cục.")
    if max_end > 0.25:
        warnings.append(f"Khung kết cấu trúc gần giống {close_end} (Edge NCC {max_end:.2f} > 0.25). Đổi cảnh kết để tránh lặp mẫu.")
    return {
        "compared": compared,
        "maxCoverCosine": round(max_cov, 3),
        "closestCover": close_cov,
        "maxEndingEdgeNcc": round(max_end, 3),
        "closestEnding": close_end,
        "warnings": warnings,
    }


def _vf_scale(fit: str, w: int, h: int) -> str:
    if fit == "cover":
        return f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1"
    return (
        f"split[bg][fg];"
        f"[bg]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},boxblur=24:2,eq=brightness=-0.12[b];"
        f"[fg]scale={w}:{h}:force_original_aspect_ratio=decrease[f];"
        f"[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1"
    )


def _render_v1_segment(src: Path | None, kind: str, in_pt: float, dur: float, fit: str, out_path: Path) -> None:
    dur = max(0.05, dur)
    base = [
        "ffmpeg", "-v", "error", "-y",
    ]
    if src is None:
        base += ["-f", "lavfi", "-i", f"color=c=0x11131f:s={TARGET_W}x{TARGET_H}:r={TARGET_FPS}:d={dur:.4f}", "-vf", "format=yuv420p"]
    elif kind == "image":
        vf = _vf_scale(fit, TARGET_W, TARGET_H) + f",fps={TARGET_FPS},format=yuv420p"
        base += ["-loop", "1", "-t", f"{dur:.4f}", "-i", str(src), "-filter_complex" if "split" in vf else "-vf", vf]
    else:
        vf = _vf_scale(fit, TARGET_W, TARGET_H) + f",fps={TARGET_FPS},format=yuv420p"
        base += ["-ss", f"{in_pt:.4f}", "-t", f"{dur:.4f}", "-i", str(src), "-filter_complex" if "split" in vf else "-vf", vf]
    base += ["-an", "-t", f"{dur:.4f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", str(TARGET_FPS), str(out_path)]
    _run_ff(base)


def _decode_audio(src: Path, in_pt: float, dur: float, loop: bool = False) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error"]
    if loop:
        cmd += ["-stream_loop", "-1"]
    cmd += [
        "-ss", f"{max(0.0, in_pt):.4f}", "-t", f"{max(0.05, dur):.4f}",
        "-i", str(src), "-ac", "2", "-ar", str(SAMPLE_RATE), "-f", "f32le", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, timeout=120)
    if proc.returncode != 0 or not proc.stdout:
        return np.zeros((0, 2), dtype=np.float32)
    arr = np.frombuffer(proc.stdout, dtype="<f4")
    n = len(arr) // 2
    return arr[: n * 2].reshape(n, 2).copy()


def _mix_audio(proj: dict, asset_map: dict[str, dict], media_root: Path, duration: float, out_wav: Path) -> None:
    total = max(1, int(round(duration * SAMPLE_RATE)))
    mix = np.zeros((total, 2), dtype=np.float32)
    tracks = proj.get("tracks") or {}

    def add_clip(clip: dict, default_loop: bool = False):
        if clip.get("muted") or float(clip.get("volume", 1.0)) <= 0:
            return
        asset = asset_map.get(clip["assetId"])
        if not asset or not asset.get("hasAudio"):
            return
        src = media_root / asset["file"]
        if not src.is_file():
            return
        in_pt = float(clip.get("in", 0))
        dur = float(clip["out"]) - in_pt
        start_s = float(clip["start"])
        if dur <= 0.02 or start_s >= duration:
            return
        seg = _decode_audio(src, in_pt, min(dur, duration - start_s), loop=bool(clip.get("loop", default_loop)))
        if len(seg) == 0:
            return
        seg *= float(clip.get("volume", 1.0))
        fo = float(clip.get("fadeOut", 0.0))
        if fo > 0.02:
            k = min(len(seg), int(fo * SAMPLE_RATE))
            seg[-k:] *= np.linspace(1.0, 0.0, k, dtype=np.float32)[:, None]
        fi = min(len(seg), int(0.02 * SAMPLE_RATE))
        if fi > 1:
            seg[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
        a = max(0, int(round(start_s * SAMPLE_RATE)))
        b = min(total, a + len(seg))
        if b > a:
            mix[a:b] += seg[: b - a]

    for tid in ("v1", "v2", "a1", "a2"):
        for c in tracks.get(tid) or []:
            add_clip(c, default_loop=(tid == "a2"))

    peak = float(np.max(np.abs(mix))) if len(mix) else 0.0
    raw_bytes = mix.astype("<f4").tobytes()
    if peak < 1e-4:
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "2", "-i", "-",
                "-t", f"{duration:.4f}", "-c:a", "pcm_s16le", str(out_wav),
            ],
            input=raw_bytes,
            check=True,
            capture_output=True,
        )
        return
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "2", "-i", "-",
            "-af", "alimiter=limit=0.9:level=false,loudnorm=I=-14:TP=-1.5:LRA=9",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-t", f"{duration:.4f}", "-c:a", "pcm_s16le", str(out_wav),
        ],
        input=raw_bytes,
        check=True,
        capture_output=True,
    )


def _contact_sheet(mp4: Path, out_jpg: Path, duration: float, cols: int = 4, count: int = 12) -> None:
    tiles = []
    tw, th = 270, 480
    for i in range(count):
        t = duration * (i + 0.5) / count
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", "-vf", f"scale={tw}:{th}:force_original_aspect_ratio=increase,crop={tw}:{th}", "-f", "image2pipe", "-c:v", "mjpeg", "-q:v", "4", "-"],
            capture_output=True,
            timeout=20,
        ).stdout
        if raw:
            from io import BytesIO

            im = Image.open(BytesIO(raw)).convert("RGB")
        else:
            im = Image.new("RGB", (tw, th), (20, 20, 30))
        d = ImageDraw.Draw(im)
        d.rectangle((6, 6, 82, 30), fill=(10, 12, 24))
        d.text((12, 10), f"{t:.2f}s", fill=(255, 255, 255))
        tiles.append(im)
    rows = math.ceil(len(tiles) / cols)
    sheet = Image.new("RGB", (cols * tw, rows * th), (15, 16, 26))
    for idx, im in enumerate(tiles):
        sheet.paste(im, ((idx % cols) * tw, (idx // cols) * th))
    sheet.save(out_jpg, "JPEG", quality=88)


def export_project(name: str, update: Callable[[int, str, str], None] | None = None) -> Path:
    """Render project tracks with FFmpeg & Pillow and publish via core.workspace.deliver."""
    log = update or (lambda pct, msg, n: None)
    proj = load_project(name)
    stats = proj["stats"]
    duration = stats["duration"]
    if duration < 0.2:
        raise ValueError("Timeline quá ngắn hoặc chưa có clip. Hãy thêm video/ảnh vào track V1.")

    asset_map = {a["id"]: a for a in proj["assets"]}
    mroot = media_dir(name)
    work = TEMP / ("editor-" + uuid.uuid4().hex[:10])
    segs_dir = work / "segs"
    ov_dir = work / "ov"
    stage = work / "stage"
    segs_dir.mkdir(parents=True)
    ov_dir.mkdir(parents=True)
    stage.mkdir(parents=True)

    try:
        # 1. Render V1 base sequence (filling any gaps with dark slate)
        log(12, "Đang chuẩn hóa các đoạn video chính (V1)…", name)
        v1 = sorted(proj["tracks"].get("v1") or [], key=lambda c: c["start"])
        cursor = 0.0
        seg_files: list[Path] = []
        idx = 0
        for clip in v1:
            st = float(clip["start"])
            dur = float(clip["out"]) - float(clip["in"])
            if st > cursor + 0.03:
                sp = segs_dir / f"{idx:03}.mp4"
                _render_v1_segment(None, "gap", 0.0, st - cursor, "cover", sp)
                seg_files.append(sp)
                idx += 1
                cursor = st
            elif st < cursor:
                trim_front = cursor - st
                dur -= trim_front
                in_pt = float(clip["in"]) + trim_front
                st = cursor
                if dur <= 0.05:
                    continue
            else:
                in_pt = float(clip["in"])
            asset = asset_map[clip["assetId"]]
            sp = segs_dir / f"{idx:03}.mp4"
            _render_v1_segment(mroot / asset["file"], asset["kind"], in_pt, dur, clip.get("fit", "cover"), sp)
            seg_files.append(sp)
            idx += 1
            cursor = st + dur
        if cursor < duration - 0.03:
            sp = segs_dir / f"{idx:03}.mp4"
            _render_v1_segment(None, "gap", 0.0, duration - cursor, "cover", sp)
            seg_files.append(sp)

        concat_txt = work / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in seg_files), "utf-8")
        base_mp4 = work / "base.mp4"
        _run_ff(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(base_mp4)])

        # 2. Prepare V2 overlays & T1 text PNGs
        log(42, "Đang ghép lớp minh họa (V2) và chữ/phụ đề (T1)…", name)
        v2 = proj["tracks"].get("v2") or []
        t1 = proj["tracks"].get("t1") or []
        cmd_in = ["-i", str(base_mp4)]
        filters = []
        cur = "0:v"
        input_idx = 1

        for k, clip in enumerate(v2):
            asset = asset_map[clip["assetId"]]
            src = mroot / asset["file"]
            st = float(clip["start"])
            dur = max(0.05, float(clip["out"]) - float(clip["in"]))
            en = st + dur
            if asset["kind"] == "image":
                cmd_in += ["-loop", "1", "-t", f"{dur:.4f}", "-i", str(src)]
            else:
                cmd_in += ["-ss", f"{float(clip['in']):.4f}", "-t", f"{dur:.4f}", "-i", str(src)]
            layout = clip.get("layout", "pip-tr")
            opacity = float(clip.get("opacity", 1.0))
            if layout == "full":
                ow, oh, ox, oy = TARGET_W, TARGET_H, "0", "0"
            elif layout == "split-top":
                ow, oh, ox, oy = TARGET_W, TARGET_H // 2, "0", "0"
            elif layout == "split-bottom":
                ow, oh, ox, oy = TARGET_W, TARGET_H // 2, "0", str(TARGET_H // 2)
            else:
                sc = float(clip.get("scale", 0.42))
                ow = max(160, int(TARGET_W * sc) // 2 * 2)
                oh = max(240, int(ow * 16 / 9) // 2 * 2)
                ox = "W-w-36" if layout == "pip-tr" else "36"
                oy = "110"
            fit_mode = "increase" if clip.get("fit") == "cover" else "decrease"
            ov_lbl = f"ov{k}"
            next_lbl = f"v_{input_idx}"
            if fit_mode == "increase":
                prep = f"[{input_idx}:v]scale={ow}:{oh}:force_original_aspect_ratio=increase,crop={ow}:{oh},format=rgba"
            else:
                prep = f"[{input_idx}:v]scale={ow}:{oh}:force_original_aspect_ratio=decrease,pad={ow}:{oh}:(ow-iw)/2:(oh-ih)/2:color=0x16192bcc,format=rgba"
            if layout.startswith("pip"):
                prep += ",drawbox=x=0:y=0:w=iw:h=ih:color=white@0.85:t=4"
            if opacity < 0.99:
                prep += f",colorchannelmixer=aa={opacity:.2f}"
            prep += f",setpts=PTS-STARTPTS+{st:.4f}/TB[{ov_lbl}]"
            filters.append(prep)
            filters.append(f"[{cur}][{ov_lbl}]overlay=x={ox}:y={oy}:enable='between(t,{st:.3f},{en:.3f})':eof_action=pass[{next_lbl}]")
            cur = next_lbl
            input_idx += 1

        png_jobs: list[tuple[Path, float, float]] = []
        for k, clip in enumerate(t1):
            p = ov_dir / f"t_{k:03}.png"
            render_text_png(clip["text"], clip.get("style", "pill"), int(clip.get("size", 50)), float(clip.get("y", 0.78)), p)
            png_jobs.append((p, float(clip["start"]), float(clip["end"])))

        # Auto-label each V2/V1 science segment if badge text set or aiDisclosure enabled
        if proj.get("aiDisclosure", True):
            for k, clip in enumerate(v2):
                if clip.get("tag") == "science" or clip.get("badge"):
                    btxt = clip.get("badge") or "Minh họa 2D / AI"
                    p = ov_dir / f"bv2_{k:03}.png"
                    render_text_png(btxt, "badge", 30, 0.065, p)
                    png_jobs.append((p, float(clip["start"]), float(clip["start"]) + float(clip["out"]) - float(clip["in"])))
            for k, clip in enumerate(v1):
                if clip.get("tag") == "science" or clip.get("badge"):
                    btxt = clip.get("badge") or ("Minh họa 2D / AI" if clip.get("tag") == "science" else "")
                    if not btxt:
                        continue
                    p = ov_dir / f"bv1_{k:03}.png"
                    render_text_png(btxt, "badge", 30, 0.065, p)
                    png_jobs.append((p, float(clip["start"]), float(clip["start"]) + float(clip["out"]) - float(clip["in"])))

        for p, st, en in png_jobs:
            cmd_in += ["-framerate", str(TARGET_FPS), "-loop", "1", "-t", f"{en + 0.1:.4f}", "-i", str(p)]
            next_lbl = f"v_{input_idx}"
            filters.append(f"[{cur}][{input_idx}:v]overlay=0:0:enable='between(t,{st:.3f},{en:.3f})':eof_action=pass[{next_lbl}]")
            cur = next_lbl
            input_idx += 1

        # 3. Mix real audio tracks cleanly via numpy + FFmpeg loudnorm
        log(66, "Đang trộn âm thanh (-14 LUFS)…", name)
        mix_wav = work / "mix.wav"
        _mix_audio(proj, asset_map, mroot, duration, mix_wav)

        # 4. Final encode with real metadata and +faststart
        log(80, "Đang mã hóa video MP4 hoàn chỉnh…", name)
        out_mp4 = stage / "science.mp4"
        cmd = ["ffmpeg", "-v", "error", "-y", *cmd_in, "-i", str(mix_wav)]
        if filters:
            graph = ";".join(filters)
            if len(graph) < 6000:
                cmd += ["-filter_complex", graph, "-map", f"[{cur}]", "-map", f"{input_idx}:a"]
            else:
                fc_file = work / "filters.txt"
                fc_file.write_text(graph, "utf-8")
                cmd += ["-/filter_complex", str(fc_file), "-map", f"[{cur}]", "-map", f"{input_idx}:a"]
        else:
            cmd += ["-map", "0:v", "-map", f"{input_idx}:a"]
        cmd += [
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-r", str(TARGET_FPS), "-c:a", "aac", "-b:a", "192k", "-ar", str(SAMPLE_RATE),
            "-t", f"{duration:.4f}", "-movflags", "+faststart", str(out_mp4),
        ]
        _run_ff(cmd, timeout=300)

        # 5. Cover frame + contact sheet + technical QA + anti-repetition check
        log(90, "Đang xuất ảnh bìa và kiểm tra chất lượng…", name)
        cov_t = max(0.0, min(max(0.0, duration - 0.1), float(proj.get("coverTime", 0.5))))
        cover_jpg = stage / "anh-bia.jpg"
        _run_ff(["ffmpeg", "-v", "error", "-y", "-ss", f"{cov_t:.3f}", "-i", str(out_mp4), "-frames:v", "1", "-q:v", "2", str(cover_jpg)])
        _contact_sheet(out_mp4, stage / "review-final.jpg", duration)

        tech = probe_output(out_mp4)
        dedup = dedup_against_output(out_mp4, cover_jpg, exclude_name=name, skill="science")
        report = {
            "source": "hybrid-editor",
            "title": proj.get("title", name),
            "sizeMB": round(out_mp4.stat().st_size / 1e6, 2),
            "coverTime": cov_t,
            "stats": stats,
            "technical": tech,
            "dedup": dedup,
        }
        write(stage / "technical.json", report)

        published = deliver("science", name, stage, origin=project_dir(name))
        keep_work = published is None
        if published is None:
            # Respect FRAMEFOUNDRY_PUBLISH=0 in studio/test harnesses
            published = stage
        rel_out = published.relative_to(ROOT).as_posix() if published.is_relative_to(ROOT) else str(published)
        summary = {
            "output": rel_out,
            "video": f"{rel_out}/video.mp4" if not keep_work else f"{rel_out}/science.mp4",
            "cover": f"{rel_out}/cover.jpg" if not keep_work else f"{rel_out}/anh-bia.jpg",
            "exportedAt": _now(),
            "duration": stats["duration"],
            "realPct": stats["realPct"],
            "sciencePct": stats["sciencePct"],
            "sizeMB": report["sizeMB"],
            "passed": bool(tech.get("passed")),
            "dedup": dedup,
            "warnings": [*stats["warnings"], *dedup["warnings"]],
        }
        write(project_dir(name) / "last-export.json", summary)
        log(100, "Đã xuất video hybrid hoàn chỉnh", name)
        return published
    finally:
        if not locals().get("keep_work") and work.exists() and not any(str(work) in str(p) for p in (OUTPUT, PROJECTS)):
            shutil.rmtree(work, ignore_errors=True)
