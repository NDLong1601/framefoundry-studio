"""Compile reviewed scene parameters into native skill files and render actual stills."""

import hashlib
import os
import shutil
import subprocess
import tempfile
import uuid
from pathlib import Path

from PIL import Image

from core.workspace import INPUTS, ROOT, SKILLS, key, project, read, registry, write
from pipeline import codex_director
from pipeline.studio_jobs import PAPER, PY, execute
from pipeline.voice_direction import STYLES


def analysis_dir(id):
    return INPUTS / "analysis" / key(id)


def board_path(p):
    return p / "storyboard/board.json"


def board_for(i, name):
    p = project(i, name)
    if i not in STYLES or not board_path(p).is_file():
        raise ValueError("Không có storyboard V2.")
    return p, read(board_path(p))


def native_paths(p):
    if p.parent.name == "papercraft":
        folder = PAPER / "films" / p.name
        return [folder / n for n in ("story.json", "film.json")]
    return [p / "plan.json", p / "story.js"]


def signature(p):
    files = [*native_paths(p), p / "timeline.json", p / "product.png", p / "voice.wav"]
    if p.parent.name == "papercraft":
        files.extend(PAPER / "films" / p.name / n for n in ("product-cut.png", "timeline.json"))
    else:
        files.append(p / "sources.json")
    h = hashlib.sha256()
    for f in files:
        if not f.is_file():
            return None
        with f.open("rb") as stream:
            h.update(hashlib.file_digest(stream, "sha256").digest())
    return h.hexdigest()


def ready(p, board):
    return (
        bool(board["scenes"])
        and all(s.get("approved") for s in board["scenes"])
        and signature(p) == board["signature"]
    )


def check_version(p, b, version):
    if b["version"] != version:
        raise ValueError("Storyboard đã thay đổi. Mở lại để tải bản mới.")
    if b["signature"] != signature(p):
        raise ValueError(
            "Tệp nguồn hoặc mã cảnh đã thay đổi ngoài panel. Hãy tạo bản mới từ phân tích để giữ phần sửa tay."
        )


def approve(i, name, version, index, value):
    p, b = board_for(i, name)
    check_version(p, b, version)
    if type(index) != int or not 0 <= index < len(b["scenes"]) or type(value) != bool:
        raise ValueError("Cảnh không hợp lệ.")
    b["scenes"][index]["approved"] = value
    b["version"] += 1
    write(board_path(p), b)
    return b


def run(cmd, log):
    with log.open("ab") as f:
        result = subprocess.run(
            cmd,
            check=False,
            cwd=ROOT,
            stdin=subprocess.DEVNULL,
            stdout=f,
            stderr=f,
            env={**os.environ, "PYTHONUTF8": "1"},
            timeout=420,
        )
    if result.returncode:
        raise ValueError(
            str(log.relative_to(ROOT)) + " · " + log.read_bytes()[-500:].decode("utf8", "replace")
        )


def paper_story(scenes):
    # The public demo provides a calibrated world, stage scale and material palette.
    sample = read(PAPER / "examples/mau-7-coc-giu-nhiet/story.json")
    story = {
        k: sample[k]
        for k in (
            "world",
            "stations",
            "timeline",
            "cinematic",
            "inertia",
            "advancedMotion",
            "soundDesign",
            "product",
            "atmosphere",
        )
    }
    byid = {p["id"]: p for p in sample["props"]}
    # Keep the foreground free of lounge furniture.
    stage = "office"
    actor = dict(byid["prep"], at=stage, id="host", dx=-1.83, dz=-0.12)
    props = [
        actor,
        dict(byid["hero"], at=stage, dx=0.74, dy=1.72 * 0.56, height=4.05),
        dict(byid["podium"], at=stage, dx=0.74, scale=0.56),
    ]
    shots = []
    for s in scenes:
        cart = any(phrase in s["speech"].casefold() for phrase in ("bấm giỏ", "nhấn giỏ"))
        human = cart or s["shot"] in ("actor", "alert", "result")
        n = s["id"]
        tag = f"card-{n}"
        props.append(
            dict(
                byid["hook"],
                id=tag,
                at=stage,
                text=s["title"].upper(),
                dx=0.24 if human else 0.72,
                dz=1.32,
                dy=6.22,
                scale=0.54 if s["shot"] == "detail" else 0.61,
                w=5.35,
                color="#bd5438" if s["shot"] == "alert" else "#216962",
            )
        )
        close = s["shot"] == "detail"
        dist = 21.5 if human else 16.8 if close else 19
        delta = 1.55 if s["move"] == "push" else -1.3 if s["move"] == "pull" else 0
        angle = 0.19 if s["move"] == "slide" else 0.035
        y = 3.62 + ({"top": 0.42, "center": 0, "bottom": -0.25}[s["focus"]] if close else 0)
        target = [0.06 if human else 0.74, y, 1.05]
        camera = [
            {"t": 0, "dist": dist + delta, "pitch": 14, "azim": -angle, "target": target},
            {
                "t": {"fraction": 1},
                "dist": dist,
                "pitch": 14,
                "azim": angle if s["move"] != "hold" else -angle,
                "target": target,
            },
        ]
        shot = {
            "id": f"scene-{n}",
            "at": stage,
            "start": s["start"],
            "cast": ["host"] if human else [],
            "items": ["podium", "hero", tag],
            "camera": camera,
            "mood": "dayBright" if human else "benchDay",
            "quiet": True,
        }
        if n == min(1, len(scenes) - 1):
            shot["quiet"] = False
            shot["reveal"] = min(0.84, (s["end"] - s["start"]) * 0.38)
            camera.insert(1, dict(camera[0], t={"fraction": 0.4}))
            camera[0] = dict(camera[0], dist=44, pitch=28)
        if human:
            mood = {
                "joy": "happy",
                "curious": "curious",
                "focus": "resolve",
                "concern": "unsure",
                "surprise": "delight",
            }[s["mood"]]
            pair = {
                "alert": ("inspectHand", "reachR"),
                "actor": ("reachL", "presentL"),
                "result": ("reachR", "presentL"),
            }.get(s["shot"], ("reachL", "presentL"))
            if cart:
                pair = ("pointDown", "presentL")
            fractions = (0.04, 0.51)
            if s["end"] - s["start"] > 2.85:
                pair = (*pair, "inspectHand" if pair[0] != "inspectHand" else "shy")
                fractions = (0.03, 0.37, 0.73)
            shot["acts"] = [
                {
                    "id": "host",
                    "t": round((s["end"] - s["start"]) * fraction, 3),
                    "pose": pose,
                    "mood": mood,
                    "dur": 0.22,
                }
                for pose, fraction in zip(pair, fractions)
            ]
        shots.append(shot)
    title = scenes[0]["title"]
    story.update(
        title=title,
        props=props,
        scenes=shots,
        cover={
            "theme": "auto",
            "title": "Góc nhỏ\n" + title,
            "sub": "Câu chuyện sản phẩm",
            "style": "chibi",
            "bg_t": 0.22,
        },
    )
    return story


def make_paper(p, rev, scenes, times):
    dest = PAPER / "films" / p.name
    log = rev / "render.log"
    with tempfile.TemporaryDirectory(dir=dest.parent, prefix="board-") as temp:
        fd = Path(temp)
        for f in ("index.html", "product-cut.png", "timeline.json"):
            shutil.copyfile(dest / f, fd / f)
        write(fd / "story.json", paper_story(scenes))
        scripts = PAPER / "scripts"
        run([*PY, scripts / "story.py", fd / "story.json", fd / "timeline.json", fd / "film.json"], log)
        run(
            [
                *PY,
                scripts / "validate_film.py",
                fd / "film.json",
                "--timeline",
                fd / "timeline.json",
                "--require-world",
            ],
            log,
        )
        snaps = fd / "frames"
        snaps.mkdir()
        run(
            [
                *PY,
                scripts / "capture.py",
                PAPER,
                *[f"k{j}:time={t},10" for j, t in enumerate(times)],
                "--page",
                (fd / "index.html").relative_to(PAPER).as_posix(),
                "--out",
                snaps.relative_to(PAPER).as_posix(),
                "--size",
                "360x640",
            ],
            log,
        )
        for j in range(len(scenes)):
            with Image.open(snaps / f"k{j}.png") as im:
                im.convert("RGB").save(rev / f"{j}.jpg", quality=93)
        for f in native_paths(p):
            shutil.copyfile(fd / f.name, rev / f.name)


def make_canvas(p, rev, scenes, times):
    i = p.parent.name
    skill = SKILLS / registry()[i]["name"]
    plan = read(p / "plan.json")
    plan.update(
        board=[
            {k: s[k] for k in ("id", "start", "end", "shot", "move", "mood", "focus", "title")}
            for s in scenes
        ],
        review=times,
        cover=times[0],
        cues=[[s["at"], s["sound"]] for s in scenes if s["sound"] != "none"],
    )
    if i == "science":
        views = {
            "actor": "context",
            "alert": "problem",
            "detail": "macro",
            "product": "pack",
            "result": "result",
        }
        plan["scenes"] = [
            {
                "at": s["at"],
                "view": views[s["shot"]],
                "basis": "model",
                "mood": s["mood"],
                "intent": s["shot"],
                "focus": s["title"],
                "change": s["action"],
            }
            for s in scenes
        ]
    else:
        plan["autoSound"] = False
    write(rev / "plan.json", plan)
    shutil.copyfile(skill / "templates/director.js", rev / "story.js")
    with tempfile.TemporaryDirectory(dir=rev) as td:
        stage = Path(td)
        for f in ("voice.wav", "product.png", "timeline.json", "sources.json"):
            shutil.copyfile(p / f, stage / f)
        for f in native_paths(p):
            shutil.copyfile(rev / f.name, stage / f.name)
        run(
            [
                *PY,
                skill / "scripts/studio.py",
                "stills",
                stage,
                "--out",
                "review",
                "--width",
                "360",
                "--at",
                ",".join(map(str, times)),
            ],
            rev / "render.log",
        )
        for j, t in enumerate(times):
            shutil.copyfile(stage / "review" / f"at-{t:.2f}.jpg", rev / f"{j}.jpg")
        shutil.copyfile(stage / "review/shots.json", rev / "shots.json")


def compile_board(p, b, notify):
    rev = p / "storyboard" / uuid.uuid4().hex[:14]
    rev.mkdir(parents=True)
    scenes = b["scenes"]
    times = [round(min(s["end"] - 0.04, s["start"] + (s["end"] - s["start"]) * 0.58), 2) for s in scenes]
    notify(66, f"Dựng {len(scenes)} cảnh bằng {b['skill']}")
    if b["skill"] == "papercraft":
        make_paper(p, rev, scenes, times)
    else:
        make_canvas(p, rev, scenes, times)
    notify(94, "Xác minh ảnh và lưu phiên bản")
    for j, s in enumerate(scenes):
        with Image.open(rev / f"{j}.jpg") as im:
            im.verify()
        s["time"] = times[j]
    if "revision" in b:
        # Carry forward an approval only if that rendered shot is still visually identical.
        from PIL import ImageChops, ImageStat

        for j, s in enumerate(scenes):
            if not s.get("approved"):
                continue
            old = p / "storyboard" / b["revision"] / f"{j}.jpg"
            with Image.open(old) as a, Image.open(rev / f"{j}.jpg") as new:
                delta = ImageStat.Stat(ImageChops.difference(a, new))
                if max(delta.rms) > 2:
                    s["approved"] = False
    if "signature" in b and b["signature"] != signature(p):
        raise ValueError("Nguồn đã thay đổi trong lúc dựng. Giữ nguyên bản sửa tay.")
    for f in native_paths(p):
        tmp = f.with_name("." + rev.name + "-" + f.name)
        shutil.copyfile(rev / f.name, tmp)
        tmp.replace(f)
    b.update(revision=rev.name, version=b.get("version", 0) + 1, signature=signature(p))
    write(rev / "script.json", b)
    write(board_path(p), b)
    return p


def build(id, i, mode, note, notify, cover=None):
    d = analysis_dir(id)
    analysis = read(d / "analysis.json")
    files = {
        "voice": next(d.glob("source.*")),
        "timeline": d / "timeline.json",
        "image": next(d.glob("image.*")),
    }
    scenes = analysis["scenes"]
    if mode == "codex":
        notify(12, "Codex đang viết kịch bản theo từng đoạn lời đọc")
        scenes = codex_director.script(i, scenes, note)
    p = execute(
        i,
        analysis["name"],
        "prepare",
        lambda step, msg, name: notify(30 + int(step * 0.38), msg, name),
        files,
        board_id=id,
        cover=cover,
    )
    board = {
        "skill": i,
        "name": p.name,
        "analysis": id,
        "source": mode,
        "scenes": [dict(s, approved=False) for s in scenes],
    }
    return compile_board(p, board, notify)


def revise(i, name, version, index, mode, data, note, notify):
    p, b = board_for(i, name)
    check_version(p, b, version)
    if type(index) != int or not 0 <= index < len(b["scenes"]):
        raise ValueError("Cảnh không tồn tại.")
    s = b["scenes"][index]
    if mode == "codex":
        notify(15, f"Codex đang sửa cảnh {index + 1}")
        changes = codex_director.script(i, [s], note)[0]
    else:
        changes = codex_director.validate_scene(data)
    s.update(changes)
    s.update(approved=False, editor=mode)
    return compile_board(p, b, notify)
