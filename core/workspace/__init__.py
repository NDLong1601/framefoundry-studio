"""Paths, skill discovery and non-overwriting delivery."""

import filecmp
import json
import os
import re
import shutil
import time
import unicodedata
import uuid
from datetime import datetime
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
SKILLS = ROOT / ".agents/skills"


def config(name):
    return yaml.safe_load((ROOT / "config" / (name + ".yaml")).read_text("utf-8"))


workspace = config("workspace")
INPUTS, PROJECTS, OUTPUT, TEMP, ARCHIVE = (
    ROOT / workspace[k] for k in ("inputs", "projects", "output", "scratch", "archive")
)


def read(p):
    return json.loads(p.read_text("utf-8-sig"))


def write(p, data):
    p.parent.mkdir(parents=True, exist_ok=True)
    t = p.with_name("." + uuid.uuid4().hex + ".tmp")
    t.write_text(json.dumps(data, indent=2, ensure_ascii=False), "utf-8")
    # A concurrent read briefly prevents replacement on Windows.
    for attempt in range(9):
        try:
            t.replace(p)
            return
        except PermissionError:
            if attempt == 8:
                raise
            time.sleep(0.01 * (attempt + 1))


def slug(s):
    s = unicodedata.normalize("NFKD", s.lower().replace("đ", "d"))
    return re.sub("[^a-z0-9]+", "-", s.encode("ascii", "ignore").decode()).strip("-")[:64].rstrip("-")


def key(k):
    if (
        not isinstance(k, str)
        or not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", k)
        or len(k) > 80
        or re.fullmatch(r"con|prn|aux|nul|com[1-9]|lpt[1-9]", k)
    ):
        raise ValueError("Tên không hợp lệ")
    return k


def registry():
    cfg = config("skills")
    found = {}
    for f in sorted(SKILLS.glob("*/manifest.json")):
        item = read(f)
        i = key(item["id"])
        if (
            i in found
            or item["output"] != i
            or item["name"] != f.parent.name
            or not (f.parent / "SKILL.md").exists()
        ):
            raise ValueError(f"Manifest không hợp lệ {f}")
        if i not in cfg["disabled"]:
            found[i] = item
    return {i: found[i] for i in cfg["order"] + sorted(found) if i in found}


def init():
    for d in (
        INPUTS / "inbox",
        INPUTS / "products",
        PROJECTS,
        OUTPUT / "comparisons",
        OUTPUT / "releases",
        TEMP / "jobs",
        ARCHIVE,
        ROOT / "references",
        *(
            ROOT / "assets" / k
            for k in [
                "fonts",
                "music",
                "sfx",
                "textures",
                "models",
                "characters",
                "backgrounds",
                "effects",
                "covers",
            ]
        ),
    ):
        d.mkdir(parents=True, exist_ok=True)
    for i in registry():
        for d in [OUTPUT, PROJECTS, OUTPUT / "releases"]:
            (d / i).mkdir(parents=True, exist_ok=True)


def project(i, name):
    if i not in registry():
        raise ValueError("Skill chưa đăng ký")
    return PROJECTS / i / key(name)


def record(i, name, **extra):
    p = project(i, name)
    for d in ["storyboard", "scenes", "assets", "audio", "revisions", "logs"]:
        (p / d).mkdir(exist_ok=True, parents=True)
    write(p / "project.json", dict(skill=i, name=name, **extra))


def copy(src, dst):
    if src.is_file() and not dst.exists():
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def publish(i, name, src, *, version=None, legacy=False, pilot=False, origin=None, variant=None):
    project(i, name)
    parent = OUTPUT / i / name
    parent.mkdir(exist_ok=True, parents=True)
    if version and (parent / version / "metadata.json").exists():
        return parent / version
    stage = parent / (".stage-" + uuid.uuid4().hex)
    stage.mkdir()
    files = {
        "anh-bia.jpg": "cover.jpg",
        "review-final.jpg": "review/contact-sheet.jpg",
        "review.jpg": "preview/storyboard.jpg",
        "doan-thu.mp4": "preview/preview.mp4",
        "khong-chu.mp4": "preview/clean.mp4",
        "qa.json": "review/quality.json",
        "board-1.jpg": "cover.jpg",
        "audit.md": "review/report.md",
        "audit.json": "review/analysis.json",
        "technical.json": "review/technical.json",
        "controls.jpg": "review/controls.jpg",
        "surface.json": "review/surface.json",
        "shots.json": "source/shots.json",
        "render.json": "source/render.json",
        "trace.json": "source/trace.json",
        "faults.json": "review/faults.json",
    }
    for f in src.glob("*"):
        target = files.get(f.name)
        if re.fullmatch(r"(science|realtoon(-v\d+)?|video-giay)\.mp4", f.name) or (
            i == "papercraft" and f.name == "music-video.mp4"
        ):
            target = "preview/preview.mp4" if pilot else "video.mp4"
        if i == "reference-analysis" and re.fullmatch(r"(?:board|check)-[0-9]+\.jpg", f.name):
            # Keep the relative image links in the exported Markdown report valid.
            copy(f, stage / "review" / f.name)
        if f.name.endswith("-source.zip"):
            target = "source/project.zip"
        if f.suffix == ".srt":
            target = "subtitles.srt"
        if target:
            copy(f, stage / target)
    if not any((stage / f).exists() for f in ["video.mp4", "review/report.md", "preview/preview.mp4"]):
        raise ValueError(f"Không tìm thấy kết quả ở {src}")
    origin = (origin or src).relative_to(ROOT).as_posix()
    info = {
        "skill": i,
        "name": name,
        "origin": origin,
        "legacy": legacy,
        "kind": "audit" if (stage / "review/report.md").exists() else "pilot" if pilot else "video",
        "date": datetime.fromtimestamp(src.stat().st_mtime).isoformat(timespec="seconds"),
    }
    if not legacy:
        info["skillVersion"] = registry()[i]["version"]
    if variant:
        info["variant"] = variant
    write(stage / "source/manifest.json", info)
    n = max([int(d.name[1:]) for d in parent.glob("v*") if d.name[1:].isdigit()] + [0]) + 1
    while True:
        v = version or f"v{n:03}"
        write(stage / "metadata.json", dict(info, version=v))
        try:
            stage.rename(parent / v)
            return parent / v
        except FileExistsError:
            if version:
                raise
            n += 1


# Made while rendering and never read again once a version is delivered.
SCRATCH = {"dry.mp4", "paper-mix.mp4", "picture.mp4", "pre.wav", "mix.f32"}


def tidy(src, result):
    """After delivery keep the finished video in output/ only.

    The work folder keeps its sources, scene code, contact sheets and reports. The movie goes only when the
    delivered one is byte for byte the same. Folders outside projects/ are never touched.
    """
    src = Path(src).resolve()
    if not any(src.is_relative_to(d.resolve()) for d in (PROJECTS, ROOT / "realtoon/projects")):
        return 0
    delivered = [f for f in (result / "video.mp4", result / "preview/preview.mp4") if f.is_file()]
    movies = [
        f
        for f in src.glob("*.mp4")
        if f.name not in SCRATCH and any(filecmp.cmp(f, d, shallow=False) for d in delivered)
    ]
    if not movies:
        return 0
    freed = 0
    for f in [*movies, *(src / name for name in SCRATCH if (src / name).is_file())]:
        size = f.stat().st_size
        try:
            f.unlink()
        except OSError as exc:  # an open player on Windows must not fail a finished delivery
            print(f"Chưa xoá được bản nháp {f.name}: {exc}")
            continue
        freed += size
    inside = result.is_relative_to(ROOT)
    write(src / "da-giao.json", {"video": result.relative_to(ROOT).as_posix() if inside else str(result)})
    return freed


def home(i, path):
    """Resolve a job given as a bare name to projects/<skill>/<name>. Explicit paths stay as they are."""
    path = Path(path)
    return project(i, path.name) if len(path.parts) == 1 and not path.exists() else path.resolve()


def deliver(i, name, src, *, origin=None, variant=None):
    """Last step of every skill: one new version in output/<skill>/<name>/vNNN, then refresh the library page.

    Callers that publish by themselves (Studio, batches) set FRAMEFOUNDRY_PUBLISH=0 for the scripts they start.
    """
    if os.environ.get("FRAMEFOUNDRY_PUBLISH") == "0":
        return None
    result = publish(i, slug(name), Path(src).resolve(), origin=origin and Path(origin).resolve(), variant=variant)
    try:
        from panel.server import gallery

        gallery()
    except Exception as exc:  # noqa: BLE001 - the video is already safe, the index page can be rebuilt
        print(f"Chưa làm mới được output/index.html ({exc}). Chạy python studio.py gallery.")
    tidy(src, result)
    print("Đã giao:", result.relative_to(ROOT).as_posix() if result.is_relative_to(ROOT) else result)
    for label, file in (("Video", "video.mp4"), ("Bìa", "cover.jpg"), ("Phụ đề", "subtitles.srt")):
        if (result / file).is_file():
            print(f"  {label}: {result / file}")
    return result
